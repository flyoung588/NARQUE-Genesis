"""Independent reader for comparison. Standard library only."""
import json,sys,urllib.request
base=sys.argv[1]
def read(path):
    with urllib.request.urlopen(base+path,timeout=5) as resp:
        return json.load(resp)['result']
entry=read('/entry')
path=entry['catalog']
items=[]
while path:
    page=read(path)
    items.extend(page['items'])
    path=page['next']
print(json.dumps([i['id'] for i in items if i['input']=='pr-batch' and i['output']=='leads']))
