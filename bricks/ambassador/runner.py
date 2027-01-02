"""One bounded tick for a trusted operator's timer. No external effects except GET."""
import sys,json,os,time
from pathlib import Path
from inbox import init,seed,scan,atomic_json,utc

def main():
 os.umask(0o077)
 state,config=sys.argv[1:3];cfg=json.loads(Path(config).read_text());folder,db=init(state)
 try:
  marker=folder/'seed-imported.json'
  if cfg.get('seed') and not marker.exists():
   if not db.execute('SELECT count(*) FROM sources').fetchone()[0]:seed(db,json.loads(Path(cfg['seed']).read_text()))
   atomic_json(marker,{'importedUTC':utc(),'neverReset':True})
  status=scan(folder,db,cfg.get('self'),cfg['sources'])
  print(json.dumps(status,ensure_ascii=False))
  return int(any('error' in row for row in status['sources']))
 except Exception as e:
  status={'utc':utc(),'failed':True,'reason':type(e).__name__+': '+str(e)[:200],'modelCalls':0,'automaticReplies':False}
  atomic_json(folder/'status.json',status);print(json.dumps(status));return 1
 finally:db.close()
if __name__=='__main__':sys.exit(main())
