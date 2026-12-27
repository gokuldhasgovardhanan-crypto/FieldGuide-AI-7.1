async function billing63(op='billing'){
 const who=staff3
 if(who?.role!=='Administrator')return
 if(op==='subscribe'&&!confirm('Create a recurring Razorpay TEST subscription for the displayed plan? No live charge will be made.'))return
 if(op==='cancelSubscription'&&!confirm('Cancel this test subscription immediately? Test reporting access ends now.'))return
 try{
 const b=await api3(op)
 if(who!==staff3)return
 const amount=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(n/100)
 const date=n=>new Date(n*1000).toLocaleDateString('en-IN')
 let html='<div class="band3">Razorpay · Test mode only</div><p>Emergency guidance and core visits are always available. No patient records are shared with billing.</p>'
 if(!b.enabled){
 html+='<h3>Checkout disabled</h3><p>'+(b.conflict?'A previous test subscription uses different settings. Reconcile it before switching plans.':'Pricing or test credentials are not configured. No subscription can be created.')+'</p>'
 }else{
 html+='<h3>'+esc9(amount(b.amount))+' per month</h3><p>'+b.cycles+' monthly payments · One local team</p><p>Status · '+esc9(b.status)+'</p>'
 if(b.status==='reconcile')html+='<p>Creation was interrupted. Verify the subscription in the test dashboard before retrying.</p>'
 if(b.link)html+='<a class="primary" target="_blank" rel="noopener noreferrer" href="'+esc9(b.link)+'">Open Razorpay test checkout ↗</a>'
 if(['none','cancelled','completed','expired'].includes(b.status)&&!b.access)html+=button9('Create test subscription','billing63(\'subscribe\')','plus','primary')
 else if(b.sid&&!['cancelled','completed','expired'].includes(b.status))html+=button9('Cancel test subscription','billing63(\'cancelSubscription\')','x')
 html+='<h3>Team activity report</h3>'+(b.access?'<p>Test access through '+date(b.until)+'</p>'+button9('View team totals','totals63()','activity'):'<p>Requires a confirmed test payment for the current period.</p>')
 html+='<h3>Recent test payments</h3>'+ (b.payments.map(x=>'<p>'+esc9(x.payment)+' · '+esc9(amount(x.amount))+' · Period ends '+date(x.until)+'</p>').join('')||'<p>No confirmed charges for this subscription.</p>')
 }
 dialog('Subscription settings',html+'<div class="actions">'+button9('Refresh status','billing63()','rotate-ccw')+button9('Back to team','team3()','users')+'</div>')
 }catch(e){toast(e.message)}
}
async function totals63(){
 try{
 const {staff,requests,closed}=await api3('billingReport')
 dialog('Team activity report','<p>Active staff · '+staff+'</p><p>Review requests · '+requests+'</p><p>Closed reviews · '+closed+'</p>'+button9('Back to billing','billing63()','arrow-right'))
 }catch(e){toast(e.message)}
}
