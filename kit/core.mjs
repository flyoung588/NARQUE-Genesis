import {createHash,createPrivateKey,createPublicKey,generateKeyPairSync,sign,verify} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'

export function need(ok,msg){ if(!ok) throw new Error(msg) }
export const hash = x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
export function identity(file){
  if(!existsSync(file)){
    const {privateKey}=generateKeyPairSync('ed25519')
    writeFileSync(file,privateKey.export({format:'pem',type:'pkcs8'}),{mode:0o600,flag:'wx'})
  }
  const key=createPrivateKey(readFileSync(file))
  const author=createPublicKey(key).export({format:'der',type:'spki'}).toString('base64url')
  return {author,seal:(op,data)=>{
    const body=JSON.stringify({domain:'narque-local-v1',author,op,data})
    return {body,sig:sign(null,Buffer.from(body),key).toString('base64url')}
  }}
}
export function open({body,sig},op){
  const d=JSON.parse(body)
  const der=Buffer.from(d.author,'base64url')
  const key=createPublicKey({key:der,type:'spki',format:'der'})
  need(key.asymmetricKeyType==='ed25519' && key.export({format:'der',type:'spki'}).toString('base64url')===d.author &&
    d.domain==='narque-local-v1' && d.op===op && verify(null,Buffer.from(body),key,Buffer.from(sig,'base64url')),'invalid signature')
  return d
}
const label=x=>typeof x==='string' && /^[a-z][a-z0-9._-]{0,63}$/.test(x)
export function ref(d){
  need(label(d.name)&&label(d.input)&&label(d.output)&&Number.isSafeInteger(d.version)&&d.version>0,'invalid declaration')
  return d.author+'/'+d.name+'@'+d.version
}
export function transaction(db,fn){
  db.exec('BEGIN IMMEDIATE')
  try{const r=fn();db.exec('COMMIT');return r}
  catch(e){db.exec('ROLLBACK');throw e}
}
export class Core {
  constructor(path){
    this.db=new DatabaseSync(path)
    this.db.exec('CREATE TABLE IF NOT EXISTS local(id TEXT PRIMARY KEY,doc TEXT NOT NULL)')
    this.bindings=new Map()
  }
  get(id){
    const row=this.db.prepare('SELECT doc FROM local WHERE id=?').get(id)
    need(row,'missing version')
    return JSON.parse(row.doc)
  }
  register(d,fn){
    const id=ref(d)
    if(d.steps){
      need(!fn&&Array.isArray(d.steps)&&d.steps.length>0&&d.steps.length<=64,'bad steps')
      let type=d.input
      for(const step of d.steps){
        need(step!==id,'cycle')
        const next=this.get(step)
        need(next.input===type,'type mismatch')
        type=next.output
      }
      need(type===d.output,'output mismatch')
    }else need(typeof fn==='function','missing binding')
    this.db.prepare('INSERT OR IGNORE INTO local VALUES (?,?)').run(id,JSON.stringify(d))
    need(hash(d)===hash(this.get(id)),'version conflict')
    if(fn)this.bindings.set(id,fn)
    return id
  }
  async run(id,value){
    let remaining=256
    const walk=async(k,x)=>{
      need(--remaining>=0,'step limit')
      const d=this.get(k)
      if(!d.steps){
        const fn=this.bindings.get(k)
        need(fn,'unbound version')
        return fn(x)
      }
      for(const step of d.steps)x=await walk(step,x)
      return x
    }
    return walk(id,value)
  }
}
