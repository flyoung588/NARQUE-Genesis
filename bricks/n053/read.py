"""Read public metadata once. Print events and a proposed next snapshot. Never post."""
from pathlib import Path
import json,sys,re,urllib.request as u,subprocess as sp,tempfile,selectors
D=Path(__file__).resolve().parent
kit=D.parents[1]/'kit'
class NoRedirect(u.HTTPRedirectHandler):
    def redirect_request(self,*args):return None
def collect(repo):
    if not re.fullmatch(r'[A-Za-z0-9_-]+/[A-Za-z0-9_.-]+',repo) or repo.split('/')[1] in ('.','..'):raise ValueError('owner/repo')
    rows=[]
    for page in range(1,4):
        url=f'https://api.github.com/repos/{repo}/issues?state=all&per_page=100&page={page}'
        req=u.Request(url,headers={'User-Agent':'NARQUE-issue-reader/1.0 (+https://narque.world/)'})
        with u.build_opener(NoRedirect).open(req,timeout=20) as resp:
            items=json.loads(resp.read(8000000))
            if not isinstance(items,list):raise ValueError('Expected issues')
            for x in items:
                if 'pull_request' in x:continue
                if x['html_url'].lower()!=f"https://github.com/{repo}/issues/{x['number']}".lower():raise ValueError('Source mismatch')
                rows.append(dict(url=x['html_url'],comments=x['comments'],state=x['state'],updated=x['updated_at']))
            if 'rel="next"' not in resp.headers.get('Link',''):return rows
    raise ValueError('Over three pages. Keep prior file.')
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
            brick=json.loads(start(client,origin,'serve',D/'changes.mjs','reader.key','1'))['id']
            def ask(*args,data=None):
                return json.loads(sp.check_output(['node',client,origin,*args],input=data,text=True,timeout=20,cwd=tmp))
            found=ask('list','issue-snapshots','issue-events')
            if not any(x['id']==brick for x in found):raise ValueError('Service missing')
            return ask('call',brick,data=json.dumps(value))
        finally:
            for p in reversed(children):
                p.kill()
                p.wait()
def pending(repo,rows,known):
    if not re.fullmatch(r'[1-9][0-9]*',known):raise ValueError('Expected a known issue number')
    url=f'https://github.com/{repo}/issues/{known}'
    return [] if any(x['url'].lower()==url.lower() for x in rows) else [url]
if __name__=='__main__':
    repo=sys.argv[1] if len(sys.argv)>1 else 'flyoung588/NARQUE-Genesis'
    old=json.loads(Path(sys.argv[2]).read_text()) if len(sys.argv)>2 else {'repo':repo,'snapshot':[]}
    if old['repo']!=repo:raise ValueError('Different repository')
    now=collect(repo)
    missing=pending(repo,now,sys.argv[3]) if len(sys.argv)>3 else []
    changes=call(dict(before=old['snapshot'],after=now))
    print(json.dumps(dict(repo=repo,snapshot=now,events=changes,expectedButNotListed=missing),indent=2))
