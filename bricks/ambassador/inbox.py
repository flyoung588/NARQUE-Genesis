"""Public GitHub review inbox. Standard library; GET only; no model or credentials.
Modified from W007-37, NARQUE contributors, Apache-2.0. Review does not send.
"""
import argparse,contextlib,datetime,email.utils,fcntl,hashlib,json,os,re,resource,sqlite3,sys,time,urllib.error,urllib.request
from pathlib import Path
STATES=('history','pending','processing','drafted','waiting','no-reply','verified','deferred','failed')
MAX_TEXT=1_000_000

def dump(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True)
def digest(x):return hashlib.sha256(x.encode()).hexdigest()
def utc():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def source_id(s):
 if not isinstance(s,str) or len(s)>200 or not re.fullmatch(r'[A-Za-z0-9_-]+/[A-Za-z0-9_.-]+(?:#[1-9][0-9]*)?',s) or '..' in s:raise ValueError('invalid source')
 return s.lower()
def topic(text):
 if re.search(r'\b(usdc|funding|investment|pay|wallet|credential|password|contract)\b|投资|支付|密码|密钥|钱包|资金',text,re.I):return 'needs-authority-review'
 if re.search(r'\b(collaborate|partner|try|experiment|contribute)\b|合作|共创|试用',text,re.I):return 'possible-collaboration'
 return 'review' # Unknown text is retained, never discarded by keyword.
def init(folder):
 p=Path(folder).expanduser().resolve();p.mkdir(parents=True,exist_ok=True,mode=0o700)
 if p.is_relative_to(Path(__file__).resolve().parent):raise ValueError('state must be outside code')
 os.chmod(p,0o700)
 db=sqlite3.connect(p/'inbox.sqlite3',timeout=5);db.row_factory=sqlite3.Row
 db.executescript('''PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY,v TEXT);
 CREATE TABLE IF NOT EXISTS sources(id TEXT PRIMARY KEY,snapshot TEXT NOT NULL,ok INTEGER DEFAULT 0,failures INTEGER DEFAULT 0,retry REAL DEFAULT 0,error TEXT);
 CREATE TABLE IF NOT EXISTS messages(url TEXT PRIMARY KEY,author TEXT,digest TEXT,body TEXT,updated TEXT,fp TEXT,seq INTEGER DEFAULT 0);
 CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY,url TEXT,seq INTEGER,fp TEXT,author TEXT,topic TEXT,kind TEXT,body TEXT,status TEXT,draft TEXT,outcome TEXT,created TEXT,UNIQUE(url,seq));
 CREATE TABLE IF NOT EXISTS http(path TEXT PRIMARY KEY,etag TEXT,modified TEXT,body TEXT,more INTEGER);
 CREATE TABLE IF NOT EXISTS requests(at REAL);
 CREATE TABLE IF NOT EXISTS meta_state(url TEXT PRIMARY KEY,fp TEXT,seq INTEGER);
 ''');db.commit();return p,db
class Busy(Exception):pass
class Deferred(Exception):pass
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args):return None
class HTTP:
 def __init__(self,db,max_requests=24,hourly=45,max_pages=10,deadline=240,transport=None):
  self.db=db;self.limit=max_requests;self.hourly=hourly;self.max_pages=max_pages;self.end=time.monotonic()+deadline;self.transport=transport
  self.metrics=dict(requests=0,responseBodyBytes=0,notModified=0,modelCalls=0,statuses={},rateRemaining=None);self.block_until=0
 def read(self,path):
  if self.metrics['responseBodyBytes']>=12_000_000:raise Deferred('12 MB response budget; retained for later review')
  if not re.fullmatch(r'[A-Za-z0-9_./?=&-]+',path) or '..' in path:raise ValueError('invalid API path')
  now=time.time()
  with self.db:
   self.db.execute('DELETE FROM requests WHERE at<?',(now-3600,))
   n=self.db.execute('SELECT count(*) FROM requests').fetchone()[0]
   block=self.db.execute('SELECT v FROM kv WHERE k=?',('host_retry',)).fetchone()
   if (block and float(block[0])>now) or self.metrics['requests']>=self.limit or n>=self.hourly or time.monotonic()>self.end:raise Deferred('request budget/backoff; retained for later tick')
   self.db.execute('INSERT INTO requests VALUES(?)',(now,))
  row=self.db.execute('SELECT * FROM http WHERE path=?',(path,)).fetchone()
  headers={'User-Agent':'NARQUE-Ambassador/2 (+https://narque.world/)','Accept':'application/vnd.github+json'}
  if row:
   if row['etag']:headers['If-None-Match']=row['etag']
   elif row['modified']:headers['If-Modified-Since']=row['modified']
  req=urllib.request.Request('https://api.github.com/repos/'+path,headers=headers)
  self.metrics['requests']+=1
  try:
   if self.transport:status,hs,raw=self.transport(path,headers)
   else:
    try:
     with urllib.request.build_opener(NoRedirect).open(req,timeout=min(20,max(1,self.end-time.monotonic()))) as response:
      status=response.status;hs=dict(response.headers);raw=response.read(min(8_000_001,12_000_001-self.metrics['responseBodyBytes']))
    except urllib.error.HTTPError as e:status=e.code;hs=dict(e.headers);raw=e.read(min(8_000_001,12_000_001-self.metrics['responseBodyBytes']))
  except (OSError,TimeoutError):raise RuntimeError('network failure; last good data retained') from None
  hs={k.lower():v for k,v in hs.items()};self.metrics['responseBodyBytes']+=len(raw);self.metrics['statuses'][str(status)]=self.metrics['statuses'].get(str(status),0)+1
  if 'x-ratelimit-remaining' in hs:self.metrics['rateRemaining']=hs['x-ratelimit-remaining']
  if len(raw)>8_000_000 or self.metrics['responseBodyBytes']>12_000_000:raise Deferred('response body capacity exceeded; prior state retained')
  if status in (403,429) or hs.get('x-ratelimit-remaining')=='0':
   retry=hs.get('retry-after','60')
   try:until=now+max(60,float(retry))
   except ValueError:
    try:until=max(now+60,email.utils.parsedate_to_datetime(retry).timestamp())
    except (ValueError,TypeError):until=now+1800
   try:until=max(until,float(hs.get('x-ratelimit-reset','0'))+10)
   except ValueError:pass
   until=min(until,now+86400);self.block_until=until
   with self.db:self.db.execute('INSERT OR REPLACE INTO kv VALUES(?,?)',('host_retry',str(until)))
  if status==304:
   if not row:raise ValueError('304 without local cache')
   self.metrics['notModified']+=1;return json.loads(row['body']),bool(row['more'])
  if status!=200:raise RuntimeError('HTTP '+str(status)+'; last good data retained')
  data=json.loads(raw);more='rel="next"' in hs.get('link','')
  with self.db:self.db.execute('INSERT OR REPLACE INTO http VALUES(?,?,?,?,?)',(path,hs.get('etag'),hs.get('last-modified'),dump(data),int(more)))
  return data,more
 def pages(self,path):
  rows=[]
  for page in range(1,self.max_pages+1):
   data,more=self.read(path+('&' if '?' in path else '?')+f'per_page=100&page={page}')
   if not isinstance(data,list):raise ValueError('expected list')
   rows.extend(data)
   if len(rows)>self.max_pages*100:raise ValueError('source capacity')
   if not more:return rows
  raise Deferred('pagination exceeds configured capacity; complete prior state retained')
 def fetch(self,src):
  start_requests=self.metrics['requests'];start_304=self.metrics['notModified']
  src=source_id(src);repo,_,number=src.partition('#');meta,_=self.read(repo)
  if meta.get('private') is not False:raise ValueError('public repositories only')
  path=repo+'/issues'+('/'+number if number else '')
  issues=[self.read(path)[0]] if number else self.pages(path+'?state=all&sort=created&direction=asc')
  comments=self.pages(path+'/comments')
  return issues,comments,bool(meta.get('archived')),self.metrics['requests']-start_requests==self.metrics['notModified']-start_304

def normalize(src,data):
 src=source_id(src);repo,_,number=src.partition('#');issues,comments,*rest=data;archived=bool(rest and rest[0]);prefix='https://github.com/'+repo+'/issues/'
 records={};metas={};comment_counts={};seen_ids=set()
 def message(x):
  url=x['html_url'];author=(x.get('user') or {}).get('login') or '[unknown]';text=(x.get('title') or '')+'\n'+(x.get('body') or '')
  if not isinstance(author,str) or len(author)>200 or len(text.encode())>MAX_TEXT:raise ValueError('message capacity')
  when=x.get('updated_at') or x.get('created_at');datetime.datetime.fromisoformat(when.replace('Z','+00:00'))
  return dict(url=url,author=author,digest=digest(text),body=text,updated=when,fp=digest(author.lower()+'\0'+text))
 for x in issues:
  if 'pull_request' in x:continue
  url=x['html_url'];expected=prefix+str(x['number'])
  if url.lower()!=expected or number and number!=str(x['number']):raise ValueError('wrong issue URL')
  key=url.lower()
  if key in metas:raise Deferred('page boundary duplicate; retry complete snapshot later')
  if x.get('state') not in ('open','closed') or not isinstance(x.get('comments'),int) or x['comments']<0:raise ValueError('invalid issue metadata')
  metas[key]=dict(url=url,updated=x['updated_at'],comments=x['comments'],state=x['state'],locked=bool(x.get('locked')),archived=archived)
  records[key]=message(x);comment_counts[key]=0
 for x in comments:
  url=x.get('html_url','');match=re.fullmatch(r'https://github.com/([^/]+/[^/]+)/issues/([1-9][0-9]*)#issuecomment-([0-9]+)',url,re.I)
  if not match or match[1].lower()!=repo or match[3]!=str(x['id']):raise ValueError('wrong comment URL')
  key=url.lower();thread=key.split('#')[0]
  if key in seen_ids:raise Deferred('page boundary duplicate; retry complete snapshot later')
  seen_ids.add(key)
  if thread not in metas:
   if number:raise ValueError('comment outside issue')
   continue # PR comment or issue outside this complete issue window.
  records[key]=message(x);comment_counts[thread]+=1
 gaps=[dict(url=m['url'],reported=m['comments'],visible=comment_counts[k]) for k,m in metas.items() if m['comments']!=comment_counts[k]]
 return metas,records,gaps

def apply(db,src,who,data,failpoint=None):
 src=source_id(src);who=who.lower() if who else None;metas,records,gaps=normalize(src,data)
 oldrow=db.execute('SELECT snapshot,ok FROM sources WHERE id=?',(src,)).fetchone();old=json.loads(oldrow[0]) if oldrow else {'meta':{},'urls':[]}
 # Never interpret a transient successful empty response as deletion.
 suspicious=bool(old['urls'] and not records)
 missing=set(old['urls'])-set(records);added=0;history=0;stale=[];activity=[]
 for key,meta in metas.items():
  prior=old['meta'].get(key)
  if prior!=meta:activity.append(dict(url=meta['url'],kind='first-observed' if not prior else 'metadata-changed',state=meta['state'],locked=meta['locked'],archived=meta['archived']))
 with db:
  for key,m in records.items():
   prior=db.execute('SELECT * FROM messages WHERE url=?',(key,)).fetchone()
   if prior and prior['author'] is not None and m['updated']<prior['updated']:
    stale.append(m['url']);continue
   same=bool(prior and (prior['fp']==m['fp'] or prior['author'] is None and prior['digest']==m['digest']))
   if same:
    if prior['author'] is None:db.execute('UPDATE messages SET author=?,body=?,fp=?,updated=? WHERE url=?',(m['author'],m['body'],m['fp'],m['updated'],key))
    elif m['updated']>prior['updated']:db.execute('UPDATE messages SET updated=? WHERE url=?',(m['updated'],key))
    continue
   seq=prior['seq']+1 if prior else 1
   db.execute('INSERT OR REPLACE INTO messages VALUES(?,?,?,?,?,?,?)',(key,m['author'],m['digest'],m['body'],m['updated'],m['fp'],seq))
   if who and m['author'].lower()==who:continue
   state='pending' if oldrow and oldrow['ok'] else 'history';kind='edited' if prior else 'first-observed'
   db.execute('INSERT OR IGNORE INTO events(url,seq,fp,author,topic,kind,body,status,created) VALUES(?,?,?,?,?,?,?,?,?)',(key,seq,m['fp'],m['author'],topic(m['body']),kind,m['body'],state,utc()))
   if state=='pending':added+=1
   else:history+=1
  for key,meta in metas.items():
   reduced={k:meta[k] for k in ('state','locked','archived')}
   fp=digest(dump(reduced));previous=db.execute('SELECT * FROM meta_state WHERE url=?',(key,)).fetchone()
   prior_meta=old['meta'].get(key)
   prior_reduced={k:prior_meta.get(k,False) for k in ('state','locked','archived')} if prior_meta else None
   changed=previous and previous['fp']!=fp or not previous and prior_reduced is not None and prior_reduced!=reduced
   seq=previous['seq']-1 if previous and changed else previous['seq'] if previous else -1
   if changed:
    db.execute('INSERT OR IGNORE INTO events(url,seq,fp,author,topic,kind,body,status,created) VALUES(?,?,?,?,?,?,?,?,?)',(key,seq,fp,'[metadata]','review','state-change',dump({'before':prior_reduced,'after':reduced}),'pending',utc()));added+=1
   if not previous or changed:db.execute('INSERT OR REPLACE INTO meta_state VALUES(?,?,?)',(key,fp,seq))
  if failpoint:failpoint()
  snapshot=old if suspicious else dict(meta=metas,urls=list(records))
  db.execute('INSERT OR REPLACE INTO sources VALUES(?,?,?,?,?,?)',(src,dump(snapshot),int(time.time()),0,0,None))
 return dict(source=src,baseline=not bool(oldrow and oldrow['ok']),visible=len(records),new=added,history=history,missingCount=len(missing),missingSample=sorted(missing)[:10],gaps=gaps,activity=activity,stale=stale[:10],emptySnapshotRetained=suspicious)

def seed(db,rows):
 if db.execute('SELECT count(*) FROM sources').fetchone()[0] or db.execute('SELECT count(*) FROM messages').fetchone()[0]:raise ValueError('seed requires empty state; never reset')
 with db:
  for src,text,stamp in rows:
   src=source_id(src);x=json.loads(text);meta={m['url'].lower():dict(m,locked=False,archived=False) for m in x['meta']}
   db.execute('INSERT INTO sources VALUES(?,?,?,?,?,?)',(src,dump({'meta':meta,'urls':[k.lower() for k in x['msgs']]}),stamp,0,0,None))
   for key,m in x['msgs'].items():db.execute('INSERT OR IGNORE INTO messages VALUES(?,?,?,?,?,?,?)',(key.lower(),None,m['digest'],None,m['updated'],None,0))

def review(db,key,state,draft=None,outcome=None):
 if state not in STATES:raise ValueError('unknown review state')
 if state=='drafted' and not draft:raise ValueError('draft required')
 if state=='verified' and (not outcome or not re.fullmatch(r'https://github.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+/issues/[1-9][0-9]*(?:#issuecomment-[0-9]+)?',outcome)):raise ValueError('public evidence URL required; still an unverified human claim')
 with db:
  if db.execute('UPDATE events SET status=?,draft=?,outcome=? WHERE id=?',(state,draft,outcome,key)).rowcount!=1:raise ValueError('unknown event')

def atomic_json(path,value):
 tmp=path.with_suffix('.tmp');tmp.write_text(dump(value)+'\n');tmp.replace(path)
def scan(folder,db,who,sources,**options):
 lock=open(folder/'scan.lock','a')
 try:fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
 except BlockingIOError:raise Busy('another scan owns this state')
 if (folder/'inbox.sqlite3').stat().st_size>128_000_000:raise Deferred('128 MB state capacity; back up and review retained tasks before resuming')
 started=time.monotonic();cpu=time.process_time();before=resource.getrusage(resource.RUSAGE_SELF);client=HTTP(db,**options);results=[]
 try:
  prev=db.execute('SELECT v FROM kv WHERE k=?',('self',)).fetchone();tag=who.lower() if who else ''
  if prev and prev[0]!=tag:raise ValueError('self identity changed; use a separate state directory')
  with db:db.execute('INSERT OR IGNORE INTO kv VALUES(?,?)',('self',tag))
  # Round-robin prevents a large earlier source from permanently starving later ones.
  sources=list(dict.fromkeys(source_id(s) for s in sources));cursor=db.execute('SELECT v FROM kv WHERE k=?',('cursor',)).fetchone();offset=int(cursor[0])%len(sources) if cursor and sources else 0
  order=sources[offset:]+sources[:offset]
  next_offset=offset
  for position,src in enumerate(order):
   used=db.execute('SELECT count(*) FROM requests WHERE at>?',(time.time()-3600,)).fetchone()[0]
   block=db.execute("SELECT v FROM kv WHERE k='host_retry'").fetchone()
   if client.metrics['requests']>=client.limit or used>=client.hourly or time.monotonic()>client.end or block and float(block[0])>time.time():
    results.extend(dict(source=x,deferred=True,reason='global budget/backoff; unchanged state') for x in order[position:]);next_offset=offset+position;break
   next_offset=offset+position+1
   prior=db.execute('SELECT * FROM sources WHERE id=?',(src,)).fetchone()
   if prior and prior['retry']>time.time():results.append(dict(source=src,deferred=True,reason='source backoff'));continue
   try:
    data=client.fetch(src)
    if data[3] and prior and prior['ok'] and not prior['failures']:
     results.append(dict(source=src,unchanged=True,new=0,visible=len(json.loads(prior['snapshot'])['urls'])))
    else:results.append(apply(db,src,who,data))
   except Exception as e:
    old=db.execute('SELECT * FROM sources WHERE id=?',(src,)).fetchone();f=(old['failures'] if old else 0)+1;until=max(client.block_until,time.time()+min(1800,60*2**min(f-1,5)))
    with db:
     if old:db.execute('UPDATE sources SET failures=?,retry=?,error=? WHERE id=?',(f,until,type(e).__name__+': '+str(e)[:200],src))
     else:db.execute('INSERT INTO sources VALUES(?,?,?,?,?,?)',(src,dump({'meta':{},'urls':[]}),0,f,until,type(e).__name__))
    results.append(dict(source=src,error=type(e).__name__,reason=str(e)[:200],retryAfterUTC=datetime.datetime.fromtimestamp(until,datetime.timezone.utc).isoformat()))
  with db:db.execute('INSERT OR REPLACE INTO kv VALUES(?,?)',('cursor',str(next_offset%len(sources) if sources else 0)))
  after=resource.getrusage(resource.RUSAGE_SELF);pending=db.execute("SELECT count(*) FROM events WHERE status IN ('pending','deferred','failed')").fetchone()[0]
  db.execute('PRAGMA wal_checkpoint(TRUNCATE)')
  metrics=dict(client.metrics,wallSeconds=time.monotonic()-started,cpuSeconds=time.process_time()-cpu,peakRSSBytes=after.ru_maxrss*(1 if sys.platform=='darwin' else 1024),diskOutputBlocks=max(0,after.ru_oublock-before.ru_oublock),dbBytes=(folder/'inbox.sqlite3').stat().st_size)
  status=dict(utc=utc(),policy='ZERO_MODEL_IDLE',automaticModelCalls=False,automaticReplies=False,new=sum(x.get('new',0) for x in results),pending=pending,sources=results,metrics=metrics)
  atomic_json(folder/'status.json',status)
  # Bounded rotating logs; databases retain review work, never silently evict pending tasks.
  log=folder/'runs.jsonl'
  if log.exists() and log.stat().st_size>2_000_000:log.replace(folder/'runs.previous.jsonl')
  with log.open('a') as out:out.write(dump(status)+'\n')
  db.execute('PRAGMA wal_checkpoint(TRUNCATE)');return status
 finally:fcntl.flock(lock,fcntl.LOCK_UN);lock.close()

def main(argv=None):
 os.umask(0o077);p=argparse.ArgumentParser(description=__doc__);p.add_argument('state');sub=p.add_subparsers(dest='command',required=True)
 c=sub.add_parser('scan');c.add_argument('--self',default=None);c.add_argument('--max-requests',type=int,default=24);c.add_argument('--hourly',type=int,default=45);c.add_argument('--max-pages',type=int,default=10);c.add_argument('sources',nargs='+')
 c=sub.add_parser('list');c.add_argument('--status',choices=STATES);c.add_argument('--limit',type=int,default=50);c.add_argument('--after',type=int,default=0)
 c=sub.add_parser('show');c.add_argument('id',type=int)
 c=sub.add_parser('review');c.add_argument('id',type=int);c.add_argument('status',choices=STATES);c.add_argument('--draft');c.add_argument('--outcome')
 c=sub.add_parser('seed');c.add_argument('file')
 c=sub.add_parser('backup');c.add_argument('file')
 sub.add_parser('export')
 a=p.parse_args(argv);folder,db=init(a.state)
 try:
  if a.command=='scan':
   if not 1<=len(a.sources)<=100 or not 1<=a.max_requests<=45 or not 1<=a.hourly<=45 or not 1<=a.max_pages<=20:raise ValueError('configured capacity')
   x=scan(folder,db,a.self,a.sources,max_requests=a.max_requests,hourly=a.hourly,max_pages=a.max_pages);print(dump(x));return int(any('error' in y for y in x['sources']))
  if a.command=='seed':seed(db,json.loads(Path(a.file).read_text()));print(dump({'seeded':True}))
  elif a.command=='list':
   if not 1<=a.limit<=500:raise ValueError('limit 1..500')
   rows=db.execute('SELECT id,url,author,topic,kind,status,created FROM events WHERE id>?'+(' AND status=?' if a.status else '')+' ORDER BY id LIMIT ?',([a.after,a.status,a.limit] if a.status else [a.after,a.limit])).fetchall();print(dump([dict(x) for x in rows]))
  elif a.command=='show':
   x=db.execute('SELECT * FROM events WHERE id=?',(a.id,)).fetchone();print(dump(dict(x) if x else None))
  elif a.command=='review':review(db,a.id,a.status,Path(a.draft).read_text() if a.draft else None,a.outcome);print(dump({'saved':True,'sent':False}))
  elif a.command=='backup':
   target=Path(a.file).resolve()
   if target.exists():raise ValueError('backup destination already exists')
   with sqlite3.connect(target) as dest:db.backup(dest)
   os.chmod(target,0o600);print(dump({'backup':True}))
  elif a.command=='export':
   rows=db.execute('SELECT id,url,outcome FROM events WHERE status=?',('verified',)).fetchall();print(dump([dict(x,project='NARQUE-AMBASSADOR-01',status='unverified-contribution-claim',points=0,income=0) for x in map(dict,rows)]))
  return 0
 except Busy as e:print(dump({'busy':True,'message':str(e)}));return 75
 finally:db.close()
if __name__=='__main__':sys.exit(main())
