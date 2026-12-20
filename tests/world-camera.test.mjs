import test from 'node:test';
import assert from 'node:assert/strict';
import {cameraFor,screenToWorld,minimapRect,worldDistance,ENTRANCES,START,canWalk,routeTo,moveToward} from '../public/world-camera.mjs';
test('camera follows player, world is larger than screen and clamps edges',()=>{
 const before=cameraFor(1440,900,{x:42,y:50});
 const after=cameraFor(1440,900,{x:55,y:60});
 assert(before.worldWidth>1440&&before.worldHeight>900);
 assert(after.offsetX<before.offsetX&&after.offsetY<before.offsetY);
 assert(Math.abs(55*after.worldWidth/100+after.offsetX-720)<1e-8);
 const topLeft=cameraFor(1440,900,{x:0,y:0});
 assert.equal(topLeft.offsetX,0);assert.equal(topLeft.offsetY,0);
 const bottomRight=cameraFor(1440,900,{x:100,y:100});
 assert.equal(bottomRight.offsetX,1440-bottomRight.worldWidth);
 const p=screenToWorld(after,720,450);
 assert(Math.abs(p.x-55)<1e-8&&Math.abs(p.y-60)<1e-8);
 const mini=minimapRect(after);assert(mini.w<100&&mini.h<100&&mini.x>=0&&mini.y>=0);
});
test('all destinations are reachable through walking network',()=>{
 assert(canWalk(START));
 for(const [id,entrance] of Object.entries(ENTRANCES)){
  assert(canWalk(entrance),id+' entrance is walkable');
  const route=routeTo(START,entrance);
  assert(route.length>0,id+' reachable');
  assert(worldDistance(route.at(-1),entrance)<.1);
  for(let j=0;j<route.length;j++){
   const from=j?route[j-1]:START,to=route[j];
   const distance=worldDistance(from,to);
   for(let i=0;i<distance;i+=.7)assert(canWalk(moveToward(from,to,i)),id+' path outside walking corridor');
  }
 }
});
test('mobile camera preserves map aspect ratio and inverse click coordinates',()=>{
 const c=cameraFor(390,844,{x:46,y:72});const s={x:c.worldWidth*.46+c.offsetX,y:c.worldHeight*.72+c.offsetY};
 const w=screenToWorld(c,s.x,s.y);assert(Math.abs(w.x-46)<1e-8);assert(Math.abs(w.y-72)<1e-8);
 assert(c.worldWidth/c.worldHeight>1.7);assert(c.worldHeight/c.height>1.8);
});
