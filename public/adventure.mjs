import {newPrologue,advancePrologue} from './prologue.mjs';
import {TALK_STEP,journeyStep} from './journey.mjs';
export const GOODS={
 berry:{name:'달빛 열매',icon:'🍓'},herb:{name:'마법 약초',icon:'🌿'},wood:{name:'별빛 목재',icon:'🪵'},ore:{name:'철광석',icon:'⛏️'},crystal:{name:'마법 수정',icon:'💎'},fish:{name:'은빛 물고기',icon:'🐟'},egg:{name:'드래곤 알',icon:'🥚'},silk:{name:'바람 왕국 비단',icon:'🧵'},salt:{name:'해양 왕국 소금',icon:'🧂'},feed:{name:'특별한 드래곤 먹이',icon:'🍖',recipe:{berry:2,fish:1}},cape:{name:'별빛 망토',icon:'🧥',recipe:{silk:1,crystal:1}},collar:{name:'수정 목걸이',icon:'📿',recipe:{ore:1,crystal:1}},bed:{name:'드래곤 침대',icon:'🛏️',recipe:{wood:3}},lamp:{name:'마법 램프',icon:'🏮',recipe:{wood:1,crystal:1}},dragon:{name:'어린 드래곤',icon:'🐉'}
};
export const REGIONS={forest:{name:'정령의 숲',icon:'🌳',goods:['berry','herb','wood']},mine:{name:'수정 광산',icon:'💎',goods:['ore','crystal']},lake:{name:'달빛 호수',icon:'🐟',goods:['fish']},valley:{name:'드래곤의 계곡',icon:'🐉',goods:['egg','dragon']}};
export const FOREIGN=[{id:'silk',name:'바람 왕국',foreign:6},{id:'salt',name:'해양 왕국',foreign:4},{id:'crystal',name:'화염 왕국',foreign:8}];
const uid=()=>crypto.randomUUID(), now=()=>new Date().toISOString();
export const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'});
const check=(v,m)=>{if(!v)throw Error(m)};
const int=(v,min=1,max=100000)=>{v=Number(v);check(Number.isSafeInteger(v)&&v>=min&&v<=max,min+'~'+max+' 사이의 정수를 입력하세요.');return v};
const str=(v,max=60)=>{v=String(v??'').trim();check(v&&v.length<=max,'내용을 확인해 주세요.');return v};
const db=p=>p.adventure, stock=(p,id)=>db(p).bag[id]||0;
const addCost=(p,id,n)=>{db(p).basis??={};db(p).basis[id]=(db(p).basis[id]||0)+n};
const takeCost=(p,id,n)=>{db(p).basis??={};const cost=Math.floor((db(p).basis[id]||0)*n/Math.max(1,stock(p,id)));db(p).basis[id]=(db(p).basis[id]||0)-cost;return cost};
const add=(p,id,n)=>{check(GOODS[id],'없는 상품이에요.');const value=stock(p,id)+n;check(value>=0&&value<=100000,'보유 수량을 확인해 주세요.');db(p).bag[id]=value};
const log=(p,label,amount,category)=>p.history.unshift({id:uid(),at:now(),label,amount,category});
const gold=(p,n)=>{check(p.gold+n>=0,'보유 골드가 부족해요.');check(p.gold+n<=1e9,'골드 한도에 도달했어요.');p.gold+=n};
const levy=(s,p,amt)=>{if(!amt)return;s.treasury+=amt;s.ledger.unshift({id:uid(),at:now(),label:'시장 거래세',amount:amt,pid:p.id,privateNote:''});log(p,'시장 거래세',-amt,'세금')};
function dragon(name='루미',kind='새싹 드래곤'){return {name,kind,level:1,xp:0,full:60,bond:20}}
export function initAdventure(s){
 if(!s.adventure){
  s.stage=3;
  s.adventure={offers:[],gatherLimit:12,royalStock:{silk:0,salt:0,crystal:0},royalPrice:{silk:20,salt:14,crystal:30},royalCost:{silk:0,salt:0,crystal:0},tradeLog:[],saleLog:[],version:2};
  const defaults=[['급식 줄 우선권',100,3,'🍱'],['음악 신청권',50,5,'🎵'],['특별 문구 세트',200,4,'✏️']];
  for(const [name,price,stock,icon] of defaults) if(!s.items.some(i=>i.name===name))s.items.push({id:'reward-'+icon,name,price,stock,icon,cost:0});
  for(const x of s.projects){if(x.stakes.length||!x.open)continue;if(x.title==='학급 보드게임 만들기'){x.title='왕국 무역항 확장';x.description='새 부두를 만들어 더 많은 무역선을 맞이합니다.'}if(x.title==='재활용 아이템 연구'){x.title='드래곤 보호구역 건설';x.description='안전한 둥지와 먹이 정원을 조성합니다.'}}
 }
 for(const p of s.players){p.adventure??={bag:{berry:3},dragon:dragon(),day:'',gathered:0,shopName:p.name+'의 상점',equipped:[],goal:500,shopSales:0,shopCosts:0};}
 for(const p of s.players){p.adventure.journey??=0;p.adventure.prologue??=newPrologue();}
 return s;
}
export function adventureView(s,actor){
 initAdventure(s);
 const a=s.adventure,teacher=actor==='teacher';
 return {gatherLimit:a.gatherLimit,royalStock:a.royalStock,royalPrice:a.royalPrice,offers:a.offers.filter(x=>x.qty>0).map(({basis,...x})=>({...x,sellerName:s.players.find(p=>p.id===x.seller)?.adventure.shopName||'모험가 상점'})),tradeLog:a.tradeLog.slice(0,40),...(teacher?{royalCost:a.royalCost,saleLog:a.saleLog.slice(0,100)}:{})};
}
export function applyAdventure(s,actor,a){
 initAdventure(s);
 if(!String(a.type).startsWith('adv'))return false;
 const p=s.players.find(x=>x.id===actor),teacher=()=>check(actor==='teacher','교사만 처리할 수 있어요.'),student=()=>check(p,'모험가만 이용할 수 있어요.'),get=id=>{let v=s.adventure.offers.find(o=>o.id===id&&o.qty>0);check(v,'판매가 종료되었어요.');return v},ad=s.adventure;
 const updateDay=()=>{if(db(p).day!==today()){db(p).day=today();db(p).gathered=0}};
 switch(a.type){
 case 'advPrologue':{student();db(p).prologue=advancePrologue(db(p).prologue,a.id,a.choice);break;}
 case 'advJourney':{student();const step=journeyStep(p);check(Object.hasOwn(TALK_STEP,a.id)&&TALK_STEP[a.id]===step,'현재 모험 의뢰부터 완료해 주세요.');db(p).journey=step+1;if(a.id==='homebase'&&stock(p,'berry')===0)add(p,'berry',1);break;}
 case 'advVisit':student();check(['quests','shop','bank','treasury','fund','trade','mint','raid'].includes(a.id),'알 수 없는 장소예요.');if(!p.unlocked.includes(a.id))p.unlocked.push(str(a.id,25));break;
 case 'advGather':{student();const region=REGIONS[a.region];check(region&&region.goods.includes(a.goods),'이 장소에서 얻을 수 없는 자원이에요.');updateDay();const cost=a.goods==='dragon'?3:a.goods==='egg'?2:1;check(db(p).gathered+cost<=ad.gatherLimit,'오늘의 탐험 한도를 다 사용했어요.');db(p).gathered+=cost;add(p,a.goods,1);p.xp+=cost*2;if(journeyStep(p)===4&&a.region==='forest')db(p).journey=5;break;}
 case 'advCraft':{student();const recipe=GOODS[a.id]?.recipe;check(recipe,'제작할 수 없는 상품이에요.');for(const [id,n] of Object.entries(recipe))check(stock(p,id)>=n,'제작 재료가 부족해요.');let cost=0;for(const [id,n] of Object.entries(recipe)){cost+=takeCost(p,id,n);add(p,id,-n);}add(p,a.id,1);addCost(p,a.id,cost);p.xp+=3;break;}
 case 'advFeed':{student();const d=db(p).dragon;check(['berry','fish','feed'].includes(a.id),'드래곤 먹이가 아니에요.');takeCost(p,a.id,1);add(p,a.id,-1);d.full=Math.min(100,d.full+(a.id==='feed'?40:15));d.bond=Math.min(100,d.bond+5);d.xp+=a.id==='feed'?25:10;d.level=1+Math.floor(d.xp/50);if(journeyStep(p)===3)db(p).journey=4;break;}
 case 'advHatch':{student();takeCost(p,a.id==='dragon'?'dragon':'egg',1);add(p,a.id==='dragon'?'dragon':'egg',-1);if(db(p).dragon) add(p,'dragon',1);db(p).dragon=dragon('새 친구',a.id==='dragon'?'숲의 드래곤':'별빛 드래곤');break;}
 case 'advName':student();db(p).dragon.name=str(a.name,20);break;
 case 'advEquip':{student();check(['cape','collar','bed','lamp'].includes(a.id),'장식 상품이 아니에요.');takeCost(p,a.id,1);add(p,a.id,-1);db(p).equipped.push(a.id);break;}
 case 'advGoal':student();db(p).goal=int(a.goal,1,1000000);break;
 case 'advShopName':student();db(p).shopName=str(a.name,25);break;
 case 'advList':{student();check(GOODS[a.goods],'상품이 없어요.');check(ad.offers.filter(o=>o.qty>0&&o.seller===p.id).length<30,'판매 등록은 30개까지 할 수 있어요.');const qty=int(a.qty,1,100),price=int(a.price,1,10000);check(stock(p,a.goods)>=qty,'가방의 수량이 부족해요.');const basis=takeCost(p,a.goods,qty);add(p,a.goods,-qty);ad.offers=ad.offers.filter(o=>o.qty>0);ad.offers.push({id:uid(),seller:p.id,goods:a.goods,qty,price,basis,at:now()});if(journeyStep(p)===6)db(p).journey=7;break;}
 case 'advUnlist':{student();const item=get(a.id);check(item.seller===p.id,'내 상품만 취소할 수 있어요.');add(p,item.goods,item.qty);addCost(p,item.goods,item.basis||0);item.qty=0;break;}
 case 'advBuy':{student();const item=get(a.id);check(item.seller!==p.id,'내 상품은 구매 대신 판매 취소할 수 있어요.');const seller=s.players.find(x=>x.id===item.seller);check(seller,'상인을 찾을 수 없어요.');const qty=int(a.qty??1,1,item.qty),base=qty*item.price,tax=Math.floor(base*s.settings.vat/100);check(stock(p,item.goods)+qty<=100000,'가방이 가득 찼어요.');check(seller.gold+base<=1e9,'상인의 골드 한도에 도달했어요.');gold(p,-base-tax);gold(seller,base);add(p,item.goods,qty);addCost(p,item.goods,base+tax);const cost=Math.floor((item.basis||0)*qty/item.qty);item.basis=(item.basis||0)-cost;item.qty-=qty;db(seller).profit=(db(seller).profit||0)+base-cost;log(p,'학생 상점 · '+GOODS[item.goods].name,-base,'학생 상점');log(seller,'상점 판매 · '+GOODS[item.goods].name,base,'판매 수입');db(seller).shopSales+=base;db(p).shopCosts+=base+tax;levy(s,p,tax);ad.saleLog.unshift({goods:item.goods,qty,price:item.price,at:now()});ad.saleLog=ad.saleLog.slice(0,500);break;}
 case 'advImport':{teacher();const f=FOREIGN.find(x=>x.id===a.id);check(f,'무역품이 없어요.');const qty=int(a.qty,1,1000),base=f.foreign*s.settings.exchange*qty,tax=Math.floor(base*s.settings.tariff/100);check(s.enterprise>=base+tax,'왕립 상단의 운영 자금이 부족해요.');s.enterprise-=base+tax;s.treasury+=tax;ad.royalStock[f.id]+=qty;ad.royalCost[f.id]=Math.ceil((base+tax)/qty);ad.tradeLog.unshift({goods:f.id,kingdom:f.name,qty,base,tax,at:now()});ad.tradeLog=ad.tradeLog.slice(0,100);s.ledger.unshift({id:uid(),at:now(),label:'왕립 상단 무역 · '+f.name,amount:-base,pid:null,privateNote:''});break;}
 case 'advRoyalPrice':teacher();check(FOREIGN.some(f=>f.id===a.id),'무역품이 없어요.');ad.royalPrice[a.id]=int(a.price,1,10000);break;
 case 'advRoyalBuy':{student();check(FOREIGN.some(f=>f.id===a.id)&&ad.royalStock[a.id]>0,'품절된 상품이에요.');const base=ad.royalPrice[a.id],tax=Math.floor(base*s.settings.vat/100);check(stock(p,a.id)<100000,'가방이 가득 찼어요.');gold(p,-base-tax);ad.royalStock[a.id]--;add(p,a.id,1);addCost(p,a.id,base+tax);s.enterprise+=base;s.enterpriseProfit+=base-ad.royalCost[a.id];log(p,'왕립 상단 · '+GOODS[a.id].name,-base,'왕립 상단');levy(s,p,tax);break;}
 case 'advRewardBuy':{student();const it=s.items.find(i=>i.id===a.id&&i.stock>0);check(it,'품절된 상품이에요.');const base=Math.ceil(it.price*s.settings.priceIndex/100),tax=Math.floor(base*s.settings.vat/100);gold(p,-base-tax);it.stock--;s.enterprise+=base;s.enterpriseProfit+=base-it.cost;log(p,'현실 보상 · '+it.name,-base,'현실 보상');levy(s,p,tax);p.inventory.unshift({id:uid(),name:it.name,at:now(),used:false,status:'보유'});break;}
 case 'advRedeem':{student();const it=p.inventory.find(i=>i.id===a.id&&!i.used);check(it&&it.status!=='신청 중','사용할 수 없는 이용권이에요.');it.status='신청 중';it.requested=now();break;}
 case 'advRedeemReview':{teacher();const owner=s.players.find(x=>x.id===a.pid);const it=owner?.inventory.find(i=>i.id===a.id&&!i.used&&i.status==='신청 중');check(it,'대기 중인 이용권이 없어요.');it.used=a.ok===true;it.status=it.used?'사용 완료':'보유';break;}
 case 'advLimit':teacher();ad.gatherLimit=int(a.limit,1,100);break;
 case 'advAddReward':{teacher();s.items.push({id:uid(),name:str(a.name,40),price:int(a.price,1,10000),stock:int(a.stock,0,1000),cost:0,icon:'🎁',description:String(a.description||'').slice(0,120)});break;}
 case 'advEditReward':{teacher();const it=s.items.find(i=>i.id===a.id);check(it,'상품이 없어요.');it.price=int(a.price,1,10000);it.stock=int(a.stock,0,1000);it.description=String(a.description||'').slice(0,120);break;}
 case 'advFundRoyal':{teacher();const n=int(a.amount,1,100000);s.enterprise+=n;s.minted+=n;ad.tradeLog.unshift({goods:null,kingdom:'왕립 상단 운영자금',qty:0,base:n,tax:0,at:now()});break;}
 default:throw Error('지원하지 않는 모험 활동이에요.');
 }
 s.revision++;s.updated=now();return true;
}
