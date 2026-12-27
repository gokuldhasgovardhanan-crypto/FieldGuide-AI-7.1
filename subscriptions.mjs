import {createHmac,timingSafeEqual,randomUUID} from 'node:crypto'
const terminal=['cancelled','expired','completed']
const states=['created','authenticated','active','pending','halted','paused',...terminal]
export function subscriptions(db,env,send,clock){
 const {RAZORPAY_KEY_ID:key,RAZORPAY_KEY_SECRET:secret,RAZORPAY_WEBHOOK_SECRET:hook,RAZORPAY_PLAN_ID:plan}=env
 const amount=Number(env.PRICE_PAISE),cycles=Number(env.BILLING_CYCLES)
 const enabled=!!(/^rzp_test_[a-zA-Z0-9]+$/.test(key||'')&&secret&&hook&&secret!==hook&&/^plan_[a-zA-Z0-9]+$/.test(plan||'')&&Number.isSafeInteger(amount)&&amount>=100&&Number.isInteger(cycles)&&cycles>=1&&cycles<=120)
 db.exec(`CREATE TABLE IF NOT EXISTS subscriptions63(ref TEXT PRIMARY KEY,sid TEXT UNIQUE,plan TEXT,amount INTEGER,cycles INTEGER,status TEXT,link TEXT,paid INTEGER DEFAULT 0,changed INTEGER DEFAULT 0);
 CREATE TABLE IF NOT EXISTS charges63(payment TEXT PRIMARY KEY,sid TEXT,amount INTEGER,until INTEGER);
 CREATE TABLE IF NOT EXISTS events63(id TEXT PRIMARY KEY);`)
 const run=(q,...p)=>db.prepare(q).run(...p)
 const one=(q,...p)=>db.prepare(q).get(...p)
 const latest=()=>one('SELECT * FROM subscriptions63 ORDER BY rowid DESC LIMIT 1')
 const now=()=>Math.floor(clock()/1000)
 const match=r=>enabled&&r&&r.plan===plan&&r.amount===amount&&r.cycles===cycles
 function view(){
 const r=latest()
 if(!enabled)return {enabled:false}
 if(r&&!match(r)&&!terminal.includes(r.status))return {enabled:false,conflict:true}
 const current=match(r)?r:null
 return {enabled,amount,cycles,status:current?.status||'none',sid:current?.sid,link:current?.status==='created'?current.link:null,
 access:!!current&&current.paid>now()&&['active','completed'].includes(current.status),until:current?.paid||0,
 payments:current?.sid?db.prepare('SELECT payment,amount,until FROM charges63 WHERE sid=? ORDER BY until DESC LIMIT 12').all(current.sid):[]}
 }
 async function api(path,body){
 const res=await send('https://api.razorpay.com/v1/'+path,{method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(4800),headers:{Authorization:'Basic '+Buffer.from(key+':'+secret).toString('base64'),'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined})
 if(!res.ok)throw Error()
 return res.json()
 }
 let busy=false
 async function action(op){
 if(op==='billing')return view()
 if(!enabled)return {error:'Razorpay test configuration is incomplete.'}
 if(busy)return {error:'A request is in progress. Refresh shortly.'}
 busy=true
 try{
 const r=latest()
 if(op==='subscribe'){
 if(r&&(!terminal.includes(r.status)||r.status==='completed'&&r.paid>now()))return {error:'Review the existing subscription before creating another.'}
 const p=await api('plans/'+plan)
 if(p.id!==plan||p.period!=='monthly'||p.interval!==1||p.item?.currency!=='INR'||p.item.amount!==amount)return {error:'The provider plan does not match the configured monthly INR price.'}
 const ref=randomUUID()
 run("INSERT INTO subscriptions63(ref,plan,amount,cycles,status) VALUES(?,?,?,?,'reconcile')",ref,plan,amount,cycles)
 const a=await api('subscriptions',{plan_id:plan,total_count:cycles,quantity:1,customer_notify:0,notes:{reference:ref}})
 if(!/^sub_[a-zA-Z0-9]+$/.test(a.id)||a.plan_id!==plan||a.status!=='created'||a.total_count!==cycles||!/^https:\/\/rzp\.io\/[a-zA-Z0-9_/-]+$/.test(a.short_url))throw Error()
 run('UPDATE subscriptions63 SET sid=?,status=?,link=? WHERE ref=?',a.id,a.status,a.short_url,ref)
 }else if(op==='cancelSubscription'){
 if(!match(r)||!r.sid||terminal.includes(r.status))return {error:'No cancellable subscription.'}
 const a=await api('subscriptions/'+r.sid+'/cancel',{cancel_at_cycle_end:0})
 if(a.id!==r.sid||a.status!=='cancelled')throw Error()
 run("UPDATE subscriptions63 SET status='cancelled',link=NULL WHERE sid=?",r.sid)
 }else return {error:'Unknown action.'}
 return view()
 }catch{return {error:'Provider response unconfirmed. Check the Razorpay test dashboard before retrying.'}}
 finally{busy=false}
 }
 function webhook(raw,sig,id){
 if(!enabled)return 503
 if(!Buffer.isBuffer(raw)||!(/^[0-9a-f]{64}$/i.test(sig||''))||!timingSafeEqual(createHmac('sha256',hook).update(raw).digest(),Buffer.from(sig,'hex')))return 401
 if(!/^[A-Za-z0-9_-]{1,128}$/.test(id||''))return 400
 let e
 try{e=JSON.parse(raw)}catch{return 400}
 if(one('SELECT 1 FROM events63 WHERE id=?',id))return 204
 const s=e?.payload?.subscription?.entity,p=e?.payload?.payment?.entity
 const status={'subscription.authenticated':'authenticated','subscription.activated':'active','subscription.resumed':'active','subscription.paused':'paused','subscription.pending':'pending','subscription.halted':'halted','subscription.cancelled':'cancelled','subscription.completed':'completed','subscription.expired':'expired'}[e?.event]
 const charge=e?.event==='subscription.charged'
 if(!charge&&!status)return 204
 if(!s||typeof s.id!=='string'||s.plan_id!==plan||!states.includes(s.status)||!Number.isSafeInteger(e.created_at)||e.created_at<=0||e.created_at>now()+300)return 422
 const r=one('SELECT * FROM subscriptions63 WHERE sid=?',s.id)
 if(!match(r))return 409
 if(charge){
 if(!['active','completed'].includes(s.status)||p?.status!=='captured'||p.captured!==true||p.amount!==amount||p.currency!=='INR'||!/^pay_[a-zA-Z0-9]+$/.test(p.id)||!Number.isSafeInteger(s.current_end)||s.current_end<=e.created_at||s.current_end>e.created_at+35*86400)return 422
 }else if(s.status!==status)return 422
 db.exec('BEGIN IMMEDIATE')
 try{
 if(charge){
 const prior=one('SELECT * FROM charges63 WHERE payment=?',p.id)
 if(prior&&(prior.sid!==s.id||prior.until!==s.current_end))throw Error()
 run('INSERT OR IGNORE INTO charges63 VALUES(?,?,?,?)',p.id,s.id,amount,s.current_end)
 run('UPDATE subscriptions63 SET paid=max(paid,?) WHERE sid=?',s.current_end,s.id)
 }
 const protectedState=['pending','halted','paused'].includes(r.status)
 if(!terminal.includes(r.status)&&(s.status==='cancelled'||e.created_at>r.changed||e.created_at===r.changed&&(!protectedState||s.status!=='active'))){
 run('UPDATE subscriptions63 SET status=?,changed=?,link=NULL WHERE sid=?',s.status,e.created_at,s.id)
 }
 run('INSERT INTO events63 VALUES(?)',id)
 db.exec('COMMIT');return 200
 }catch{db.exec('ROLLBACK');return 409}
 }
 return {action,webhook}
}
