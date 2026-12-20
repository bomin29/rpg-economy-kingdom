// Game coordinates are percentages of the original 1672 × 941 map.
export const MAP_RATIO=1672/941;
export const START={x:43,y:69};
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function cameraFor(width,height,pos,zoom=1.85){
 const scale=Math.max(width/1672,height/941)*zoom;
 const worldWidth=1672*scale,worldHeight=941*scale;
 const offsetX=clamp(width/2-worldWidth*pos.x/100,width-worldWidth,0);
 const offsetY=clamp(height/2-worldHeight*pos.y/100,height-worldHeight,0);
 return {width,height,worldWidth,worldHeight,offsetX,offsetY};
}
export function screenToWorld(camera,x,y){
 return {x:clamp(100*(x-camera.offsetX)/camera.worldWidth,0,100),y:clamp(100*(y-camera.offsetY)/camera.worldHeight,0,100)};
}
export function minimapRect(c){
 return {x:-c.offsetX/c.worldWidth*100,y:-c.offsetY/c.worldHeight*100,w:c.width/c.worldWidth*100,h:c.height/c.worldHeight*100};
}
export function worldDistance(a,b){return Math.hypot((a.x-b.x)*MAP_RATIO,a.y-b.y)}
// Landmarks are connected by paths around the fountain, castle, bridge and houses.
const points={
 start:[43,69],south:[45,88],lower:[57,72],east:[68,70],eastN:[69,60],eastTop:[66,48],castle:[53,44],northWest:[42,46],west:[35,52],westLower:[35,62],guildRoad:[20,55],guild:[14,54],towerRoad:[31,43],tower:[27,31],forest:[30,35],bridge:[24,62],bridgeWest:[16,66],dockRoad:[12,77],dock:[14,82],bankRoad:[77,49],bank:[83,49],mine:[94,48],shop:[76,61],marketRoad:[82,73],market:[90,72],homeRoad:[68,80],homeSouth:[69,92],house:[77,92],fund:[33,51],lake:[25,63],valley:[65,49]
};
const edges=[
 ['start','south'],['start','lower'],['start','westLower'],['lower','east'],['westLower','west'],['westLower','bridge'],['west','northWest'],['west','guildRoad'],['guildRoad','guild'],['guildRoad','bridge'],['west','towerRoad'],['towerRoad','tower'],['towerRoad','forest'],['west','fund'],['northWest','castle'],['castle','eastTop'],['eastTop','valley'],['eastTop','eastN'],['eastTop','bankRoad'],['bankRoad','bank'],['bank','mine'],['bankRoad','shop'],['eastN','shop'],['eastN','east'],['east','marketRoad'],['shop','marketRoad'],['marketRoad','market'],['east','homeRoad'],['homeRoad','homeSouth'],['homeSouth','house'],['bridge','bridgeWest'],['bridge','lake'],['bridgeWest','dockRoad'],['dockRoad','dock']
];
export const ENTRANCES=Object.fromEntries(Object.entries({quests:'guild',mint:'tower',treasury:'castle',bank:'bank',market:'market',shop:'shop',homebase:'house',trade:'dock',fund:'fund',forest:'forest',mine:'mine',lake:'lake',valley:'valley'}).map(([id,k])=>[id,{x:points[k][0],y:points[k][1]}]));
const nodes=Object.fromEntries(Object.entries(points).map(([id,[x,y]])=>[id,{x,y}]));
const project=(p,a,b)=>{
 const dx=(b.x-a.x)*MAP_RATIO,dy=b.y-a.y;
 const t=clamp(((p.x-a.x)*MAP_RATIO*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
 return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
};
function nearestSegment(p){
 let best=null;
 for(const [a,b] of edges){
  const q=project(p,nodes[a],nodes[b]);const distance=worldDistance(p,q);
  if(!best||distance<best.distance)best={a,b,q,distance};
 }
 return best;
}
// A wider walking area around the road network permits free movement but blocks
// most building roofs, the fountain basin and the river.
export function canWalk(p){
 if(p.x<5||p.x>97||p.y<26||p.y>95)return false;
 if(p.x>44&&p.x<63&&p.y>49&&p.y<65)return false;
 return nearestSegment(p).distance<=5.7;
}
export function routeTo(from,to){
 const start=nearestSegment(from),end=nearestSegment(to);
 if(!start||!end)return [];
 const target=end.distance<=5.7&&canWalk(to)?to:end.q;
 const graph={...nodes,origin:start.q,dest:end.q};
 const links=[...edges,['origin',start.a],['origin',start.b],['dest',end.a],['dest',end.b]];
 if(start.a===end.a&&start.b===end.b)links.push(['origin','dest']);
 const adj=Object.fromEntries(Object.keys(graph).map(k=>[k,[]]));
 for(const [a,b] of links){const d=worldDistance(graph[a],graph[b]);adj[a].push([b,d]);adj[b].push([a,d]);}
 const dist={origin:0},prev={},seen=new Set();
 while(true){
  const u=Object.keys(graph).filter(k=>!seen.has(k)&&dist[k]!=null).sort((a,b)=>dist[a]-dist[b])[0];
  if(!u||u==='dest')break;
  seen.add(u);
  for(const [v,d] of adj[u])if(dist[v]==null||dist[u]+d<dist[v]){dist[v]=dist[u]+d;prev[v]=u;}
 }
 if(dist.dest==null)return [];
 const ids=['dest'];while(ids[0]!=='origin')ids.unshift(prev[ids[0]]);
 return [...ids.map(id=>graph[id]),target].filter((p,i,a)=>!i||worldDistance(p,a[i-1])>.03).filter((p,i)=>i||worldDistance(p,from)>.03);
}
export function moveToward(from,to,distance){
 const d=worldDistance(from,to);
 if(d<=distance)return {...to};
 return {x:from.x+(to.x-from.x)*distance/d,y:from.y+(to.y-from.y)*distance/d};
}
