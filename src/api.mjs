import {initAdventure} from '../public/adventure.mjs';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import {newKingdom,createPlayer,apply,userView} from '../public/rules.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex');
const eq=(a,b)=>typeof a==="string"&&a.length===64&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const response=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const isToken=t=>typeof t==="string"&&/^[a-f0-9]{32}$/i.test(t);
const isCode=c=>typeof c==="string"&&/^[A-F0-9]{12}$/.test(c);
const fail=(message,status=400)=>response({error:message},status);
const auth=(s,token)=>{if(!isToken(token))return null;const h=hash(token);if(eq(s.teacherHash,h))return "teacher";return s.players.find(p=>eq(p.hash,h))?.id??null;};
export function makeHandler(store) {
 return async function handler(request){
  if(request.method!=="POST")return fail("POST만 허용합니다.",405);
  if(!request.headers.get("content-type")?.includes("application/json"))return fail("JSON 요청만 허용합니다.",415);
  let data;try{const raw=await request.text();if(raw.length>12000)return fail("요청이 너무 큽니다.",413);data=JSON.parse(raw)}catch{return fail("요청을 확인해 주세요.")}
  if(!data||typeof data!=="object")return fail("요청을 확인해 주세요.");
  const {type,code,token,opId,action}=data;
  if(!isToken(token))return fail("접속 코드 형식을 확인해 주세요.",401);
  try{
   if(type==="create"){
    for(let i=0;i<4;i++){
     const code=randomBytes(6).toString("hex").toUpperCase();
     let s;try{s=initAdventure(newKingdom(data.name,code,hash(token)))}catch(e){return fail(e.message)}
     const r=await store.setJSON(code,s,{onlyIfNew:true});
     if(r.modified)return response({code,view:userView(s,"teacher")},201);
    }
    return fail("왕국 생성에 실패했습니다. 다시 시도해 주세요.",503);
   }
   if(!isCode(code))return fail("왕국 코드를 확인해 주세요.",401);
   for(let attempt=0;attempt<5;attempt++){
    const current=await store.getWithMetadata(code,{type:"json",consistency:"strong"});
    if(!current?.data)return fail("왕국 또는 접속 코드가 올바르지 않아요.",401);
    const s=current.data, actor=auth(s,token);
    if(!actor)return fail("왕국 또는 접속 코드가 올바르지 않아요.",401);
    initAdventure(s);
    if(type==="view")return response({view:userView(s,actor)});
    if(type!=="action"||!action||typeof action!=="object")return fail("활동을 확인해 주세요.");
    if(typeof opId!=="string"||!/^[-a-f0-9]{36}$/i.test(opId))return fail("요청 식별자가 없어요.");
    if(s.ops.some(x=>x.id===opId&&x.actor===actor))return response({view:userView(s,actor)});
    try{
     if(action.type==="addPlayer"||action.type==="resetCode"){
      if(actor!=="teacher")return fail("교사만 처리할 수 있어요.",403);
      if(!isToken(action.secret))return fail("개인 코드 형식을 확인해 주세요.");
      const h=hash(action.secret);if(eq(s.teacherHash,h)||s.players.some(p=>eq(p.hash,h)))return fail("이미 사용된 코드예요.");
      if(action.type==="addPlayer")createPlayer(s,action.name,crypto.randomUUID(),h);
      else {const p=s.players.find(p=>p.id===action.pid);if(!p)return fail("모험가가 없어요.");p.hash=h;}
      s.revision++;s.updated=new Date().toISOString();
     } else {
      if(s.ledger.length>50000||s.claims.length>50000)return fail("기록 한도에 도달했어요. 교사에게 문의해 주세요.",409);
      apply(s,actor,action);
     }
    }catch(e){return fail(e.message)}
    initAdventure(s);s.ops.push({id:opId,actor});if(s.ops.length>1000)s.ops=s.ops.slice(-1000);
    const r=await store.setJSON(code,s,{onlyIfMatch:current.etag});
    if(r.modified)return response({view:userView(s,actor)});
   }
   return fail("동시에 다른 활동이 처리됐어요. 새로고침 후 다시 시도해 주세요.",409);
  }catch(e){console.error("kingdom storage error",e?.name);return fail("저장 서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.",503);}
 };
}
