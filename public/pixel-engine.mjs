import {TILE,buildMap,walkable,findPath,closestWalkable} from './pixel-maps.mjs';
import {drawGround,drawObject,drawPerson,drawPet,drawMarker} from './pixel-art.mjs';
const dirs={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function createPixelGame(canvas,hooks){
 const g=canvas.getContext('2d',{alpha:false});let root=hooks.initialScene||'world',scene=root,map=buildMap(scene),pos={...map.spawn},savedWorld={...pos},route=[],target=null,keys=new Set(),touch=null,face='down',moving=false,frame=null,last=0,cam={x:0,y:0},dead=false,near=null;
 const cache=new Map([[root,map]]);let ww=0,hh=0,lastPrompt='',companion={x:pos.x+TILE,y:pos.y,face:'down',moving:false},trail=[];
 const paused=()=>hooks.isPaused?.();
 function stop(){keys.clear();touch=null;route=[];target=null;moving=false}
 function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const scale=map.kind==='room'?Math.max(1,Math.min(2,r.width/(map.w*TILE),r.height/(map.h*TILE))):r.width<620?1.65:Math.min(2,Math.max(1.65,r.width/730));const w=Math.ceil(r.width/scale),h=Math.ceil(r.height/scale);if(ww!==w||hh!==h){canvas.width=ww=w;canvas.height=hh=h;g.imageSmoothingEnabled=false}}
 function viewCamera(){const mw=map.w*TILE,mh=map.h*TILE;cam.x=Math.round(mw<=ww?(mw-ww)/2:clamp(pos.x-ww/2,0,mw-ww));cam.y=Math.round(mh<=hh?(mh-hh)/2:clamp(pos.y-hh/2,0,mh-hh))}
 function setScene(id){
  stop();if(scene===root)savedWorld={...pos};
  scene=id;if(!cache.has(id))cache.set(id,buildMap(id));map=cache.get(id);
  pos=id===root?{...savedWorld}:{...map.spawn};companion={x:pos.x+TILE,y:pos.y,face:'down',moving:false};trail=[];face='down';lastPrompt='';viewCamera();hooks.onScene?.(id);
 }
 function leave(){if(scene===root)return;setScene(root);hooks.onExit?.()}
 function setRoot(id){root=id;if(!cache.has(id))cache.set(id,buildMap(id));savedWorld={...cache.get(id).spawn};scene='';setScene(id)}
 function closest(){let nearest=null,d=Infinity;for(const o of map.interact){if(o.companion&&hooks.companion?.())continue;const gap=dist(pos,o);if(gap<d){d=gap;nearest=o}}return d<=TILE*1.65?nearest:null}
 function approach(o){
  if(!o||paused())return;
  // Stop a comfortable distance from a person so neither sprite hides the other.
  let p;if(o.kind==='npc'){const choices=[[1.2,0],[-1.2,0],[0,1.55],[0,-1.55]].map(([dx,dy])=>({x:o.x+dx*TILE,y:o.y+dy*TILE})).filter(q=>walkable(map,q.x,q.y)&&!map.interact.some(n=>n.kind==='npc'&&dist(n,q)<18));choices.sort((a,b)=>dist(pos,a)+Math.abs(a.y-o.y)*.8-dist(pos,b)-Math.abs(b.y-o.y)*.8);p=choices.find(q=>findPath(map,pos,q).length)}else p=closestWalkable(map,o.x,o.y);
  if(!p)return;stop();route=findPath(map,pos,p);if(!route.length)return;target=o;if(dist(pos,p)<8){route=[];trigger(o)}
 }
 function clickGround(e){if(paused()||dead)return;const r=canvas.getBoundingClientRect(),x=cam.x+(e.clientX-r.left)*ww/r.width,y=cam.y+(e.clientY-r.top)*hh/r.height;
  let hit=null,best=Infinity;
  for(const o of map.interact){
   if(o.companion&&hooks.companion?.())continue;let d=dist({x,y},o);
   if(o.kind==='door'&&o.building){const b=o.building;if(x>=b.x&&x<=b.x+b.w&&y>=b.y-10&&y<=b.y+b.h+10)d=Math.min(d,18)}
   if(o.kind==='task'&&x>=o.x-45&&x<=o.x+45&&y>=o.y-65&&y<=o.y+12)d=0;
   if(o.kind==='npc'&&x>=o.x-14&&x<=o.x+14&&y>=o.y-46&&y<=o.y+4)d=0;
   if(d<Math.min(29,best)){best=d;hit=o}
  }
  if(hit){approach(hit);return}
  if(!walkable(map,x,y))return;stop();route=findPath(map,pos,{x,y});
 }
 function trigger(o){stop();if(!o||paused())return;if(o.kind==='npc'){const dx=o.x-pos.x,dy=o.y-pos.y;face=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')}if(o.kind==='exit'){setScene(root);hooks.onExit?.();return}hooks.onInteract(o,scene,api)}
 function interact(){if(paused())return;const o=closest();if(o)trigger(o)}
 function keyDown(e){if(dead||paused()||e.ctrlKey||e.metaKey||e.altKey||e.target?.matches?.('input,textarea,select,[contenteditable]'))return;const key=e.key.toLowerCase();if(dirs[key]){e.preventDefault();route=[];target=null;keys.add(key)}else if(key==='e'&&!e.repeat){e.preventDefault();interact()}}
 function keyUp(e){keys.delete(e.key.toLowerCase())}
 function move(dx,dy){if(dx||dy){face=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')}const old={...pos};if(walkable(map,pos.x+dx,pos.y))pos.x+=dx;if(walkable(map,pos.x,pos.y+dy))pos.y+=dy;return dist(old,pos)>.05}
 function loop(t){
  if(dead)return;if(hooks.isFirstPerson?.(scene)){frame=requestAnimationFrame(loop);last=t;return}const dt=last?Math.min(.10,(t-last)/1000):.016;last=t;resize();
  if(!paused()){
   const speed=scene.startsWith('intro-')?175:155;let dx=0,dy=0;moving=false;
   for(const k of keys){dx+=dirs[k][0];dy+=dirs[k][1]}if(touch&&dirs[touch]){dx+=dirs[touch][0];dy+=dirs[touch][1]}
   if(dx||dy){const mag=Math.hypot(dx,dy);moving=move(dx/mag*speed*dt,dy/mag*speed*dt)}
   else if(route.length){
    let left=speed*dt;while(left>1e-6&&route.length){const next=route[0],d=dist(pos,next);if(d<1e-6){pos={x:next.x,y:next.y};route.shift();continue}const v=Math.min(left,d),dx=(next.x-pos.x)/d*v,dy=(next.y-pos.y)/d*v;const q=v===d?next:{x:pos.x+dx,y:pos.y+dy};if(!walkable(map,q.x,q.y)){const dest=route.at(-1),newRoute=findPath(map,pos,dest);if(newRoute.length&&dist(pos,newRoute[0])>1e-6)route=newRoute;else{route=[];target=null}break}move(dx,dy);pos={x:q.x,y:q.y};moving=true;left-=v;if(v===d)route.shift()}
    if(!route.length&&target){const arrived=target;target=null;trigger(arrived)}
   }
  }else if(moving||keys.size||touch){stop()}
  // The resident follows a trail of the player's previous positions, not the cursor.
  const buddy=hooks.companion?.();
  if(buddy){if(!trail.length||dist(trail[trail.length-1],pos)>9)trail.push({...pos});while(trail.length>160)trail.shift();
    let q=trail[0];if(q&&dist(q,pos)>29){const d=dist(q,companion);if(d<3){trail.shift()}else{const step=Math.min(d,145*dt),dx=(q.x-companion.x)/d*step,dy=(q.y-companion.y)/d*step;companion.x+=dx;companion.y+=dy;companion.face=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');companion.moving=true}}else companion.moving=false;
  }
  viewCamera();g.setTransform(1,0,0,1,0,0);g.fillStyle=map.kind==='room'?'#363b32':'#667f52';g.fillRect(0,0,ww,hh);g.translate(-cam.x,-cam.y);drawGround(g,map,cam,ww,hh,t);
  const visible=map.objects.filter(o=>!(o.companion&&buddy)).filter(o=>o.kind==='building'||o.kind==='portal'?o.x+o.w>=cam.x-40&&o.x<=cam.x+ww+40&&o.y+o.h>=cam.y-50&&o.y<=cam.y+hh+50:o.x>=cam.x-100&&o.x<=cam.x+ww+100&&o.y>=cam.y-50&&o.y<=cam.y+hh+100);
  const items=[...visible,...(buddy&&scene!=='intro-home'?[{kind:'companion',x:companion.x,y:companion.y,foot:companion.y}]:[]),{kind:'player',x:pos.x,y:pos.y,foot:pos.y}].sort((a,b)=>(a.foot??a.y)-(b.foot??b.y));
  for(const o of items){if(o.kind==='player'){if(hooks.hasPet?.())drawPet(g,pos.x+16,pos.y+3,t,moving);drawPerson(g,pos.x,pos.y,hooks.teacher?.()?'#927950':'#526e80',face,moving,t,0,hooks.teacher?.()?'official':'player')}else if(o.kind==='companion'){drawPerson(g,companion.x,companion.y,'#806044',companion.face,companion.moving,t,2,'maru')}else drawObject(g,o,t,hooks.isTarget?.(scene,o)||o.kind==='resource'&&dist(o,pos)<70)}
  if(map.kind==='room'){for(const o of map.interact)if(o.kind==='task'&&hooks.isTarget?.(scene,o))drawMarker(g,o.x,o.y-22,t)}
  if(map.kind==='world'){for(const o of map.interact){if(o.kind==='door'&&hooks.isTarget?.(scene,o)&&o.x>=cam.x-20&&o.x<cam.x+ww+20&&o.y>=cam.y-20&&o.y<cam.y+hh+30)drawMarker(g,o.x,o.y+1,t)}}
  const moment=hooks.timeOfDay?.();if(moment==='저녁'||moment==='밤'){g.setTransform(1,0,0,1,0,0);g.fillStyle=moment==='밤'?(map.kind==='room'?'#38485c19':'#47618a19'):'#f6b36e16';g.fillRect(0,0,ww,hh);}
  near=closest();const prompt=near?near.kind==='npc'?'E · 이야기':near.kind==='door'?'E · '+near.name:near.kind==='resource'?'E · '+(hooks.resourceName?.(near.goods)||'채집'):near.kind==='task'?'E · '+near.name:'E · 나가기':'';
  if(prompt!==lastPrompt){lastPrompt=prompt;hooks.onPrompt?.(prompt)}
  frame=requestAnimationFrame(loop);
 }
 const blur=()=>{keys.clear();touch=null};
 canvas.addEventListener('click',clickGround);window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);window.addEventListener('blur',blur);
 const api={get scene(){return scene},get map(){return map},get pos(){return {...pos}},get near(){return near},enter:setScene,setRoot,leave,interact,stop,touchStart(key){if(paused())return;route=[];target=null;touch=key},touchEnd(){touch=null},walkTo(o){approach(o)},destroy(){dead=true;cancelAnimationFrame(frame);canvas.removeEventListener('click',clickGround);window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);window.removeEventListener('blur',blur)}};
 frame=requestAnimationFrame(loop);return api;
}
