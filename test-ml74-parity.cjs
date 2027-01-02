const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const source=fs.readFileSync('ml74-runtime.js','utf8').replace('ML74_ARTIFACT',fs.readFileSync('ml74-model.json','utf8'))
const ctx=vm.createContext({TextEncoder,console});vm.runInContext(source,ctx)
const cases=JSON.parse(fs.readFileSync('ml74-parity.json','utf8'));let accepted=0;let maxErr=0
for(const c of cases){
 const o=ctx.infer74(c.q,c.subject)
 assert.equal(o.pred,c.pred,c.q);assert.equal(o.accepted,c.accepted,c.q)
 maxErr=Math.max(maxErr,Math.abs(o.confidence-c.confidence),Math.abs(o.margin-c.margin))
 assert.ok(Math.abs(o.confidence-c.confidence)<1e-5,c.q);assert.ok(Math.abs(o.margin-c.margin)<1e-5,c.q)
 if(o.accepted)accepted++
}
console.log('PASS JS/Python parity',cases.length,'accepted',accepted,'max probability/margin error',maxErr)
