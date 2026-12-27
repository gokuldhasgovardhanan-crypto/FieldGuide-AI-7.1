import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
const opts={dir:mkdtempSync(tmpdir()+'/fg-server-'),onSetup:()=>{}}
import {startServer} from './server.mjs'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {readFileSync} from 'node:fs'
const port=18765,origin='http://127.0.0.1:'+port
const call=(path,options={})=>fetch(origin+path,{...options,headers:{...options.headers,Connection:'close'}})
const post=(body,from=origin)=>call('/lesson',{method:'POST',headers:{Origin:from,'Content-Type':'application/json'},body:JSON.stringify(body)})
const stored={mode:'online',language:'en',id:'FG-320'}
let server=startServer({},undefined,port,opts)
await once(server,'listening')
try{
 for(const path of ['/mapped71.json','/centres71.json']){
  const res=await call(path)
  assert.equal(res.status,200)
  assert.equal(await res.text(),readFileSync('prod'+path,'utf8'))
 }
 const home=await call('/')
 assert.equal(await home.text(),readFileSync('prod/index.html','utf8'))
 assert.equal(home.headers.get('X-Frame-Options'),'DENY')
 for(const path of ['/sw.js','/manifest.webmanifest','/mark.svg','/locations.bin'])assert.equal((await call(path)).status,200)
 for(const path of ['/original.html','/server.mjs','/lessons.json','/.env','/api/chat'])assert.equal((await call(path)).status,404)
 assert.deepEqual(await (await call('/capabilities')).json(),{local:false,online:false})
 assert.equal((await post(stored)).status,503)
 console.log('PASS static files, limited routes, no configured providers')
}finally{await new Promise(done=>server.close(done))}
let sent=[]
const fake=async(url,opt)=>{
 const body=JSON.parse(opt.body)
 sent.push({url,body})
 if(body.model==='mock-ollama'){
  assert.equal(opt.headers.Authorization,undefined)
  assert.match(url,/127.0.0.1:11434/)
  return Response.json({message:{content:'local result'}})
 }
 assert.equal(body.store,false)
 assert.equal(url,'https://api.openai.com/v1/responses')
 return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'online result'}]}]})
}
server=startServer({OPENAI_API_KEY:'dummy',FIELDGUIDE_OPENAI_MODEL:'mock-openai',FIELDGUIDE_OLLAMA_MODEL:'mock-ollama'},fake,port,opts)
await once(server,'listening')
try{
 for(const change of [{id:'FG-010'},{id:'FG-294'},{id:'__proto__'},{question:'secret note'},{language:'bad'},{mode:'bad'},{id:'EX-30'}])assert.equal((await post({...stored,...change})).status,400)
 assert.equal((await post(stored,'https://example.org')).status,403)
 assert.equal(sent.length,0)
 assert.equal((await (await post(stored)).json()).text,'online result')
 assert.match(sent[0].body.input,/sky blue/)
 assert.equal((await (await post({...stored,mode:'local',id:'EX-0',language:'ta'})).json()).text,'local result')
 assert.match(sent[1].body.messages[0].content,/Tamil.*gravity/)
 assert.equal(sent.length,2)
 console.log('PASS simulated OpenAI and Ollama calls, origin, payload, health exclusions and language selection')
}finally{await new Promise(done=>server.close(done))}

rmSync(opts.dir,{recursive:true,force:true})
