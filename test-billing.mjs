import {startServer} from './server.mjs'
import {subscriptions} from './subscriptions.mjs'
import {DatabaseSync} from 'node:sqlite'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {createHmac,randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
const secret=()=>randomBytes(32).toString('hex')
const env={RAZORPAY_KEY_ID:'rzp_test_fixture',RAZORPAY_KEY_SECRET:secret(),RAZORPAY_WEBHOOK_SECRET:secret(),RAZORPAY_PLAN_ID:'plan_fake',PRICE_PAISE:'12345',BILLING_CYCLES:'12'}
const memory=new DatabaseSync(':memory:')
for(const overrides of [{PRICE_PAISE:''},{RAZORPAY_KEY_ID:'rzp_live_invalid'},{RAZORPAY_WEBHOOK_SECRET:''}]){
 const disabled=subscriptions(memory,{...env,...overrides},()=>assert.fail(),Date.now)
 assert.equal((await disabled.action('billing')).enabled,false)
 assert.ok((await disabled.action('subscribe')).error)
}
memory.close()
let now=1700000000,setupCode,created=0,wrong=true
const plan=env.RAZORPAY_PLAN_ID,sid='sub_fixture',dir=mkdtempSync(tmpdir()+'/fg63-')
const send=async(url,o)=>{
 assert.equal(o.redirect,'error')
 if(url.endsWith('/plans/'+plan))return Response.json({id:plan,period:'monthly',interval:1,item:{amount:wrong?99:12345,currency:'INR'}})
 if(url.endsWith('/subscriptions')){
 const body=JSON.parse(o.body)
 assert.deepEqual(Object.keys(body).sort(),['customer_notify','notes','plan_id','quantity','total_count'])
 assert.deepEqual(Object.keys(body.notes),['reference'])
 created++
 return Response.json({id:sid,status:'created',plan_id:plan,total_count:12,short_url:'https://rzp.io/rzp/test'})
 }
 assert.ok(url.endsWith('/'+sid+'/cancel'))
 return Response.json({id:sid,status:'cancelled'})
}
const port=19630,origin='http://127.0.0.1:'+port
const server=startServer(env,send,port,{dir,clock:()=>now*1000,onSetup:v=>setupCode=v})
await once(server,'listening')
const call=async(op,t='',body={})=>(await fetch(origin+'/staff',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify({op,...body})})).json()
const emit=async(id,kind='charged',status='active',pay={},fields={},at=now,invalid=false)=>{
 const payload={subscription:{entity:{id:sid,plan_id:plan,status,current_end:at+2592000,...fields}},payment:{entity:{id:'pay_001',amount:12345,currency:'INR',status:'captured',captured:true,...pay}}}
 const body=JSON.stringify({event:'subscription.'+kind,payload,created_at:at})
 const signature=createHmac('sha256',invalid?secret():env.RAZORPAY_WEBHOOK_SECRET).update(body).digest('hex')
 return (await fetch(origin+'/razorpay/webhook',{method:'POST',headers:{'x-razorpay-signature':signature,'x-razorpay-event-id':id},body})).status
}
try{
 const admin={name:'manager',password:secret()},staff={name:'staff',password:secret()}
 await call('setup','',{...admin,setupCode})
 let t=(await call('login','',admin)).token
 assert.ok(t)
 await call('create',t,{...staff,role:'ANM',worker:'ASHA-096P'})
 const low=(await call('login','',staff)).token
 assert.ok(low)
 for(const op of ['billing','subscribe','billingReport','cancelSubscription'])assert.ok((await call(op,low)).error)
 assert.ok((await call('subscribe',t)).error)
 assert.equal(created,0)
 wrong=false
 assert.equal((await call('subscribe',t)).status,'created')
 assert.ok((await call('subscribe',t)).error)
 assert.equal(created,1)
 assert.equal(await emit('e1','activated'),200)
 assert.ok((await call('billingReport',t)).error)
 assert.equal(await emit('e2','charged','active',{},{},now,true),401)
 assert.equal(await emit('e3','charged','active',{amount:1}),422)
 assert.equal(await emit('e4','charged','active',{currency:'USD'}),422)
 assert.equal(await emit('e5','charged','active',{captured:false}),422)
 assert.equal(await emit('e6','charged','active',{},{plan_id:'plan_bad'}),422)
 assert.equal(await emit('e7','charged','active',{},{id:'sub_other'}),409)
 assert.equal(await emit('e8'),200)
 assert.equal(await emit('e8'),204)
 assert.equal((await call('billingReport',t)).staff,2)
 assert.equal((await call('billing',t)).payments.length,1)
 now+=2592001
 t=(await call('login','',admin)).token
 assert.ok((await call('billingReport',t)).error)
 assert.equal(await emit('e9','charged','active',{id:'pay_002'}),200)
 assert.equal((await call('billing',t)).payments.length,2)
 assert.equal((await call('billingReport',t)).staff,2)
 now++
 assert.equal(await emit('e10','paused','paused'),200)
 assert.ok((await call('billingReport',t)).error)
 assert.equal(await emit('e11','activated','active',{},{},now-2),200)
 assert.equal((await call('billing',t)).status,'paused')
 now++
 assert.equal(await emit('e12','resumed','active'),200)
 assert.equal((await call('cancelSubscription',t)).status,'cancelled')
 now++
 assert.equal(await emit('e13','activated'),200)
 assert.ok((await call('billingReport',t)).error)
 console.log('PASS test-only settings, admin permissions, plan verification, duplicate prevention, signed events, mismatch rejection, expiry, renewal, pause, stale delivery, cancellation and report gating with simulated Razorpay')
}finally{await new Promise(done=>server.close(done));rmSync(dir,{recursive:true,force:true})}
