import {initAdventure,applyAdventure,adventureView} from './adventure.mjs';
export const ROLE = {citizen:"모험가",merchant:"아이템 상인 길드",tax:"왕실 징수원",bank:"골드 금고지기",fund:"길드 스폰서",trade:"이세계 무역상",mint:"왕실 대마법사",audit:"감사원"};
export const ROLES = Object.keys(ROLE);
export const BUILDINGS = [
{id:"quests",name:"퀘스트 게시판",role:"가계",icon:"📜",stage:1,color:"amber",guide:"모험가 루나",lines:["가계는 일해서 소득을 얻고 필요한 물건과 서비스를 소비해요.","돈과 시간은 한정되어 있으므로 무엇을 선택할지 생각해야 해요.","선택할 때 포기한 것 중 가장 가치 있는 것이 기회비용이에요."],story:"100골드로 간식을 사면 보드게임을 살 수 없어요. 어떤 선택이 나에게 더 필요할까요?",q:"포기한 보드게임의 가치를 무엇이라고 할까요?",opts:["이윤","기회비용","관세"],answer:1,hint:"한 가지를 선택하면서 포기한 가치에 주목해 보세요."},
{id:"shop",name:"아이템 상점",role:"기업",icon:"🏪",stage:1,color:"rose",guide:"상인 모모",lines:["기업은 재화나 서비스를 만들어 팔아요.","판매 수입에서 비용을 뺀 것이 이윤이에요.","우리 왕국에서는 상품 가격에 부가가치세를 더해 국고로 보내요."],story:"100골드인 아이템을 세율 10%로 사면 총 110골드를 내요.",q:"가격에 더해 함께 내는 세금은?",opts:["소득세","관세","부가가치세"],answer:2,hint:"상품과 서비스의 거래에서 붙는 세금이에요."},
{id:"treasury",name:"국세청 & 국고",role:"정부",icon:"🏰",stage:1,color:"teal",guide:"징수원 솔",lines:["정부는 세금을 걷고 공동체를 위한 일을 해요.","도로, 신호등처럼 함께 이용하는 시설과 서비스를 마련해요.","세금을 어디에 쓸지는 투명하게 공개하고 함께 결정해요."],story:"우리 모두의 골드를 모으면 왕국 축제와 공동체 지원에 쓸 수 있어요.",q:"세금을 걷어 도서관과 신호등을 마련하는 경제 주체는?",opts:["가계","정부","기업"],answer:1,hint:"공동체 전체를 위해 예산을 쓰는 경제 주체를 찾아보세요."},
{id:"bank",name:"왕국 은행",role:"금융",icon:"🏦",stage:2,color:"blue",guide:"금고지기 토토",lines:["저축은 당장 쓰지 않을 돈을 은행에 맡기는 일이에요.","은행은 맡긴 돈에 이자를 지급하고 필요한 곳에 돈을 빌려줘요.","이자에도 세금이 붙을 수 있어요. 대출은 돌려줄 계획이 필요해요."],story:"10골드를 맡기면 약속한 기간 뒤에 이자가 생길 수 있답니다.",q:"은행 예금 이자에도 세금이 붙을 수 있다.",opts:["O","X"],answer:0,hint:"예금으로 얻은 이자도 소득의 한 종류예요."},
{id:"fund",name:"길드 투자회사",role:"투자",icon:"🌱",stage:2,color:"green",guide:"스폰서 베리",lines:["투자란 미래의 가치를 기대하며 자금을 사용하는 일이에요.","좋은 결과로 수익을 낼 수도 있지만 원금을 잃을 수도 있어요.","이 왕국에서는 모의 사업의 성과로 수익·손실을 계산해요."],story:"새로운 아이템 개발에 투자하면 성공할 수도, 실패할 수도 있어요.",q:"투자하면 원금이 반드시 늘어나고 절대 손해 보지 않는다.",opts:["O","X"],answer:1,hint:"사업이 기대대로 되지 않을 가능성도 생각해 보세요."},
{id:"trade",name:"이세계 무역항",role:"외국",icon:"⚓",stage:3,color:"purple",guide:"무역상 레오",lines:["나라별 자원과 기술이 달라 물건을 서로 주고받아요.","환율은 서로 다른 화폐를 교환하는 비율이에요.","수입품에 관세를 부과하면 수입 가격과 국내 상인의 경쟁에 영향을 줘요."],story:"이웃 왕국에서 희귀 아이템을 들여오려면 환율과 관세를 계산해야 해요.",q:"다른 나라에서 들어오는 물건에 붙이는 세금은?",opts:["관세","소득세","이자소득세"],answer:0,hint:"국경을 넘어 들어오는 물건에 붙는 세금이에요."},
{id:"mint",name:"왕실 조폐국",role:"중앙은행",icon:"🔮",stage:3,color:"indigo",guide:"대마법사 아르",lines:["통화량은 시중에 유통되는 돈의 양이에요.","물건이 늘지 않은 채 돈이 지나치게 늘면 물가 상승 압력이 커질 수 있어요.","중앙은행은 기준금리 등을 조절해 물가 안정에 힘써요."],story:"골드만 갑자기 늘어나면 상점 가격은 어떻게 변할까요?",q:"물건과 서비스의 전반적인 가격이 지속해서 오르는 현상은?",opts:["저축","무역","인플레이션"],answer:2,hint:"물가가 전반적으로 상승하는 현상을 뜻하는 말이에요."},
{id:"raid",name:"보스 레이드",role:"경제 위기",icon:"🐉",stage:3,color:"red",guide:"왕국 수호대",lines:["경제 주체들은 서로 연결되어 있어요.","경제 위기는 돈의 흐름과 사람들의 생활에 함께 영향을 줘요.","각 주체의 해결책을 비교하고 함께 토론해 결정해요."],story:"위기의 왕국을 지키려면 여러 길드가 힘을 모아야 해요.",q:"경제 위기를 해결할 때 바람직한 방법은?",opts:["혼자 골드를 독차지한다","각 경제 주체의 영향을 고려해 협력한다","무조건 골드를 많이 발행한다"],answer:1,hint:"왕국 전체를 지킬 수 있는 공동의 해결책을 생각해 보세요."}
];
export const RAID = {
 inflation:{name:"인플레이션 드래곤",icon:"🐉",story:"골드가 너무 많이 풀려 상점 가격이 두 배가 되었어요.",options:["기준금리를 높여 저축을 유도한다","임시 세율 조정을 학급 회의로 결정한다","골드를 더 많이 발행한다"],good:[0,1]},
 tariff:{name:"관세 골렘",icon:"🗿",story:"이웃 왕국의 저렴한 아이템이 들어와 우리 반 상인이 어려워졌어요.",options:["관세의 장단점을 토론하고 협상한다","새 상품 개발에 투자한다","무조건 모든 수입을 금지한다"],good:[0,1]}
};
export function buildingQuiz(id,raid){
 const b=BUILDINGS.find(b=>b.id===id);
 if(id!=="raid"||raid?.status!=="진행 중")return b;
 if(raid.kind==="inflation")return {...b,story:RAID.inflation.story,q:"골드가 지나치게 많이 풀려 물가가 상승했어요. 해결책을 결정하려면?",opts:["골드를 더 발행한다","저축, 세율 조정 등 여러 방법의 영향을 토론한다","상품을 모두 없앤다"],answer:1,hint:"시중의 골드와 물건의 양을 함께 생각해 보세요."};
 return {...b,story:RAID.tariff.story,q:"수입품이 저렴해지자 국내 기업이 어려워졌어요. 모두의 이익을 고려하려면?",opts:["무조건 수입을 금지한다","관세와 신상품 개발의 장단점을 비교한다","세금을 모두 없앤다"],answer:1,hint:"소비자와 상인, 외국 무역상 모두의 입장을 생각해 보세요."};
}
const uid=()=>crypto.randomUUID();
export const day=()=>new Date().toLocaleDateString("sv-SE",{timeZone:"Asia/Seoul"});
const ts=()=>new Date().toISOString();
const err=(msg)=>{throw new Error(msg)};
const assert=(v,msg)=>{if(!v)err(msg)};
const string=(v,max=100)=>{v=String(v??"").trim();assert(v.length>0&&v.length<=max,"내용을 올바르게 입력해 주세요.");return v};
const number=(v,min=1,max=1000000)=>{v=Number(v);assert(Number.isSafeInteger(v)&&v>=min&&v<=max,`${min}~${max} 사이 정수를 입력해 주세요.`);return v};
const tax=(amount,rate)=>Math.floor(amount*rate/100);
const roleBuilding={merchant:"shop",tax:"treasury",bank:"bank",fund:"fund",trade:"trade",mint:"mint",audit:"treasury",citizen:"quests"};
const playerBy=(s,id)=>{const p=s.players.find(x=>x.id===id);assert(p,"모험가를 찾을 수 없어요.");return p};
const affordability=(p,n)=>assert(p.gold>=n,"보유 골드가 부족해요.");
const increase=(p,n)=>{assert(p.gold+n<=1000000000,"골드 한도에 도달했어요.");p.gold+=n};
const auditLog=(s,label,amount,pid=null,privateNote="")=>{s.ledger.unshift({id:uid(),at:ts(),label,amount,pid,privateNote});};
const personal=(s,p,label,amount)=>{p.history.unshift({id:uid(),at:ts(),label,amount});};
const payTax=(s,p,amount,label)=>{s.treasury+=amount;if(amount){auditLog(s,label,amount,p?.id);if(p)personal(s,p,label,-amount)}};
const reward=(s,p,gold,xp,label,withTax=true)=>{const t=withTax?tax(gold,s.settings.incomeTax):0;increase(p,gold-t);p.xp+=xp;personal(s,p,label,gold);payTax(s,p,t,"소득세");};
const requireGate=(s,p,id)=>{const b=BUILDINGS.find(x=>x.id===id);assert(b&&s.stage>=b.stage,"아직 왕국 운영 단계에서 해금되지 않았어요.");if(p)assert(p.unlocked.includes(id),"먼저 교과 지식 퀴즈를 통과해 주세요.")};
const requireManager=(s,p,role)=>{if(p){assert(p.role===role,"해당 길드의 권한이 필요해요.");requireGate(s,p,roleBuilding[role]);}};
const defaultQuests=[
{name:"나의 1인 1역 수행",gold:30,xp:20,kind:"일일 퀘스트"},
{name:"칠판 닦기",gold:10,xp:10,kind:"공공근로"},
{name:"학습지 배부",gold:10,xp:10,kind:"공공근로"},
{name:"교실 환기",gold:8,xp:8,kind:"공공근로"},
{name:"친구를 배려하거나 발표하기",gold:8,xp:15,kind:"성장 퀘스트"}
].map(x=>({...x,id:uid()}));
const defaultItems=[
{name:"자리 바꾸기권",price:60,cost:10,stock:10,icon:"🪑"},
{name:"보드게임 이용권",price:80,cost:20,stock:10,icon:"🎲"},
{name:"교실 음악 선택권",price:40,cost:5,stock:10,icon:"🎵"}
].map(x=>({...x,id:uid()}));
export function newKingdom(name,code,teacherHash=""){
return {schema:1,code,name:string(name,35),teacherHash,stage:1,treasury:0,pollution:0,enterprise:0,enterpriseProfit:0,bankReserve:0,minted:0,settings:{goal:500,festival:"왕국 보드게임 데이",startGold:100,incomeTax:10,vat:10,interestTax:10,corpTax:10,investmentTax:10,tariff:10,interest:5,loanRate:5,baseRate:5,exchange:2,priceIndex:100,burden:5},players:[],quests:structuredClone(defaultQuests),items:structuredClone(defaultItems),imports:[{id:uid(),name:"별빛 스티커",foreign:20,stock:20},{id:uid(),name:"무지개 책갈피",foreign:30,stock:15}],projects:[{id:uid(),title:"학급 보드게임 만들기",description:"새로운 학급 놀이를 개발합니다.",open:true,stakes:[],result:null},{id:uid(),title:"재활용 아이템 연구",description:"재활용품으로 새로운 상품을 제작합니다.",open:true,stakes:[],result:null}],claims:[],loans:[],requests:[],proposals:[],ledger:[],raid:null,raidHistory:[],festivalHistory:[],ops:[],updated:ts(),revision:0};
}
export function createPlayer(s,name,id=uid(),hash=""){
assert(s.players.length<45,"한 왕국은 최대 45명까지 등록할 수 있어요.");
name=string(name,20);assert(!s.players.some(p=>p.name===name),"이미 사용 중인 별명이에요.");
const p={id,name,hash,role:"citizen",xp:0,gold:s.settings.startGold,savings:0,debt:0,unlocked:[],history:[],inventory:[]};
s.players.push(p);s.minted+=p.gold;personal(s,p,"왕국 기본 골드",p.gold);return p;
}
const req=(s,type,p,data)=>{assert(s.requests.filter(x=>x.status==="대기").length<200,"대기 요청을 먼저 처리해 주세요.");s.requests.unshift({id:uid(),type,by:p?.id??"teacher",data,status:"대기",at:ts()});};
function approveRequest(s,r){const d=r.data;
if(r.type==="item"){s.items.push({id:uid(),name:d.name,price:d.price,cost:d.cost,stock:d.stock,icon:"🎁"})}
if(r.type==="project"){s.projects.push({id:uid(),title:d.title,description:d.description,open:true,stakes:[],result:null})}
if(r.type==="import"){s.imports.push({id:uid(),name:d.name,foreign:d.foreign,stock:d.stock})}
if(r.type==="policy"){for(const k of ["baseRate","interest","priceIndex","exchange","tariff"])if(d[k]!=null)s.settings[k]=d[k]}
if(r.type==="mint"){const p=playerBy(s,d.pid);increase(p,d.amount);s.minted+=d.amount;personal(s,p,"조폐국 골드 발행",d.amount)}
if(r.type==="interest"){interest(s)}
if(r.type==="settle"){settle(s,d.id,d.percent)}
if(r.type==="corpTax"){corporateTax(s)}
if(r.type==="loan"){loanApprove(s,d.id)}
}
function loanApprove(s,id){const l=s.loans.find(x=>x.id===id&&x.status==="대기");assert(l,"이미 처리된 대출이에요.");const p=playerBy(s,l.pid);assert(p.debt===0,"기존 대출을 먼저 상환해야 해요.");increase(p,l.amount);p.debt=l.amount+tax(l.amount,s.settings.loanRate);l.status="승인";l.total=p.debt;personal(s,p,"은행 대출",l.amount);s.minted+=l.amount;}
function interest(s){for(const p of s.players){const i=tax(p.savings,s.settings.interest),t=tax(i,s.settings.interestTax);p.savings+=i-t;if(i){personal(s,p,"예금 이자",i);payTax(s,p,t,"이자소득세");s.minted+=i;}}}
function corporateTax(s){let profit=Math.max(0,s.enterpriseProfit),t=tax(profit,s.settings.corpTax);assert(s.enterprise>=t,"기업 금고가 부족해요.");s.enterprise-=t;s.enterpriseProfit=0;payTax(s,null,t,"법인세");}
function settle(s,id,percent){const pr=s.projects.find(x=>x.id===id&&x.open);assert(pr,"이미 종료되었거나 없는 사업이에요.");pr.open=false;pr.result=percent;for(const st of pr.stakes){const p=playerBy(s,st.pid),gross=Math.max(0,st.amount+Math.floor(st.amount*percent/100)),gain=Math.max(0,gross-st.amount),t=tax(gain,s.settings.investmentTax);increase(p,gross-t);personal(s,p,`투자 정산: ${pr.title}`,gross);payTax(s,p,t,"투자 수익세");st.payout=gross-t;}}
const teacherOnly=p=>assert(!p,"교사만 처리할 수 있어요.");
export function apply(s,actor,a){
 if(String(a.type).startsWith("adv")&&applyAdventure(s,actor,a))return s;
 const p=actor==="teacher"?null:playerBy(s,actor);
 const student=()=>assert(p,"모험가 화면에서만 이용할 수 있어요.");
 const gate=id=>requireGate(s,p,id);
 const teacher=()=>teacherOnly(p);
 switch(a.type){
 case "quiz":{student();const b=buildingQuiz(a.id,s.raid);assert(b&&s.stage>=b.stage,"아직 해금되지 않았어요.");assert(Number(a.answer)===b.answer,b.hint);if(!p.unlocked.includes(b.id)){p.unlocked.push(b.id);p.xp+=5;}break;}
 case "role":{teacher();const target=playerBy(s,a.pid);assert(ROLES.includes(a.value),"올바른 직업을 선택해 주세요.");target.role=a.value;break;}
 case "settings":{teacher();const x=a.values||{};if(x.name!=null)s.name=string(x.name,35);if(x.stage!=null)s.stage=number(x.stage,1,3);if(x.pollution!=null)s.pollution=number(x.pollution,0,100);
 for(const k of ["incomeTax","vat","interestTax","corpTax","investmentTax","tariff","interest","loanRate","baseRate"])if(x[k]!=null)s.settings[k]=number(x[k],0,50);
 for(const k of ["goal","startGold","exchange","priceIndex","burden"])if(x[k]!=null)s.settings[k]=number(x[k],k==="startGold"||k==="burden"?0:1,k==="priceIndex"?300:k==="exchange"?100:100000);
 if(x.festival!=null)s.settings.festival=string(x.festival,60);break;}
 case "claim":{student();gate("quests");const q=s.quests.find(x=>x.id===a.id);assert(q,"퀘스트가 없어요.");assert(!s.claims.some(x=>x.pid===p.id&&x.qid===q.id&&x.day===day()&&x.status!=="반려"),"오늘 이미 신청했어요.");const response=String(a.response??"").trim().slice(0,500);if(q.mode==="quiz"){assert(response===q.answer,"다시 생각해 보세요.");reward(s,p,q.gold,q.xp,q.name);}else if(q.mode==="written")assert(response.length>0,"답변을 작성해 주세요.");s.claims.unshift({id:uid(),pid:p.id,qid:q.id,name:q.name,gold:q.gold,xp:q.xp,day:day(),status:q.mode==="quiz"?"승인":"대기",response});break;}
 case "claimReview":{teacher();const c=s.claims.find(x=>x.id===a.id&&x.status==="대기");assert(c,"이미 처리된 신청이에요.");c.status=a.ok?"승인":"반려";if(a.ok)reward(s,playerBy(s,c.pid),c.gold,c.xp,c.name);break;}
 case "addQuest":{teacher();s.quests.push({id:uid(),name:string(a.name,50),gold:number(a.gold,0,10000),xp:number(a.xp,0,1000),kind:string(a.kind,20),description:String(a.description??"").slice(0,500),mode:["quiz","written"].includes(a.mode)?a.mode:"manual",answer:a.mode==="quiz"?string(a.answer,100):null,options:a.mode==="quiz"?String(a.options||"").split("|").map(x=>x.trim()).filter(Boolean).slice(0,6):[]});if(a.mode==="quiz"){const q=s.quests.at(-1);assert(q.options.length>=2&&q.options.includes(q.answer),"선택지와 정답이 일치해야 해요.");}break;}
 case "removeQuest":{teacher();s.quests=s.quests.filter(x=>x.id!==a.id);break;}
 case "reward":{teacher();reward(s,playerBy(s,a.pid),number(a.gold,0,100000),number(a.xp,0,10000),string(a.label,50));break;}
 case "burden":{teacher();const t=playerBy(s,a.pid),amt=number(a.amount,0,10000);affordability(t,amt);t.gold-=amt;payTax(s,t,amt,"환경·질서 복구 부담금");s.pollution=Math.max(0,(s.pollution||0)-5);personal(s,t,`복구 사유: ${string(a.label,60)}`,0);break;}
 case "buy":{student();gate("shop");const it=s.items.find(x=>x.id===a.id);assert(it&&it.stock>0,"품절된 상품이에요.");const base=Math.ceil(it.price*s.settings.priceIndex/100),t=tax(base,s.settings.vat),cost=base+t;affordability(p,cost);p.gold-=cost;it.stock--;s.enterprise+=base;s.enterpriseProfit+=base-it.cost;personal(s,p,`상점 구매: ${it.name}`,-base);payTax(s,p,t,"부가가치세");p.inventory.unshift({id:uid(),name:it.name,at:ts(),used:false});break;}
 case "useItem":{student();assert(!s.adventure,"이용권은 교사에게 사용을 신청해 주세요.");const item=p.inventory.find(x=>x.id===a.id&&!x.used);assert(item,"이미 사용했거나 없는 아이템이에요.");item.used=true;break;}
 case "addItem":{requireManager(s,p,"merchant");gate("shop");const d={name:string(a.name,40),price:number(a.price),cost:number(a.cost,0,100000),stock:number(a.stock,1,1000)};if(p)req(s,"item",p,d);else approveRequest(s,{type:"item",data:d});break;}
 case "editItem":{teacher();const it=s.items.find(x=>x.id===a.id);assert(it,"상품이 없어요.");it.price=number(a.price);it.stock=number(a.stock,0,1000);break;}
 case "corpTax":{requireManager(s,p,"merchant");gate("shop");if(p)req(s,"corpTax",p,{});else corporateTax(s);break;}
 case "deposit":{student();gate("bank");const n=number(a.amount);affordability(p,n);p.gold-=n;p.savings+=n;personal(s,p,"은행 예금",-n);break;}
 case "withdraw":{student();gate("bank");const n=number(a.amount);assert(p.savings>=n,"예금 잔액이 부족해요.");p.savings-=n;increase(p,n);personal(s,p,"예금 인출",n);break;}
 case "loan":{student();gate("bank");assert(p.debt===0&&!s.loans.some(x=>x.pid===p.id&&x.status==="대기"),"기존 대출 또는 신청이 있어요.");s.loans.unshift({id:uid(),pid:p.id,amount:number(a.amount,1,5000),status:"대기",at:ts()});break;}
 case "loanReview":{requireManager(s,p,"bank");gate("bank");const l=s.loans.find(x=>x.id===a.id&&x.status==="대기");assert(l,"대출 신청이 없어요.");if(p){assert(a.ok,"반려는 교사가 처리해요.");assert(!s.requests.some(r=>r.type==="loan"&&r.data.id===l.id&&r.status==="대기"),"이미 승인 요청했어요.");req(s,"loan",p,{id:l.id});}else if(a.ok)loanApprove(s,l.id);else l.status="반려";break;}
 case "repay":{student();gate("bank");const n=number(a.amount);assert(n<=p.debt,"상환할 금액을 확인해 주세요.");affordability(p,n);p.gold-=n;p.debt-=n;personal(s,p,"대출 상환",-n);break;}
 case "interest":{requireManager(s,p,"bank");gate("bank");if(p)req(s,"interest",p,{});else interest(s);break;}
 case "invest":{student();gate("fund");const pr=s.projects.find(x=>x.id===a.id&&x.open);assert(pr,"투자 기간이 끝났어요.");const n=number(a.amount,1,100000);affordability(p,n);p.gold-=n;pr.stakes.push({pid:p.id,amount:n});personal(s,p,`투자: ${pr.title}`,-n);break;}
 case "addProject":{requireManager(s,p,"fund");gate("fund");const d={title:string(a.title,50),description:string(a.description,160)};if(p)req(s,"project",p,d);else approveRequest(s,{type:"project",data:d});break;}
 case "settle":{requireManager(s,p,"fund");gate("fund");const d={id:a.id,percent:number(a.percent,-100,100)};assert(s.projects.some(x=>x.id===d.id&&x.open),"이미 종료된 사업이에요.");if(p)req(s,"settle",p,d);else settle(s,d.id,d.percent);break;}
 case "importBuy":{student();assert(!s.adventure,"무역은 왕립 상단이 진행해요.");gate("trade");const it=s.imports.find(x=>x.id===a.id&&x.stock>0);assert(it,"품절이에요.");const base=it.foreign*s.settings.exchange,t=tax(base,s.settings.tariff);affordability(p,base+t);p.gold-=base+t;it.stock--;personal(s,p,`수입품 구매: ${it.name}`,-base);payTax(s,p,t,"관세");p.inventory.unshift({id:uid(),name:it.name,at:ts(),used:false});break;}
 case "addImport":{if(s.adventure)teacher();requireManager(s,p,"trade");gate("trade");const d={name:string(a.name,40),foreign:number(a.foreign,1,10000),stock:number(a.stock,1,1000)};if(p)req(s,"import",p,d);else approveRequest(s,{type:"import",data:d});break;}
 case "policy":{requireManager(s,p,"mint");gate("mint");const d={baseRate:number(a.baseRate,0,50),interest:number(a.baseRate,0,50),priceIndex:number(a.priceIndex,1,300),exchange:number(a.exchange,1,100),tariff:number(a.tariff,0,50)};if(p)req(s,"policy",p,d);else approveRequest(s,{type:"policy",data:d});break;}
 case "mint":{requireManager(s,p,"mint");gate("mint");const d={pid:playerBy(s,a.pid).id,amount:number(a.amount,1,10000)};if(p)req(s,"mint",p,d);else approveRequest(s,{type:"mint",data:d});break;}
 case "requestReview":{teacher();const r=s.requests.find(x=>x.id===a.id&&x.status==="대기");assert(r,"이미 처리됐어요.");if(a.ok)approveRequest(s,r);r.status=a.ok?"승인":"반려";break;}
 case "propose":{if(p){gate("treasury");assert(p.role==="tax"||p.role==="audit","징수원 또는 감사원만 예산안을 작성할 수 있어요.");}s.proposals.unshift({id:uid(),title:string(a.title,50),kind:a.kind==="복지"?"복지":"공공재",amount:number(a.amount,1,100000),pid:a.kind==="복지"?playerBy(s,a.pid).id:null,by:p?.id??"teacher",votes:{},audit:false,status:"투표 중",at:ts()});break;}
 case "vote":{student();gate("treasury");const pr=s.proposals.find(x=>x.id===a.id&&x.status==="투표 중");assert(pr,"투표가 종료되었어요.");assert(!Object.hasOwn(pr.votes,p.id),"이미 투표했어요.");pr.votes[p.id]=a.yes===true;break;}
 case "audit":{assert(!p||p.role==="audit","감사원 권한이 필요해요.");gate("treasury");const pr=s.proposals.find(x=>x.id===a.id&&x.status==="투표 중");assert(pr,"이미 종료되었어요.");pr.audit=true;break;}
 case "budget":{teacher();const pr=s.proposals.find(x=>x.id===a.id&&x.status==="투표 중");assert(pr,"예산안이 없어요.");if(!a.ok){pr.status="부결";break;}const votes=Object.values(pr.votes);assert(pr.audit,"감사 확인이 먼저 필요해요.");assert(votes.filter(Boolean).length>votes.length/2,"찬성표가 과반이어야 해요.");assert(s.treasury>=pr.amount,"국고가 부족해요.");s.treasury-=pr.amount;if(pr.kind==="복지"){const t=playerBy(s,pr.pid);increase(t,pr.amount);personal(s,t,"기초 생활 지원",pr.amount);}auditLog(s,pr.kind==="복지"?"기초 생활 지원":pr.title,-pr.amount,pr.pid);pr.status="집행";break;}
 case "welfare":{teacher();const t=playerBy(s,a.pid),n=number(a.amount,1,100000);assert(s.treasury>=n,"국고가 부족해요.");s.treasury-=n;increase(t,n);personal(s,t,"기초 생활 지원",n);auditLog(s,"기초 생활 지원",-n,t.id);break;}
 case "festival":{teacher();assert(s.treasury>=s.settings.goal,"공동 목표에 아직 도달하지 않았어요.");s.treasury-=s.settings.goal;auditLog(s,"왕국 축제",-s.settings.goal);s.festivalHistory.unshift({name:s.settings.festival,at:ts()});break;}
 case "raidStart":{teacher();gate("raid");assert(!s.raid||s.raid.status!=="진행 중","이미 레이드가 진행 중이에요.");assert(RAID[a.id],"위기를 선택해 주세요.");s.raid={id:uid(),kind:a.id,status:"진행 중",answers:{},at:ts()};if(a.id==="inflation")s.settings.priceIndex=200;break;}
 case "raidAnswer":{student();gate("raid");assert(s.raid?.status==="진행 중","현재 진행 중인 레이드가 없어요.");assert(!s.raid.answers[p.id],"이미 의견을 냈어요.");s.raid.answers[p.id]={choice:number(a.choice,0,2),reason:string(a.reason,180),role:p.role};break;}
 case "raidEnd":{teacher();assert(s.raid?.status==="진행 중","진행 중인 레이드가 없어요.");const v=Object.entries(s.raid.answers),good=v.filter(([,a])=>RAID[s.raid.kind].good.includes(a.choice));assert(v.length>0,"학생 의견을 먼저 받아 주세요.");s.raid.status=good.length>v.length/2?"성공":"재도전";if(s.raid.status==="성공"){for(const [id] of v)playerBy(s,id).xp+=25;if(s.raid.kind==="inflation"){s.settings.priceIndex=100;s.settings.baseRate=Math.min(50,s.settings.baseRate+2);s.settings.interest=s.settings.baseRate;}}s.raidHistory.unshift(structuredClone(s.raid));break;}
 default:err("지원하지 않는 활동이에요.");
 }
 s.updated=ts();s.revision++;return s;
}
export function userView(s,actor){
const teacher=actor==="teacher",me=teacher?null:playerBy(s,actor),manager=teacher||me.role==="tax"||me.role==="audit",banker=teacher||me.role==="bank",mint=teacher||me.role==="mint";
const {teacherHash,ops,players,ledger,claims,loans,requests,proposals,projects,raid,raidHistory,adventure,quests,...rest}=s;
const visiblePlayers=players.map(({hash,history,inventory,unlocked,adventure,...p})=>teacher?{...p,history,inventory,unlocked,adventure}: manager||banker||mint?{id:p.id,name:p.name,role:p.role}:{id:p.id,role:p.role});
const own=me?(({hash,...p})=>p)(me):null;
return {...rest,quests:quests.map(q=>teacher?q:(({answer,...safe})=>safe)(q)),adventure:adventure?adventureView(s,actor):null,teacher,me:own,players:visiblePlayers,
 ledger:ledger.map(({pid,privateNote,...l})=>teacher?{...l,pid,privateNote}:l),
 claims:claims.filter(c=>teacher||c.pid===actor),
 loans:loans.filter(l=>banker||l.pid===actor),
 requests:requests.filter(r=>teacher||r.by===actor),
 proposals:proposals.map(({votes,pid,...pr})=>({...pr,pid:teacher?pid:null,title:pr.kind==="복지"&&!teacher?"기초 생활 지원":pr.title,yes:Object.values(votes).filter(Boolean).length,no:Object.values(votes).filter(x=>!x).length,voted:Object.hasOwn(votes,actor)})),
 projects:projects.map(({stakes,...pr})=>({...pr,total:stakes.reduce((a,b)=>a+b.amount,0),stakes:teacher?stakes:stakes.filter(x=>x.pid===actor)})),
 raid:raid?{...raid,answers:teacher?raid.answers:Object.fromEntries(Object.entries(raid.answers).map(([id,v])=>[id===actor?id:"anonymous-"+id,{...v,reason:id===actor?v.reason:""}]))}:null,
 raidHistory:raidHistory.map(({answers,...r})=>({...r,participants:Object.keys(answers).length})),
 circulation:players.reduce((n,p)=>n+p.gold,0)+s.enterprise,
 totalSavings:players.reduce((n,p)=>n+p.savings,0)
};
}
