import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import {ROOMS,ROOM_LESSONS,roomSpots,roomGoalId} from '../public/first-person.mjs';
import {PLACES,INTRO_PLACES,buildMap} from '../public/pixel-maps.mjs';
import {TALK_STEP,JOURNEY} from '../public/journey.mjs';
test('every building has eye-level artwork and scene-aligned interactions',()=>{
  for(const b of [...PLACES,...INTRO_PLACES].filter(b=>!b.portal)){
    const r=ROOMS[b.id];assert(r,b.id);assert(existsSync(new URL('../public/rooms/'+r.art+'.webp',import.meta.url)),r.art);
    for(const s of r.spots)assert(s.x>0&&s.x<100&&s.y>0&&s.y<100);
  }
});
test('homes contain no NPCs; own dragon and personal ledger are accessible',()=>{
 for(const id of ['homebase','intro-home'])assert(!buildMap(id).interact.some(o=>o.kind==='npc'));
 assert.deepEqual(roomSpots('homebase',{step:2}).map(s=>s.id),['feed']);
 assert.deepEqual(roomSpots('homebase',{step:4}).map(s=>s.id),['feed','journal','decor']);
});
test('direct tasks preserve guided lesson order and both intro purchase choices',()=>{
 for(const [id,lesson] of Object.entries(ROOM_LESSONS)){
   const step=TALK_STEP[lesson],scene=JOURNEY[step].target;
   assert.equal(roomGoalId(scene,step,false),id);
   assert(roomSpots(scene,{step}).some(o=>o.id===id));
 }
 assert(!roomSpots('quests',{step:9}).some(o=>o.id==='guild'));
 assert(!roomSpots('treasury',{step:10}).some(o=>o.id==='treasury'));
 assert.deepEqual(roomSpots('intro-work',{intro:true,prepared:false}).map(s=>s.id),['intro-workbench']);
 assert.deepEqual(roomSpots('intro-work',{intro:true,prepared:true}).map(s=>s.id),['intro-wage']);
 assert.equal(roomSpots('intro-market',{intro:true}).length,2);
});
