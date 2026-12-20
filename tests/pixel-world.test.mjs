import test from 'node:test';import assert from 'node:assert/strict';
import {buildMap,findPath,walkable,PLACES,TILE} from '../public/pixel-maps.mjs';
import {newKingdom,createPlayer,apply} from '../public/rules.mjs';import {initAdventure} from '../public/adventure.mjs';
import {isUnlocked,journeyStep} from '../public/journey.mjs';
test('large world is navigable by every building door and room exit',()=>{const m=buildMap('world');assert(m.w>=100&&m.h>=90);assert(walkable(m,m.spawn.x,m.spawn.y));for(const o of m.interact.filter(x=>x.kind==='door')){assert(walkable(m,o.x,o.y),o.id);assert(findPath(m,m.spawn,o).length>0,o.id+' reachable')}for(const p of PLACES){const room=buildMap(p.id);assert(walkable(room,room.spawn.x,room.spawn.y),p.id);for(const o of room.interact){assert(findPath(room,room.spawn,o).length>0,p.id+' '+o.id)}}});
test('guided teaching flow unlocks institutions and preserves economic mechanics',()=>{const s=newKingdom('Test','TEST'),p=createPlayer(s,'용');initAdventure(s);assert(!isUnlocked('quests',journeyStep(p)));assert.throws(()=>apply(s,p.id,{type:'advJourney',id:'market'}));for(const id of ['guide','quests','homebase'])apply(s,p.id,{type:'advJourney',id});assert.equal(journeyStep(p),3);apply(s,p.id,{type:'advFeed',id:'berry'});assert.equal(journeyStep(p),4);apply(s,p.id,{type:'advGather',region:'forest',goods:'wood'});assert.equal(journeyStep(p),5);apply(s,p.id,{type:'advJourney',id:'market'});apply(s,p.id,{type:'advList',goods:'wood',qty:1,price:8});assert.equal(journeyStep(p),7);for(const id of ['shop','bank','treasury'])apply(s,p.id,{type:'advJourney',id});assert.equal(journeyStep(p),10);assert(isUnlocked('trade',journeyStep(p)));assert.equal(s.adventure.offers[0].price,8)});

test('guided routes respect walkable tiles even when starting off-center',()=>{
 for(const id of ['intro-town','world']){
  const map=buildMap(id);
  const points=[map.spawn,...map.interact.filter(o=>o.kind==='door')];
  for(const point of points){
   const from={x:Math.floor(point.x/TILE)*TILE+1.13,y:Math.floor(point.y/TILE)*TILE+TILE-1.37};
   assert(walkable(map,from.x,from.y));
   for(const to of points){
    const route=findPath(map,from,to);assert(route.length);
    let p=from;
    for(const q of route){
     const d=Math.hypot(q.x-p.x,q.y-p.y);
     for(let v=0;v<d;v+=.37)assert(walkable(map,p.x+(q.x-p.x)*v/d,p.y+(q.y-p.y)*v/d),id+' route clipped a wall');
     p=q;
    }
    assert.equal(p.x,to.x);assert.equal(p.y,to.y);
   }
  }
 }
});
