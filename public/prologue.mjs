// A separate, fictional resident's economy. It never changes a student's real kingdom ledger.
export const PROLOGUE=[
 {id:'hello',time:'아침',title:'마루의 하루',hint:'마루와 인사하고 함께 목공방으로 가요.',target:'maru',npc:'maru'},
 {id:'work',time:'아침',title:'목공방에서 일하기',hint:'목공방에서 목수와 함께 작업하고 임금을 받아요.',target:'intro-work',npc:'intro-carpenter'},
 {id:'market',time:'점심',title:'시장에서 장 보기',hint:'시장 상인과 만나 필요한 물건을 골라요.',target:'intro-market',npc:'intro-merchant'},
 {id:'bank',time:'오후',title:'내일을 위한 저축',hint:'금고지기에게 남은 골드 중 일부를 맡겨요.',target:'intro-bank',npc:'intro-banker'},
 {id:'square',time:'저녁',title:'모두의 마을',hint:'마을 회관에서 세금이 어디에 쓰이는지 살펴봐요.',target:'intro-hall',npc:'intro-mayor'},
 {id:'home',time:'밤',title:'오늘 하루 돌아보기',hint:'마루의 집에 돌아가 오늘의 골드 흐름을 정리해요.',target:'intro-home',npc:'intro-family'}
];
export const PROLOGUE_END=PROLOGUE.length;
export const newPrologue=()=>({step:0,wallet:30,savings:0,earned:0,spent:0,tax:0,goods:null,prepared:false});
export const prologueState=p=>p?.adventure?.prologue||newPrologue();
export const prologueActive=p=>prologueState(p).step<PROLOGUE_END;
export const prologueGoal=p=>PROLOGUE[prologueState(p).step];
const fail=m=>{throw Error(m)};
export function advancePrologue(state,id,choice){
 const p={...state},cur=PROLOGUE[p.step];if(!cur||cur.id!==id)fail('지금 할 일부터 진행해 주세요.');
 if(id==='hello'&&choice!=='start')fail('마루와 인사해 주세요.');
 if(id==='work'){if(choice==='prepare'&&!p.prepared){p.prepared=true;return p;}if(choice!=='work'||!p.prepared)fail('작업대에서 목재를 먼저 다듬어 주세요.');p.earned=100;p.tax+=10;p.wallet+=90;}
 if(id==='market'){const cost={food:20,decor:40}[choice];if(!cost)fail('장을 볼 물건을 골라 주세요.');p.spent=cost;p.tax+=cost/10;p.wallet-=cost+cost/10;p.goods=choice;}
 if(id==='bank'){const saving={save20:20,save40:40,keep:0}[choice];if(saving===undefined||saving>p.wallet)fail('맡길 골드를 확인해 주세요.');p.wallet-=saving;p.savings=saving;}
 if(id==='square'&&!['well','bridge'].includes(choice))fail('공동시설을 살펴봐 주세요.');
 if(id==='home'&&choice!=='finish')fail('하루를 마무리해 주세요.');
 p.step++;return p;
}
export function prologueDialogue(p){
 const a=prologueState(p),j=PROLOGUE[a.step];if(!j)return null;
 switch(j.id){
 case 'hello':return {name:'목수 마루',color:'#806044',lines:['어서 와! 나는 이 왕국에서 오래 살아온 목수 마루야. 내 작은 드래곤과 함께 살고 있단다.','처음부터 복잡한 일을 할 필요는 없어. 오늘 하루 나와 함께 살면서 골드가 어떻게 움직이는지 알아보자. 지금 내 지갑에는 30골드가 있어.'],choices:[['마루와 하루 보내기','start']]};
 case 'work':return a.prepared?{name:'목공방 장인 벤',color:'#735c45',lines:['벤치를 완성했구나! 오늘 임금은 100G야. 그중 10G는 공동체를 위한 소득세, 지갑에 들어가는 실수령액은 90G란다.'],choices:[['임금 받기 (+90G)','work']]}:{name:'목공방 장인 벤',color:'#735c45',lines:['마루, 잘 왔구나! 마을 벤치를 주문받았어. 작업대로 가서 목재를 다듬고 벤치를 만들어 보렴.'],choices:[['작업대로 이동','go-workbench']]};
 case 'market':return {name:'시장 상인 소피',color:'#8a6c47',lines:['어서 오세요! 신선한 드래곤 먹이와 바람 왕국에서 들여온 비단 장식이 있어요.','먹이는 20G, 먹이와 장식은 40G예요. 각각 부가가치세가 2G, 4G 붙어요. 필요한 것과 남겨 둘 돈을 생각해서 골라 봐요.'],choices:[['먹이 22G','food'],['먹이와 장식 44G','decor']]};
 case 'bank':return {name:'금고지기 에린',color:'#667d86',lines:['어서 오세요. 마루는 집을 고치기 위해 조금씩 저축하고 있죠. 은행은 모인 돈을 필요한 상인에게 빌려주기도 해요.',`지금 마루의 지갑은 ${a.wallet}G예요. 나중에 필요한 돈을 예금할 수도, 오늘은 지갑에 남겨 둘 수도 있어요.`],choices:[['20G 저축','save20'],['40G 저축','save40'],['오늘은 남겨 두기','keep']]};
 case 'square':return {name:'마을 재무관 로라',color:'#785c77',lines:[`마루가 오늘 낸 세금은 모두 ${a.tax}G예요. 여러 주민의 세금이 모여 마을 우물, 다리, 드래곤 보호구역을 만들어요.`,'우리 재무관과 감사관은 돈이 잘 쓰였는지 확인해요. 새로운 시설은 주민들이 함께 의견을 나누고 결정한답니다. 어떤 시설이 더 필요한지 함께 살펴볼까요?'],choices:[['모두의 우물','well'],['안전한 나무다리','bridge']]};
 case 'home':return {name:'목수 마루',color:'#806044',lines:[`오늘 우리는 100G를 벌었고 세금 ${a.tax}G, 물건값 ${a.spent}G를 썼어. ${a.savings}G를 저축하고 지갑에는 ${a.wallet}G가 남았지.`,'내가 받은 임금은 물건을 만든 대가였고, 내가 낸 물건값은 상인의 수입이 되었어. 세금은 우리가 함께 쓰는 시설로 돌아왔단다.','이제 네 이야기를 시작할 차례야! 먼저 메인 퀘스트로 네 집과 경제생활을 익히고, 일일 퀘스트로 꾸준히 일한 다음, 공동 퀘스트에서 친구들과 왕국을 발전시키게 될 거야.'],choices:[['나의 모험 시작하기','finish']]};
 }
}
