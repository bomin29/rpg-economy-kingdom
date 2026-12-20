export const TILE=24;
export const WORLD_W=124,WORLD_H=100;
export const START_TILE={x:25,y:75};
// Distinct neighbourhoods are separated by open roads, forests and water.
export const PLACES=[
 {id:'quests',name:'모험가 길드',x:15,y:66,w:10,h:8,roof:'#84554b',sign:'scroll'},
 {id:'homebase',name:'나의 집',x:33,y:68,w:8,h:7,roof:'#526e59',sign:'home'},
 {id:'market',name:'왕국 시장',x:59,y:61,w:10,h:8,roof:'#8a6650',sign:'goods'},
 {id:'shop',name:'왕립 상단',x:79,y:61,w:11,h:8,roof:'#89714d',sign:'coin'},
 {id:'bank',name:'왕국 은행',x:66,y:42,w:11,h:8,roof:'#666d78',sign:'bank'},
 {id:'treasury',name:'왕궁',x:92,y:21,w:17,h:12,roof:'#776b59',sign:'crown',castle:true},
 {id:'fund',name:'사업 길드',x:98,y:46,w:10,h:8,roof:'#795d47',sign:'hammer'},
 {id:'mint',name:'마법 탑',x:57,y:22,w:9,h:10,roof:'#625d7c',sign:'star'},
 {id:'trade',name:'무역항',x:102,y:83,w:10,h:8,roof:'#5b6f73',sign:'ship'},
 {id:'forest',name:'정령의 숲',x:14,y:36,w:5,h:3,sign:'leaf',portal:true},
 {id:'mine',name:'수정 광산',x:110,y:12,w:6,h:4,sign:'gem',portal:true},
 {id:'lake',name:'달빛 호수',x:11,y:89,w:5,h:3,sign:'fish',portal:true},
 {id:'valley',name:'드래곤 계곡',x:114,y:62,w:6,h:4,sign:'dragon',portal:true},
 {id:'raid',name:'왕국 수호대',x:39,y:16,w:9,h:7,roof:'#71615a',sign:'shield'}
];
export const INTRO_PLACES=[
 {id:'intro-home',name:'마루의 집',x:7,y:22,w:9,h:7,roof:'#526e59',sign:'home',asset:'cottage'},
 {id:'intro-work',name:'목공방',x:20,y:19,w:10,h:8,roof:'#84554b',sign:'hammer',asset:'guild'},
 {id:'intro-market',name:'시장',x:35,y:22,w:10,h:8,roof:'#8a6650',sign:'goods',asset:'market'},
 {id:'intro-bank',name:'은행',x:35,y:7,w:10,h:8,roof:'#666d78',sign:'bank',asset:'bank'},
 {id:'intro-hall',name:'마을 회관',x:12,y:7,w:12,h:9,roof:'#776b59',sign:'crown',asset:'bank'}
];
const rand=(x,y,s=0)=>{let n=(Math.imul(x+31,374761393)^Math.imul(y+91,668265263)^Math.imul(s+1,1442695041))>>>0;n=Math.imul(n^(n>>>13),1274126177)>>>0;return ((n^(n>>>16))>>>0)/4294967296};
export const noise=rand;
const tileCenter=(x,y)=>({x:(x+.5)*TILE,y:(y+.5)*TILE});
const obj=(kind,x,y,extras={})=>({kind,x,y,...extras});
function newMap(w,h,kind,base='grass'){return {w,h,kind,ground:Array.from({length:h},()=>Array(w).fill(base)),solid:Array.from({length:h},()=>Array(w).fill(false)),objects:[],interact:[],spawn:tileCenter(3,3)}}
function setRect(map,x,y,w,h,type,solid=false){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(map.ground[j]&&i>=0&&i<map.w){map.ground[j][i]=type;if(solid)map.solid[j][i]=true}}
function clearRect(map,x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(map.solid[j]&&i>=0&&i<map.w)map.solid[j][i]=false}
function path(map,pts,r=2){for(let j=1;j<pts.length;j++){const [ax,ay]=pts[j-1],[bx,by]=pts[j];const d=Math.hypot(bx-ax,by-ay);for(let l=0;l<=d*2;l++){const p=l/Math.max(1,d*2),x=Math.round(ax+(bx-ax)*p),y=Math.round(ay+(by-ay)*p);for(let oy=-r;oy<=r;oy++)for(let ox=-r;ox<=r;ox++)if(ox*ox+oy*oy<=r*r+1&&map.ground[y+oy]&&x+ox>=0&&x+ox<map.w){map.ground[y+oy][x+ox]='stone';map.solid[y+oy][x+ox]=false}}}}
function border(map){for(let x=0;x<map.w;x++){map.solid[0][x]=true;map.solid[map.h-1][x]=true}for(let y=0;y<map.h;y++){map.solid[y][0]=true;map.solid[y][map.w-1]=true}}
function addNPC(map,id,name,x,y,outfit,extra={}){const p=tileCenter(x,y);const n={id,name,kind:'npc',x:p.x,y:p.y,outfit,...extra};map.objects.push(n);map.interact.push(n);return n}
function makeWorld(){
 const m=newMap(WORLD_W,WORLD_H,'world');m.spawn=tileCenter(START_TILE.x,START_TILE.y);
 // Broad calm stone roads link the neighbourhoods. River on south-east coast.
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){
  const edge=115+Math.sin(y*.11)*3;if(x>edge&&y>73){m.ground[y][x]='water';m.solid[y][x]=true}
  if(x<10&&y>81){m.ground[y][x]='water';m.solid[y][x]=true}
 }
 const main=[[12,91],[16,81],[26,77],[38,77],[48,74],[62,72],[77,73],[89,73],[106,72],[115,66]];
 path(m,main,2);path(m,[[18,76],[18,58],[16,47],[16,40]],2);
 path(m,[[64,71],[65,52],[70,51],[81,48],[96,40],[99,34]],2);
 path(m,[[68,51],[64,38],[62,34],[49,31],[44,26],[43,23]],2);
 path(m,[[99,34],[108,25],[112,18]],2);
 path(m,[[89,72],[102,76],[107,91]],2);
 path(m,[[91,50],[103,55],[116,66]],2);
 path(m,[[39,76],[40,85],[30,89],[22,87]],1);
 for(const p of PLACES){
  const doorX=Math.floor(p.x+p.w*(['market','shop','trade','intro-market'].includes(p.id)?.76:.5)),doorY=p.y+p.h;
  path(m,[[doorX,doorY],[doorX,doorY+3]],1);
  setRect(m,p.x,p.y+1,p.w,p.h-1,'grass',true);
  const asset=({quests:'guild',homebase:'cottage',market:'market',shop:'market',bank:'bank',fund:'guild',trade:'market',raid:'guild',mint:'tower'})[p.id];
  const o={...p,asset,kind:p.portal?'portal':'building',x:p.x*TILE,y:p.y*TILE,w:p.w*TILE,h:p.h*TILE,foot:(p.y+p.h)*TILE};
  m.objects.push(o);
  const center=tileCenter(doorX,doorY);m.interact.push({id:p.id,name:p.name,kind:'door',x:center.x,y:center.y,building:o});
 }
 addNPC(m,'guide','안내원 리아',26,75,'#784d81',{primary:true});
 addNPC(m,'wanderer','마을 주민',30,81,'#8e7146');
 addNPC(m,'trader-road','떠돌이 상인',52,74,'#476f73');
 addNPC(m,'guard-road','왕국 수호병',73,51,'#6d7686');
 m.objects.push(obj('well',42*TILE,79*TILE));m.solid[79][42]=true;m.solid[79][43]=true;
 // Texture and scenery use deterministic placement; paths remain open.
 for(let y=2;y<m.h-2;y+=2)for(let x=2;x<m.w-2;x+=2){
  if(m.ground[y][x]!=='grass'||m.solid[y][x])continue;
  const near=m.objects.some(o=>o.kind==='building'||o.kind==='portal'?x*TILE>o.x-36&&x*TILE<o.x+o.w+36&&y*TILE>o.y-48&&y*TILE<o.y+o.h+24:Math.hypot((o.x-x*TILE)/TILE,(o.y-y*TILE)/TILE)<1.5);
  if(near)continue;
  const n=rand(x,y,2);
  const forest=x<31&&y<35||x>108&&y>30&&y<59||x<9&&y<72||y<12;
  if(n<(forest?.37:.08)&&m.ground[y][x+1]==='grass'&&!m.solid[y][x+1]){m.objects.push(obj('tree',(x+.5)*TILE,(y+.9)*TILE,{variant:rand(x,y,5)}));m.solid[y][x]=true}
  else if(n>.65)m.objects.push(obj(n>.85?'flowers':'shrub',(x+.5)*TILE,(y+.8)*TILE,{variant:rand(x,y,8)}));
 }
 // Small planted borders break up large grassy areas, and soften the building edges.
 for(const p of PLACES.filter(p=>!p.portal)){for(const off of [1.9,3,p.w-3,p.w-1.9]){const xx=p.x+off,yy=p.y+p.h+.7;if(m.ground[Math.floor(yy)]?.[Math.floor(xx)]==='grass')m.objects.push(obj('flowers',xx*TILE,yy*TILE,{variant:rand(Math.floor(xx),Math.floor(yy),11)}));}}
 // Decorations by shop entrances, never block the doorway.
 for(const p of PLACES.filter(p=>!p.portal)){m.objects.push(obj('barrel',(p.x+.8)*TILE,(p.y+p.h+.5)*TILE));if(p.w>9)m.objects.push(obj('crate',(p.x+p.w-.8)*TILE,(p.y+p.h+.5)*TILE))}
 border(m);return m;
}
function makeIntroTown(){
 const m=newMap(52,37,'world');m.spawn=tileCenter(15,30);
 path(m,[[6,31],[16,31],[26,29],[40,31],[47,29]],2);
 path(m,[[26,29],[27,15],[31,15],[40,17],[40,31]],2);
 path(m,[[17,16],[17,19],[27,19]],1);
 for(const p of INTRO_PLACES){
  const doorX=Math.floor(p.x+p.w*(['market','shop','trade','intro-market'].includes(p.id)?.76:.5)),doorY=p.y+p.h;path(m,[[doorX,doorY],[doorX,doorY+3]],1);
  setRect(m,p.x,p.y+1,p.w,p.h-1,'grass',true);
  const b={...p,kind:'building',x:p.x*TILE,y:p.y*TILE,w:p.w*TILE,h:p.h*TILE,foot:(p.y+p.h)*TILE};m.objects.push(b);
  const xy=tileCenter(doorX,doorY);m.interact.push({kind:'door',id:p.id,name:p.name,...xy,building:b});
  m.objects.push(obj('barrel',(p.x+.8)*TILE,(p.y+p.h+.3)*TILE),obj('flowers',(p.x+p.w-1)*TILE,(p.y+p.h+.6)*TILE,{variant:.43}));
 }
 addNPC(m,'maru','목수 마루',16,30,'#806044',{primary:true,companion:true});
 addNPC(m,'baker','빵집 주민',32,31,'#955d51');
 addNPC(m,'guard','마을 순찰대',29,17,'#68727c');
 m.objects.push(obj('well',21*TILE,32*TILE),obj('stall',34*TILE,21*TILE,{variant:0}),obj('stall',46*TILE,25*TILE,{variant:1}),obj('fence',6*TILE,24*TILE,{w:5*TILE}));
 for(let y=2;y<m.h-2;y+=2)for(let x=2;x<m.w-2;x+=2){
  if(m.ground[y][x]!=='grass'||m.solid[y][x])continue;
  if(m.objects.some(o=>o.kind==='building'?x*TILE>o.x-18&&x*TILE<o.x+o.w+16&&y*TILE>o.y-32&&y*TILE<o.y+o.h+8:Math.hypot(o.x-x*TILE,o.y-y*TILE)<40))continue;
  const n=rand(x,y,24);if(n<.14||((x<5||x>48||y<5)&&n<.53)){m.objects.push(obj('tree',(x+.5)*TILE,(y+.9)*TILE,{variant:rand(x,y,11)}));m.solid[y][x]=true}
  else if(n>.54)m.objects.push(obj(n>.77?'flowers':'shrub',(x+.5)*TILE,(y+.8)*TILE,{variant:rand(x,y,8)}));
 }
 border(m);return m;
}
const roomThemes={
 'intro-home':{floor:'wood',wall:'#75745e',rug:'#765c49',npcs:[['intro-family','목수 마루','#806044'],['intro-neighbor','이웃 주민','#81616d']],furniture:['bed','desk','chest','lamp','plant']},
 'intro-work':{floor:'wood',wall:'#79604a',rug:'#82714d',npcs:[['intro-carpenter','목공방 장인 벤','#735c45'],['intro-helper','수습 장인','#6a7862']],furniture:['workbench','desk','crate','lamp','barrel']},
 'intro-market':{floor:'stone',wall:'#8b7053',rug:'#8a6553',npcs:[['intro-merchant','시장 상인 소피','#8a6c47'],['intro-trader','무역 상인','#6b7982']],furniture:['goods','goods','barrel','lamp','shelf']},
 'intro-bank':{floor:'stone',wall:'#777c76',rug:'#62788b',npcs:[['intro-banker','금고지기 에린','#667d86'],['intro-accountant','은행 직원','#766e51']],furniture:['vault','desk','books','lamp','shelf']},
 'intro-hall':{floor:'stone',wall:'#76675a',rug:'#82534e',npcs:[['intro-mayor','마을 재무관 로라','#785c77'],['intro-auditor','마을 감사관','#876e48']],furniture:['throne','desk','books','lamp','bench']},

 quests:{floor:'wood',wall:'#72594b',rug:'#79594e',npcs:[['guildmaster','길드장 로웬','#785743'],['questkeeper','의뢰 담당자','#586e56']],furniture:['books','desk','shelf','lamp','bench']},
 homebase:{floor:'wood',wall:'#6c7159',rug:'#667a59',npcs:[['caretaker','드래곤 조련사','#53785c'],['homekeeper','집 관리인','#98734e']],furniture:['bed','chest','shelf','lamp','plant']},
 market:{floor:'wood',wall:'#8b7053',rug:'#8c7154',npcs:[['merchant','시장 상인 마르코','#8e6b46'],['artisan','제작 장인','#6f7769']],furniture:['goods','desk','barrel','crate','shelf']},
 shop:{floor:'stone',wall:'#797058',rug:'#846843',npcs:[['royalmerchant','왕립 상인 엘라','#847049'],['wholesaler','수입품 담당자','#7b627f']],furniture:['goods','desk','shelf','chest','lamp']},
 bank:{floor:'stone',wall:'#777c76',rug:'#62788b',npcs:[['banker','금고지기','#60717f'],['accountant','장부 관리인','#766e51']],furniture:['vault','desk','books','lamp','shelf']},
 treasury:{floor:'stone',wall:'#77716a',rug:'#82534e',npcs:[['auditor','왕실 감사관','#75678b'],['minister','왕국 재무관','#876e48']],furniture:['throne','desk','books','lamp','shelf']},
 trade:{floor:'wood',wall:'#5f6f70',rug:'#627d7c',npcs:[['captain','항구 선장','#597789'],['importer','왕립 무역관','#8a6b4c']],furniture:['crate','desk','barrel','goods','shelf']},
 fund:{floor:'wood',wall:'#7a6861',rug:'#7b7855',npcs:[['builder','왕국 건축가','#84714d'],['investor','사업 담당자','#726181']],furniture:['desk','books','crate','lamp','shelf']},
 mint:{floor:'stone',wall:'#70647e',rug:'#756282',npcs:[['wizard','왕실 마법사','#76618c'],['mintkeeper','주조 담당자','#8a7554']],furniture:['crystal','desk','books','lamp','chest']},
 raid:{floor:'stone',wall:'#77716a',rug:'#805850',npcs:[['commander','수호대장','#79625c'],['scout','정찰대원','#53665a']],furniture:['throne','desk','crate','lamp','bench']}
};
function makeRoom(id){
 const th=roomThemes[id]||roomThemes.quests;
 const m=newMap(30,21,'room',th.floor);m.theme=th;m.spawn=tileCenter(15,18);
 setRect(m,0,0,30,4,'wall',true);setRect(m,0,4,2,17,'wall',true);setRect(m,28,4,2,17,'wall',true);
 setRect(m,2,20,26,1,'wall',true);
 if(id.includes('work'))setRect(m,10,9,7,5,'rug');
 else if(id.includes('home'))setRect(m,10,8,9,7,'rug');
 else if(id.includes('market')||id==='shop')setRect(m,12,9,6,8,'rug');
 else setRect(m,11,7,8,11,'rug');
 m.objects.push(obj('furniture',4*TILE,6*TILE,{furniture:th.furniture[0],w:4*TILE}));
 m.objects.push(obj('furniture',19*TILE,7*TILE,{furniture:th.furniture[1],w:7*TILE}));
 m.objects.push(obj('furniture',3*TILE,13*TILE,{furniture:th.furniture[2],w:4*TILE}));
 m.objects.push(obj('furniture',25*TILE,4.7*TILE,{furniture:th.furniture[3],w:2*TILE}));
 m.objects.push(obj('furniture',22*TILE,13*TILE,{furniture:th.furniture[4],w:4*TILE}));
 for(const [x,y,w] of [[4,5,4],[19,6,7],[3,12,4],[22,12,4]])setRect(m,x,y,w,1,th.floor,true);
 addNPC(m,th.npcs[0][0],th.npcs[0][1],12,8,th.npcs[0][2],{primary:true});
 addNPC(m,th.npcs[1][0],th.npcs[1][1],21,10,th.npcs[1][2]);
 if(id==='homebase'||id==='intro-home')m.objects.push(obj('pet',8*TILE,9*TILE,{variant:.3}),obj('furniture',4*TILE,18*TILE,{furniture:'plant',w:2*TILE}));
 if(id==='intro-work'){const pos=tileCenter(6,7);m.interact.push({kind:'task',id:'workbench',name:'목재 작업대',...pos});m.objects.push(obj('furniture',4*TILE,8*TILE,{furniture:'crate',w:3*TILE}),obj('furniture',22*TILE,18*TILE,{furniture:'barrel',w:4*TILE}));}
 if(id.includes('market')||id==='shop'){m.objects.push(obj('furniture',4*TILE,17*TILE,{furniture:'crate',w:3*TILE}),obj('furniture',21*TILE,17*TILE,{furniture:'goods',w:5*TILE}));}
 if(id.includes('bank')||id.includes('hall')||id==='treasury'){m.objects.push(obj('furniture',4*TILE,17*TILE,{furniture:'plant',w:2*TILE}),obj('furniture',24*TILE,17*TILE,{furniture:'chest',w:2*TILE}));}
 const exit=tileCenter(15,19);m.interact.push({kind:'exit',id:'exit',name:'왕국으로',x:exit.x,y:exit.y});m.objects.push(obj('exit',exit.x,exit.y));
 border(m);return m;
}
const regionGoods={forest:['berry','herb','wood'],mine:['ore','crystal'],lake:['fish'],valley:['egg','dragon']};
function makeRegion(id){
 const m=newMap(57,43,'region',id==='mine'?'cave':'grass');m.region=id;m.spawn=tileCenter(27,38);
 if(id==='lake'){for(let y=4;y<33;y++)for(let x=12;x<46;x++)if(((x-29)/17)**2+((y-18)/14)**2<1){m.ground[y][x]='water';m.solid[y][x]=true}}
 path(m,[[28,39],[28,33],[37,31],[43,22],[43,12]],1);path(m,[[28,33],[18,30],[12,21],[15,10],[26,7]],1);
 const types=regionGoods[id];let i=0;
 const positions=id==='lake'?[[25,34],[16,32],[45,20],[40,32],[12,24],[30,5]]:[[17,29],[37,27],[22,13],[40,15],[12,19],[33,9],[42,32],[24,22]];
 for(const [x,y] of positions){const goods=types[i++%types.length],p=tileCenter(x,y);const item={kind:'resource',id:'resource-'+i,goods,x:p.x,y:p.y,name:goods};m.objects.push(item);m.interact.push(item);m.solid[y][x]=false;if(m.ground[y][x]==='water')m.ground[y][x]='stone'}
 for(let y=2;y<40;y+=2)for(let x=2;x<55;x+=2){if(['grass','cave'].includes(m.ground[y][x])&&!m.objects.some(o=>Math.hypot(o.x-x*TILE,o.y-y*TILE)<45)&&rand(x,y,13)<.24){m.objects.push(obj(id==='mine'?'rock':'tree',(x+.5)*TILE,(y+.9)*TILE,{variant:rand(x,y,2)}));m.solid[y][x]=true}}
 addNPC(m,'ranger',id==='mine'?'광부 토르':id==='lake'?'낚시꾼 도리':id==='valley'?'드래곤 탐험가':'숲지기',25,36,'#647e58',{primary:true});
 const e=tileCenter(27,40);m.interact.push({kind:'exit',id:'exit',name:'왕국으로',x:e.x,y:e.y});m.objects.push(obj('exit',e.x,e.y));
 border(m);return m;
}
export const buildMap=id=>id==='intro-town'?makeIntroTown():id==='world'?makeWorld():Object.hasOwn(regionGoods,id)?makeRegion(id):makeRoom(id);
export function walkable(m,x,y){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);return ty>=0&&tx>=0&&ty<m.h&&tx<m.w&&!m.solid[ty][tx]}
export function findPath(m,from,to){
 const sx=Math.floor(from.x/TILE),sy=Math.floor(from.y/TILE),tx=Math.floor(to.x/TILE),ty=Math.floor(to.y/TILE);
 if(!walkable(m,from.x,from.y)||!walkable(m,to.x,to.y))return [];
 const key=(x,y)=>y*m.w+x,orig=key(sx,sy),dest=key(tx,ty),queue=[orig],parent=new Int32Array(m.w*m.h).fill(-2);parent[orig]=-1;
 for(let i=0;i<queue.length;i++){const k=queue[i];if(k===dest)break;const x=k%m.w,y=Math.floor(k/m.w);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=m.w||ny>=m.h||m.solid[ny][nx])continue;const nk=key(nx,ny);if(parent[nk]===-2){parent[nk]=k;queue.push(nk)}}}
 if(parent[dest]===-2)return [];
 const route=[];for(let k=dest;k!==orig;k=parent[k]){route.push(tileCenter(k%m.w,Math.floor(k/m.w)))}
 route.reverse();route.push(to);return route;
}
export function closestWalkable(m,x,y){if(walkable(m,x,y))return {x,y};const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);for(let r=1;r<6;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.abs(dx)!==r&&Math.abs(dy)!==r)continue;const p=tileCenter(tx+dx,ty+dy);if(walkable(m,p.x,p.y))return p}return null;}
