import {staffService} from './staff.mjs'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const asset=name=>readFileSync(new URL(name,import.meta.url))
const cards=JSON.parse(asset('lessons.json'))
const subjects=JSON.parse(asset('subjects.json'))
subjects.forEach(([title],i)=>cards['EX-'+i]=[title])
const headers=Object.fromEntries(JSON.parse(asset('prod/vercel.json')).headers[0].headers.map(h=>[h.key,h.value]))
const files={'/centres71.json':'application/json','/mapped71.json':'application/json','/locations.bin':'application/octet-stream','/index.html':'text/html; charset=utf-8','/sw.js':'text/javascript','/manifest.webmanifest':'application/manifest+json','/mark.svg':'image/svg+xml','/Inter-OFL.txt':'text/plain'}
const languages={en:'English',hi:'Hindi',ta:'Tamil'}
export function startServer(env=process.env,send=fetch,port=8765,staffOptions={}){
 const staff=staffService({...staffOptions,env,send})
 const host='127.0.0.1:'+port
 const key=env.OPENAI_API_KEY,local=env.FIELDGUIDE_OLLAMA_MODEL,model=env.FIELDGUIDE_OPENAI_MODEL
 const config={online:!!(key&&model),local:!!local}
 let busy=false,hits=[]
 return createServer(async(req,res)=>{
  function reply(code,data,type='application/json'){
   res.writeHead(code,{...headers,'Cache-Control':'no-store','Content-Type':type})
   res.end(Buffer.isBuffer(data)?data:JSON.stringify(data))
  }
  try{
   if(req.headers.host!==host||req.headers['sec-fetch-site']==='cross-site')return reply(403,{})
   const url=new URL(req.url,'http://'+host),path=url.pathname==='/'?'/index.html':url.pathname
   if(req.method==='GET'&&Object.hasOwn(files,path))return reply(200,asset('prod'+path),files[path])
   if(req.method==='GET'&&path==='/capabilities')return reply(200,config)
   if(path==='/razorpay/webhook'&&req.method==='POST'){
    const parts=[];let size=0
    for await(const part of req){size+=part.length;if(size>131072)return reply(413,{});parts.push(part)}
    return reply(staff.webhook(Buffer.concat(parts),req.headers['x-razorpay-signature'],req.headers['x-razorpay-event-id']),{})
   }
   if(path==='/staff'&&req.method==='POST'){
    if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return reply(403,{})
    const token=/^Bearer ([0-9a-f]{64})$/.exec(req.headers.authorization||'')?.[1]
    const pieces=[];let size=0
    for await(const piece of req){size+=piece.length;if(size>8100000)return reply(413,{});pieces.push(piece)}
    const body=JSON.parse(Buffer.concat(pieces).toString())
    if(!body||Array.isArray(body)||typeof body.op!=='string')return reply(400,{})
    return reply(200,await staff.handle(body,token))
   }
   if(req.method!=='POST'||path!=='/lesson')return reply(404,{})
   if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return reply(403,{})
   let data=''
   for await(const chunk of req){data+=chunk;if(data.length>256)return reply(413,{})}
   const body=JSON.parse(data),{id,mode,language}=body
   if(Object.keys(body).sort().join()!=='id,language,mode'||typeof id!=='string'||!Object.hasOwn(cards,id)||!['local','online'].includes(mode)||typeof language!=='string'||!Object.hasOwn(languages,language))return reply(400,{})
   if(!config[mode])return reply(503,{})
   hits=hits.filter(t=>Date.now()-t<60000)
   if(busy||hits.length>=8)return reply(429,{})
   busy=true;hits.push(Date.now())
   try{
    const prompt=id.startsWith('EX-')?'Answer this general educational question in '+languages[language]+'. Use three short sentences and an example. Do not give medical advice. '+cards[id][0]:'Explain the following public learning card in '+languages[language]+'. Use only these facts, no extra claims or advice. Write two short plain sentences. '+cards[id].join(' ')
    const online=mode==='online'
    const upstream=await send(online?'https://api.openai.com/v1/responses':'http://127.0.0.1:11434/api/chat',{
     method:'POST',redirect:'error',signal:AbortSignal.timeout(27000),
     headers:{'Content-Type':'application/json',...(online?{Authorization:'Bearer '+key}:{})},
     body:JSON.stringify(online?{model,input:prompt,store:false,max_output_tokens:400}:{model:local,messages:[{role:'user',content:prompt}],stream:false,options:{num_predict:200,temperature:0.1}})})
    if(!upstream.ok)return reply(502,{})
    const response=await upstream.json()
    const text=online?response.output?.flatMap(x=>x.content||[]).find(x=>x.type==='output_text')?.text:response.message?.content
    if(typeof text!=='string'||!text.trim()||text.length>3000||response.status==='incomplete')return reply(502,{})
    reply(200,{text})
   }finally{busy=false}
  }catch(e){reply(e instanceof SyntaxError?400:502,{})}
 }).once('close',staff.close).listen(port,'127.0.0.1')
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 process.umask(0o077)
 const server=startServer()
 server.once('listening',()=>console.log('Open http://127.0.0.1:8765/   Ctrl+C stops FieldGuide.'))
}
