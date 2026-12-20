// An original eye-level room for every building. Scene-space percentages keep hotspots
// aligned with the actual image even when the viewport is resized or letterboxed.
const spot=(id,label,x,y,icon='◆')=>({id,label,x,y,icon});
export const ROOMS={
 'intro-home':{title:'마루의 집',art:'cottage',spots:[spot('intro-review','하루의 장부',22,78,'📖')]},
 'intro-work':{title:'목공방',art:'workshop',spots:[spot('intro-workbench','작업대',59,76,'⚒'),spot('intro-wage','임금 봉투',52,63,'✉')]},
 'intro-market':{title:'시장',art:'grocer',spots:[spot('intro-food','드래곤 먹이',15,50,'🍓'),spot('intro-decor','먹이와 장식',87,37,'🎀')]},
 'intro-bank':{title:'은행',art:'bank',spots:[spot('intro-saving','예금 창구',56,74,'🪙')]},
 'intro-hall':{title:'마을 회관',art:'council',spots:[spot('intro-well','공동 우물',14,35,'◈'),spot('intro-bridge','나무다리',87,39,'◈')]},
 homebase:{title:'나의 집',art:'cottage',spots:[spot('feed','드래곤 돌보기',60,64,'🐉'),spot('journal','나의 장부',22,78,'📖'),spot('decor','집 꾸미기',82,55,'✦')]},
 quests:{title:'모험가 길드',art:'guild',spots:[spot('join-guild','모험가 등록',54,62,'✎'),spot('guild','일일 의뢰 게시판',14,31,'📜')]},
 market:{title:'왕국 시장',art:'market',spots:[spot('list','상품 판매 등록',51,67,'🪙'),spot('craft','제작 공방',13,55,'⚒'),spot('market','상품 구매',88,53,'▣')]},
 shop:{title:'왕립 상단',art:'emporium',spots:[spot('rewards','교실 이용권',73,53,'🎟'),spot('imports','수입 상품',20,49,'▣')]},
 bank:{title:'왕국 은행',art:'bank',spots:[spot('banking','예금 · 인출',56,73,'🪙'),spot('journal','내 계좌 장부',80,62,'📖')]},
 treasury:{title:'왕궁',art:'council',spots:[spot('tax-ledger','세금 장부',51,65,'📖'),spot('treasury','공동 사업 · 투표',86,39,'◈')]},
 trade:{title:'무역항',art:'port',spots:[spot('trade','무역 장부',51,66,'📖'),spot('imports','수입 상품',81,60,'▣')]},
 fund:{title:'사업 길드',art:'projects',spots:[spot('fund','왕국 발전 사업',51,66,'◈')]},
 mint:{title:'마법 탑',art:'mint',spots:[spot('mint','왕국 경제 현황',51,66,'🪙')]},
 raid:{title:'왕국 수호대',art:'guard',spots:[spot('raid','공동 위기 의뢰',51,66,'📜')]}
};
export function roomSpots(scene,{intro=false,step=0,prepared=false,teacher=false}={}){
 const room=ROOMS[scene];if(!room)return [];
 if(teacher)return scene==='homebase'?[]:[spot('teacher:'+scene,'운영 장부',51,67,'📖')];
 if(scene.startsWith('intro-')&&!intro)return [];
 if(scene==='intro-work')return room.spots.filter(x=>x.id===(prepared?'intro-wage':'intro-workbench'));
 if(scene.startsWith('intro-'))return intro?room.spots:[];
 if(scene==='quests')return room.spots.filter(x=>x.id==='join-guild'?step===1:step>=10);
 if(scene==='homebase')return step<=2?room.spots.filter(x=>x.id==='feed'):room.spots;
 if(scene==='market'&&step<=6)return room.spots.filter(x=>x.id==='list');
 if(scene==='shop'&&step===7)return room.spots.filter(x=>x.id==='rewards');
 if(scene==='bank'&&step===8)return room.spots.filter(x=>x.id==='banking');
 if(scene==='treasury')return room.spots.filter(x=>x.id==='tax-ledger'||step>=11);
 return room.spots;
}
export const ROOM_LESSONS={
 'join-guild':'quests',feed:'homebase',list:'market',rewards:'shop',banking:'bank','tax-ledger':'treasury',guild:'daily',treasury:'cooperative'
};
export function roomGoalId(scene,step,prepared){
 if(scene==='intro-work')return prepared?'intro-wage':'intro-workbench';
 if(scene==='intro-market')return null;
 if(scene==='intro-bank')return 'intro-saving';
 if(scene==='intro-hall')return null;
 if(scene==='intro-home')return 'intro-review';
 return ({1:'join-guild',2:'feed',3:'feed',5:'list',6:'list',7:'rewards',8:'banking',9:'tax-ledger',10:'guild',11:'treasury'})[step];
}
