import {subscriptions} from './subscriptions.mjs'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'
import {readFileSync} from 'node:fs'
import {mkdirSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
const roles=['ASHA worker','ANM','Medical Officer','Supervisor','Administrator']
const workers=JSON.parse(readFileSync(new URL('assignments.json',import.meta.url)))
const derive=promisify(scrypt)
const passwordHash=(pw,salt)=>derive(pw,salt,32,{N:131072,r:8,p:1,maxmem:192*1024*1024})
const validName=s=>typeof s==='string'&&/^[a-zA-Z0-9_]{3,30}$/.test(s)
const bytes=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(x=>Number.isInteger(x)&&x>=0&&x<256)
function validBox(value){
 if(typeof value!=='string'||value.length>4000000)return false
 try{
 const b=JSON.parse(value)
 return Object.keys(b).sort().join()==='data,iv,salt'&&bytes(b.iv,12)&&bytes(b.salt,16)&&b.data.length>=16&&bytes(b.data,b.data.length)
 }catch{return false}
}
export function staffService({env={},send=fetch,dir=join(homedir(),'.fieldguide62'),clock=Date.now,onSetup=code=>console.log('First administrator setup code (local only): '+code)}={}){
 mkdirSync(dir,{recursive:true,mode:0o700})
 const db=new DatabaseSync(join(dir,'staff.sqlite'))
 db.exec(`PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS accounts(name TEXT PRIMARY KEY,role INTEGER,worker TEXT,salt TEXT,digest BLOB,enabled INTEGER DEFAULT 1,payload TEXT);
 CREATE TABLE IF NOT EXISTS requests(id INTEGER PRIMARY KEY,owner TEXT,worker TEXT,topic TEXT,stage TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP);
 CREATE TABLE IF NOT EXISTS referrals(code TEXT PRIMARY KEY,owner TEXT,worker TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP,receiver TEXT,received TEXT,closed TEXT);
 CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY,actor TEXT,action TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP);`)
 const get=(sql,...a)=>db.prepare(sql).get(...a)
 const run=(sql,...a)=>db.prepare(sql).run(...a)
 const rows=(sql,...a)=>db.prepare(sql).all(...a).map(r=>Object.values(r))
 const empty=()=>!get('SELECT name FROM accounts LIMIT 1')
 const billing=subscriptions(db,env,send,clock)
 const sessions=new Map(),attempts=[]
 const denied={error:'Access denied.'},expired={error:'Session expired or disabled. Sign in again.'}
 const setupCode=randomBytes(12).toString('hex')
 if(empty())onSetup(setupCode)
 let busy=false
 const audit=(who,op)=>run('INSERT INTO audit(actor,action) VALUES(?,?)',who,op)
 async function handle(body,token){
 const now=clock(),{op,password,role,worker,topic,code,id}=body
 const name=validName(body.name)?body.name.toLowerCase():''
 for(const [key,s] of sessions)if(now>=s.until||now>=s.end)sessions.delete(key)
 const session=sessions.get(token)
 const actor=session&&get('SELECT name,role,worker FROM accounts WHERE enabled=1 AND name=?',session.name)
 if(op==='check')return {setup:empty()}
 if(op==='logout'){sessions.delete(token);return {}}
 if(['setup','login','create'].includes(op)){
 if(op==='create'&&actor?.role!==4)return denied
 if(op==='setup'&&(!empty()||body.setupCode!==setupCode))return denied
 if(!name||typeof password!=='string'||password.length<12||password.length>256)return {error:'Use a valid username and a password of 12 to 256 characters.'}
 if(op==='create'&&(!roles.includes(role)||!workers.includes(worker)))return denied
 while(attempts.length&&now-attempts[0]>=60000)attempts.shift()
 if(busy||attempts.length>=10)return {error:'Too many attempts. Wait a minute and retry.'}
 busy=true
 try{
 const old=get('SELECT * FROM accounts WHERE name=?',name)
 const salt=op==='login'&&old?old.salt:randomBytes(16).toString('hex')
 const hash=await passwordHash(password,salt)
 if(op==='login'){
 const current=get('SELECT * FROM accounts WHERE name=? AND enabled=1',name)
 if(!current||!timingSafeEqual(hash,current.digest)){
 attempts.push(now);audit(null,'login_failed');return {error:'Sign-in failed.'}
 }
 const bearer=randomBytes(32).toString('hex')
 sessions.set(bearer,{name,until:now+300000,end:now+28800000})
 audit(name,'login')
 return {token:bearer,name,role:roles[current.role],worker:current.worker,payload:current.payload}
 }
 if(op==='create'&&(!sessions.has(token)||!get('SELECT name FROM accounts WHERE enabled=1 AND role=4 AND name=?',actor.name)))return denied
 if(old)return {error:'Username unavailable.'}
 if(op==='setup'&&!empty())return denied
 run('INSERT INTO accounts(name,role,worker,salt,digest) VALUES(?,?,?,?,?)',name,op==='setup'?4:roles.indexOf(role),op==='setup'?workers[0]:worker,salt,hash)
 audit(actor?.name||name,op);return {}
 }finally{busy=false}
 }
 if(!actor)return expired
 const {name:who,role:level,worker:w}=actor
 if(op==='ping')return {}
 session.until=now+300000
 if(op==='touch')return {}
 if(['subscribe','cancelSubscription','billing','billingReport'].includes(op)){
 if(level!==4)return denied
 if(op==='billingReport'){
 if(!(await billing.action('billing')).access)return denied
 return {staff:get('SELECT count(*) AS n FROM accounts WHERE enabled=1').n,requests:get('SELECT count(*) AS n FROM requests').n,closed:get("SELECT count(*) AS n FROM requests WHERE stage='Closed'").n}
 }
 const result=await billing.action(op)
 if(!sessions.has(token))return expired
 if(op!=='billing')audit(who,op+(result.error?' unconfirmed':' accepted'))
 return result
 }
 if(op==='sync'){
 if(!validBox(body.data)||!(body.previous===null||validBox(body.previous)))return denied
 // A lost response can leave this exact ciphertext already committed. A duplicate
 // may acknowledge only the authenticated account's CURRENT ciphertext; a
 // different or superseded payload still requires compare-and-swap.
 const r=run('UPDATE accounts SET payload=? WHERE name=? AND payload IS ?',body.data,who,body.previous)
 if(r.changes)return {}
 if(get('SELECT payload FROM accounts WHERE name=?',who)?.payload===body.data)return {}
 return {error:'Another session has changed this workspace. Export a backup before reopening.'}
 }
 if(op==='users'&&level===4)return {rows:rows('SELECT name,role,worker,enabled FROM accounts ORDER BY name').map(([n,r,w,on])=>[n,roles[r],w,on])}
 if(op==='toggle'&&level===4&&name&&name!==who){
 if(!run('UPDATE accounts SET enabled=1-enabled WHERE name=?',name).changes)return denied
 for(const [k,s] of sessions)if(s.name===name)sessions.delete(k)
 audit(who,'toggle '+name);return {}
 }
 if(op==='submit'&&level===0&&['Visit review','Referral review','Follow-up support'].includes(topic)){
 run("INSERT INTO requests(owner,worker,topic,stage) VALUES(?,?,?,'Pending')",who,w,topic);audit(who,op);return {}
 }
 const filter=level>=3?['1']:level===0?['owner=?',who]:['worker=?',w]
 const [where,...args]=filter
 if(op==='queue')return {rows:rows('SELECT id,owner,worker,topic,stage,created FROM requests WHERE '+where+' ORDER BY id DESC LIMIT 100',...args)}
 if(op==='review'&&level>=1&&level<=3&&Number.isSafeInteger(id)){
 const stages=['Pending','Checked','Reviewed','Closed']
 const change=run('UPDATE requests SET stage=? WHERE id=? AND stage=? AND owner<>? AND '+where,stages[level],id,stages[level-1],who,...args)
 if(!change.changes)return denied
 audit(who,'review '+id);return {}
 }
 if(op==='inbox')return {rows:rows('SELECT code,owner,worker,created,receiver,received,closed FROM referrals WHERE '+where+' ORDER BY rowid DESC LIMIT 100',...args)}
 if(typeof code!=='string'||!/^R-[0-9A-F]{8}$/.test(code))return denied
 let result
 if(op==='handoff')result=run('INSERT OR IGNORE INTO referrals(code,owner,worker) VALUES(?,?,?)',code,who,w)
 if(op==='ack'&&[1,2].includes(level))result=run('UPDATE referrals SET receiver=?,received=CURRENT_TIMESTAMP WHERE worker=? AND owner<>? AND receiver IS NULL AND code=?',who,w,who,code)
 if(op==='finish')result=run('UPDATE referrals SET closed=CURRENT_TIMESTAMP WHERE owner=? AND receiver IS NOT NULL AND closed IS NULL AND code=?',who,code)
 if(!result?.changes)return denied
 audit(who,op);return {}
 }
 return {handle,webhook:billing.webhook,close:()=>db.close()}
}
