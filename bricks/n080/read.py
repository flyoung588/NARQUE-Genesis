"""One read per public page. Optional query stays local. Use a new output file."""
import hashlib
from datetime import datetime,timezone
from pathlib import Path
import json,sys,re,urllib.request as u,subprocess as sp,tempfile,selectors
D=Path(__file__).resolve().parent
kit=D.parents[1]/'kit'
class NoRedirect(u.HTTPRedirectHandler):
    def redirect_request(self,*args):return None
def call(value):
    children=[]
    with tempfile.TemporaryDirectory() as tmp:
        def start(*args):
            p=sp.Popen(['node',*args],cwd=tmp,stdout=sp.PIPE,text=True)
            children.append(p)
            with selectors.DefaultSelector() as sel:
                sel.register(p.stdout,selectors.EVENT_READ)
                if not sel.select(12):raise TimeoutError('Engine not ready')
            line=p.stdout.readline().strip()
            if not line:raise RuntimeError('Engine stopped')
            return line
        try:
            origin=start(kit/'host.mjs')
            client=kit/'client.mjs'
            brick=json.loads(start(client,origin,'serve',D/'repeat.mjs','reader.key','1'))['id']
            def ask(*args,data=None):
                return json.loads(sp.check_output(['node',client,origin,*args],input=data,text=True,timeout=20,cwd=tmp))
            found=ask('list','market-window','review-leads')
            if not any(x['id']==brick for x in found):raise ValueError('Service missing')
            return ask('call',brick,data=json.dumps(value))
        finally:
            for p in reversed(children):
                p.kill()
                p.wait()
def fetch(state):
    url='https://api.taskmarket.dev/api/tasks?status='+state+'&limit=100'
    req=u.Request(url,headers={'User-Agent':'NARQUE-ReadOnly/1 (+https://narque.world/)'})
    with u.build_opener(NoRedirect).open(req,timeout=22) as r:return json.loads(r.read(5000000))
def project(active,past,now,query='',seen=None):
    def row(t,live):
        if t['status']!=('open' if live else 'completed'):raise ValueError('Unexpected task state')
        addr=t['requester'].lower()
        if not re.fullmatch('0x[0-9a-f]{40}',addr):raise ValueError('Unsupported requester')
        body=t['description'].strip()
        head=' '.join(body.splitlines()[0].split()[:12])[:130] if body else ''
        x=dict(id=t['id'],chain=t['chainId'],buyer=hashlib.sha256(addr.encode()).hexdigest(),head=head,signals=[tag for tag,pat in [
            ('tax-mentioned',r'\btax(?:es)?\b'),('no-auctions',r'\bno auctions?\b'),
            ('scheduled',r'scheduled task'),('new-wallets',r'new agent wallets only'),
            ('human-mentioned',r'\bhuman\b')] if re.search(pat,body,re.I)],created=t['createdAt'])
        if live:
            ok=(t['mode'] in ('benchmark','bounty') and t['taskVisibility']=='public'
                and t['hasAccessPassword'] is False and t['submissionWindowOpen'] is True and t['stakeRequired'] is False)
            x.update(ref=t['referenceCode'],count=t['submissionCount'],expires=t['expiryTime'],
                     available=ok,match=query.casefold() in body.casefold())
        else:x.update(awards=t['awardCount'] or 0)
        return x
    return dict(now=now,open=[row(t,True) for t in active['tasks']],history=[row(t,False) for t in past['tasks']],seen=seen or [])
if __name__=='__main__':
    term=sys.argv[1] if len(sys.argv)>1 else ''
    seen=json.loads(Path(sys.argv[2]).read_text())['observedIDs'] if len(sys.argv)>2 else []
    a,b=fetch('open'),fetch('completed')
    now=datetime.now(timezone.utc).isoformat()
    v=project(a,b,now,term,seen)
    print(json.dumps(dict(observedAt=now,moreOpen=a.get('hasMore'),moreCompleted=b.get('hasMore'),
        observedIDs=[x['id'] for x in v['open']],leads=call(v)),indent=2,ensure_ascii=False))
