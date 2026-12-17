import test from 'node:test';
import assert from 'node:assert/strict';
import {createPlayer,newKingdom,apply,userView,BUILDINGS} from '../public/rules.mjs';
import {makeHandler} from '../src/api.mjs';
import {randomBytes,randomUUID} from 'node:crypto';
function fixture(){const s=newKingdom('Test','TEST');const p=createPlayer(s,'A');return {s,p};}
const quiz=(s,p,id)=>apply(s,p.id,{type:'quiz',id,answer:BUILDINGS.find(b=>b.id===id).answer});
test('tutorial gate, stages, one XP reward, and manual quest approval',()=>{
 const {s,p}=fixture();assert.throws(()=>apply(s,p.id,{type:'quiz',id:'bank',answer:0}),/해금/);
 assert.throws(()=>apply(s,p.id,{type:'claim',id:s.quests[0].id}),/퀴즈/);
 assert.throws(()=>apply(s,p.id,{type:'quiz',id:'quests',answer:0}));
 quiz(s,p,'quests');quiz(s,p,'quests');assert.equal(p.xp,5);
 apply(s,p.id,{type:'claim',id:s.quests[0].id});assert.equal(p.gold,100);
 assert.throws(()=>apply(s,p.id,{type:'claim',id:s.quests[0].id}),/이미/);
 assert.throws(()=>apply(s,p.id,{type:'claimReview',id:s.claims[0].id,ok:true}),/교사/);
 apply(s,'teacher',{type:'claimReview',id:s.claims[0].id,ok:true});assert.equal(p.gold,127);assert.equal(s.treasury,3);assert.equal(p.xp,25);
});
test('VAT, enterprise accounting, inventory, debt and interest tax',()=>{
 const {s,p}=fixture();quiz(s,p,'shop');apply(s,p.id,{type:'buy',id:s.items[0].id});assert.equal(p.gold,34);assert.equal(s.treasury,6);assert.equal(s.enterprise,60);assert.equal(p.inventory.length,1);assert.equal(s.enterpriseProfit,50);
 apply(s,'teacher',{type:'corpTax'});assert.equal(s.treasury,11);assert.equal(s.enterprise,55);
 s.stage=2;quiz(s,p,'bank');apply(s,p.id,{type:'deposit',amount:30});assert.equal(p.gold,4);assert.equal(p.savings,30);s.settings.interest=50;apply(s,'teacher',{type:'interest'});assert.equal(p.savings,44);assert.equal(s.treasury,12);
 apply(s,p.id,{type:'loan',amount:20});apply(s,'teacher',{type:'loanReview',id:s.loans[0].id,ok:true});assert.equal(p.debt,21);assert.equal(p.gold,24);apply(s,p.id,{type:'repay',amount:21});assert.equal(p.debt,0);assert.equal(p.gold,3);
});
test('investment gain/tax and loss, trade tariff, raid',()=>{
 const {s,p}=fixture();s.stage=3;quiz(s,p,'fund');apply(s,p.id,{type:'invest',id:s.projects[0].id,amount:50});apply(s,'teacher',{type:'settle',id:s.projects[0].id,percent:40});assert.equal(p.gold,118);assert.equal(s.treasury,2);
 apply(s,p.id,{type:'invest',id:s.projects[1].id,amount:20});apply(s,'teacher',{type:'settle',id:s.projects[1].id,percent:-50});assert.equal(p.gold,108);
 quiz(s,p,'trade');apply(s,p.id,{type:'importBuy',id:s.imports[0].id});assert.equal(p.gold,64);assert.equal(s.treasury,6);
 quiz(s,p,'raid');apply(s,'teacher',{type:'raidStart',id:'inflation'});assert.equal(s.settings.priceIndex,200);apply(s,p.id,{type:'raidAnswer',choice:0,reason:'저축 유도'});apply(s,'teacher',{type:'raidEnd'});assert.equal(s.raid.status,'성공');assert.equal(s.settings.priceIndex,100);
});
test('budget voting, audit verification, privacy and role restriction',()=>{
 const {s,p}=fixture();const clerk=createPlayer(s,'B');const auditor=createPlayer(s,'C');clerk.role='tax';auditor.role='audit';s.treasury=200;quiz(s,p,'treasury');quiz(s,clerk,'treasury');quiz(s,auditor,'treasury');
 assert.throws(()=>apply(s,p.id,{type:'propose',title:'test',amount:10}),/징수원/);
 apply(s,clerk.id,{type:'propose',title:'축제',amount:100});const id=s.proposals[0].id;
 apply(s,p.id,{type:'vote',id,yes:true});assert.throws(()=>apply(s,p.id,{type:'vote',id,yes:false}),/이미/);
 assert.throws(()=>apply(s,'teacher',{type:'budget',id,ok:true}),/감사/);apply(s,auditor.id,{type:'audit',id});apply(s,'teacher',{type:'budget',id,ok:true});assert.equal(s.treasury,100);
 const v=userView(s,p.id);assert(!('teacherHash' in v));assert(!('hash' in v.me));assert(!('gold' in v.players[1]));assert(!('name' in v.players[1]));assert(!('votes' in v.proposals[0]));
});
test('guild request must be authorized and teacher approves',()=>{
 const {s,p}=fixture();quiz(s,p,'shop');assert.throws(()=>apply(s,p.id,{type:'addItem',name:'x',cost:2,stock:1,price:5}),/권한/);
 p.role='merchant';apply(s,p.id,{type:'addItem',name:'x',cost:2,stock:1,price:5});assert.equal(s.items.length,3);apply(s,'teacher',{type:'requestReview',id:s.requests[0].id,ok:true});assert.equal(s.items.length,4);assert.equal(s.items.at(-1).name,'x');
});
function memory(){let m=new Map;return {async getWithMetadata(k){const r=m.get(k);return r?structuredClone(r):null;},async setJSON(k,data,opts){const old=m.get(k);if(opts.onlyIfNew&&old||opts.onlyIfMatch&&old?.etag!==opts.onlyIfMatch)return {modified:false};m.set(k,{etag:randomUUID(),data:structuredClone(data)});return {modified:true}}}}
const token=()=>randomBytes(16).toString('hex');
async function call(api,data){const res=await api(new Request('http://localhost/api/kingdom',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}));return {status:res.status,body:await res.json()}}
test('API creates accountless kingdom, resumes via separate code, blocks impersonation, atomic concurrent writes and duplicate ops',async()=>{
 const store=memory(),api=makeHandler(store),teacher=token(),student=token();let res=await call(api,{type:'create',name:'테스트 왕국',token:teacher});assert.equal(res.status,201);const code=res.body.code;
 const teacherAuth={code,token:teacher},studentAuth={code,token:student};
 const act=(auth,action,opId=randomUUID())=>call(api,{...auth,type:'action',action,opId});
 res=await act(teacherAuth,{type:'addPlayer',name:'하늘',secret:student});assert.equal(res.status,200);let pid=res.body.view.players[0].id;
 assert.equal((await call(api,{...studentAuth,type:'view'})).body.view.me.name,'하늘');
 assert.equal((await call(api,{...studentAuth,token:token(),type:'view'})).status,401);
 assert.equal((await act(studentAuth,{type:'settings',values:{incomeTax:0}})).status,400);
 assert.equal((await act(studentAuth,{type:'addPlayer',name:'illegal',secret:token()})).status,403);
 const results=await Promise.all([act(teacherAuth,{type:'reward',pid,gold:100,xp:20,label:'월급'}),act(teacherAuth,{type:'reward',pid,gold:100,xp:20,label:'월급'})]);assert(results.every(x=>x.status===200));
 let op=randomUUID();await act(teacherAuth,{type:'reward',pid,gold:100,xp:20,label:'월급'},op);await act(teacherAuth,{type:'reward',pid,gold:100,xp:20,label:'월급'},op);
 res=await call(makeHandler(store),{...studentAuth,type:'view'});assert.equal(res.body.view.me.gold,370);assert.equal(res.body.view.treasury,30);assert.equal(res.body.view.me.xp,60);
 assert(!('teacherHash' in res.body.view));assert(!('ops' in res.body.view));assert(!('hash' in res.body.view.me));
 const next=token();await act(teacherAuth,{type:'resetCode',pid,secret:next});assert.equal((await call(api,{...studentAuth,type:'view'})).status,401);assert.equal((await call(api,{code,token:next,type:'view'})).body.view.me.gold,370);
});
