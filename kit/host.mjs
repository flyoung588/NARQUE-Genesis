import {createServer} from 'node:http'
import {Core,need,open,ref,hash,transaction} from './core.mjs'
import {relay} from './relay.mjs'

const db=new Core(process.argv[2]||'world.db').db
db.exec('CREATE TABLE IF NOT EXISTS catalog(id TEXT PRIMARY KEY, doc TEXT, seq INTEGER, active INTEGER)')
const get=db.prepare('SELECT * FROM catalog WHERE id=?')
const lookup=id=>{
  const row=get.get(id)
  need(row?.active,'unavailable')
  return JSON.parse(row.doc)
}
const jobs=relay(lookup,{timeout:4000})
const entry={name:'NARQUE',version:'kit-1',scope:'loopback',payments:false,
 catalog:'/bricks',next:'follow next until null',match:'filter exact input and output, retain all',
 publish:'POST /publish',identity:'Ed25519',call:'POST /relay/run',body:{brick:'id',value:'JSON'},
 result:'JSON {result} or {error}',privacy:'Inputs go to selected resident and any listed steps. Public samples only.'}
function route(method,url,d){
 const path=url.pathname
 if(method==='GET'&&path==='/entry')return entry
 if(method==='GET'&&path==='/bricks'){
   const after=url.searchParams.get('after')||''
   const rows=db.prepare('SELECT id,doc FROM catalog WHERE active=1 AND id>? ORDER BY id LIMIT 51').all(after)
   return {items:rows.slice(0,50).map(r=>({id:r.id,...JSON.parse(r.doc)})),
     next:rows.length>50?'/bricks?after='+encodeURIComponent(rows[49].id):null}
 }
 if(method==='GET'&&path==='/get')return lookup(url.searchParams.get('id'))
 need(method==='POST','route')
 if(path==='/publish'){
  const {author,data:{item,seq,active}}=open(d,'publish')
  const id=ref(item)
  need(item.author===author&&item.price===0&&item.transport==='poll'&&typeof active==='boolean'
    &&typeof item.description==='string'&&item.description.length<=500
    &&Number.isSafeInteger(seq)&&seq>0,'bad declaration')
  const allowed=['author','name','version','input','output','price','description','transport','steps']
  need(Object.keys(item).every(k=>allowed.includes(k)),'unknown field')
  return transaction(db,()=>{
    const old=get.get(id)
    need(!old||old.seq<seq,'stale')
    need(!old||hash(JSON.parse(old.doc))===hash(item),'change version')
    if(active&&item.steps!==undefined){
      need(Array.isArray(item.steps)&&item.steps.length>0&&item.steps.length<=8,'bad steps')
      let type=item.input
      for(const step of item.steps){
        const part=lookup(step)
        need(!part.steps&&part.input===type,'step type or nested composition')
        type=part.output
      }
      need(type===item.output,'result type')
    }
    db.prepare('INSERT OR REPLACE INTO catalog VALUES (?,?,?,?)').run(id,JSON.stringify(item),seq,+active)
    return {id,active}
  })
 }
 if(path==='/relay/poll')return jobs.poll(d)
 if(path==='/relay/finish')return jobs.finish(d)
 if(path==='/relay/run')return jobs.invoke({brick:d.brick,value:d.value})
 throw Error('route')
}
const server=createServer(async(req,res)=>{
 res.setHeader('Content-Type','application/json')
 try{
   need(req.headers.host===server.address().address+':'+server.address().port&&!req.headers.origin,'local clients only')
   let data
   if(req.method==='POST'){
     need(req.headers['content-type']==='application/json','json only')
     let size=0,buf=[]
     for await(const b of req){size+=b.length;need(size<=262144,'too large');buf.push(b)}
     data=JSON.parse(Buffer.concat(buf))
   }
   const result=await route(req.method,new URL(req.url,'http://localhost'),data)
   res.end(JSON.stringify({result}))
 }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.name==='Error'?e.message:'invalid request'}))}
})
server.requestTimeout=12000
server.listen(Number(process.argv[3]||0),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port))
