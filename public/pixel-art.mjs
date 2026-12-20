import {TILE,noise} from './pixel-maps.mjs';
const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
const poly=(g,pts,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<pts.length;i++){const [x,y]=pts[i];i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y))}g.closePath();g.fill()};
const line=(g,x1,y1,x2,y2,color,w=1)=>{g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(Math.round(x1)+.5,Math.round(y1)+.5);g.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);g.stroke()};
function shade(hex,k){if(!hex?.startsWith('#')||hex.length!==7)return hex;return '#'+[1,3,5].map(i=>Math.min(255,Math.max(0,Math.round(parseInt(hex.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('')}
function ellipse(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(Math.round(x),Math.round(y),rx,ry,0,0,Math.PI*2);g.fill()}
const tiles=new Map();
function tileTexture(type,v,room){
 const key=type+v+(room?.wall||'')+(room?.rug||'');
 if(tiles.has(key))return tiles.get(key);
 const c=document.createElement('canvas');c.width=c.height=TILE;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const n=(a,b)=>noise(a+v*19,b,v);
 if(type==='grass'){
  rect(g,0,0,24,24,['#718d58','#6b8954','#73915b','#698653','#76915d','#6d8a56'][v%6]);
  for(let i=0;i<15;i++){const x=Math.floor(n(i,3)*23),y=Math.floor(n(i,4)*23);rect(g,x,y,1+(i%2),1,['#58794a','#8da368','#638250','#79995e'][i%4]);if(i%5===0)rect(g,x+1,y-1,1,1,'#526f44')}
 }else if(type==='stone'){
  rect(g,0,0,24,24,'#857b60');
  for(let row=0;row<4;row++){let x=-((v+row*4)%6),j=0;while(x<24){let w=5+Math.floor(n(j+row*9,1)*6);const y=row*6,co=['#b5a080','#af9a75','#bbab89','#a99a76','#b4a17c'][Math.floor(n(j+row*8,2)*5)];poly(g,[[x+1,y+1],[x+w-1,y+1],[x+w,y+3],[x+w-1,y+5],[x+1,y+5],[x,y+3]],co);rect(g,x+2,y+1,Math.max(1,w-4),1,shade(co,1.13));x+=w+1;j++;}}
 }else if(type==='wood'){
  rect(g,0,0,24,24,'#8a694f');for(let y=0;y<24;y+=6){const co=['#967459','#8f6d50','#9c7b5b','#a18060'][(y/6+v)%4];rect(g,0,y,24,5,co);rect(g,0,y+5,24,1,'#69513f');rect(g,(v*7+y*3)%22,y,1,5,'#765940');for(let i=0;i<3;i++)rect(g,Math.floor(n(i+y,1)*18),y+1+i%3,4+i,1,shade(co,.91));}
 }else if(type==='rug'){
  const c=room?.rug||'#80664f';rect(g,0,0,24,24,c);rect(g,0,0,24,1,shade(c,.7));rect(g,0,23,24,1,shade(c,.7));rect(g,0,0,1,24,shade(c,.7));rect(g,23,0,1,24,shade(c,.7));poly(g,[[12,4],[20,12],[12,20],[4,12]],shade(c,1.17));poly(g,[[12,8],[16,12],[12,16],[8,12]],'#b7a27a');
 }else if(type==='wall'){
  const co=room?.wall||'#796a58';rect(g,0,0,24,24,co);for(let y=0;y<24;y+=8){rect(g,0,y+7,24,1,shade(co,.75));rect(g,(v+y*2)%12,y,1,7,shade(co,.82));rect(g,0,y,24,1,shade(co,1.1))}
 }else if(type==='cave'){
  rect(g,0,0,24,24,['#65645c','#626058','#706d65','#6c6860','#737067','#66645c'][v%6]);for(let i=0;i<10;i++)rect(g,n(i,3)*22,n(i,5)*23,1+(i%3),1,i%2?'#514e49':'#858176');
 }else if(type==='water'){
  rect(g,0,0,24,24,['#5b8388','#568086','#60888d','#61878a','#577f85','#62878a'][v%6]);for(let i=0;i<5;i++){const x=n(i,3)*20,y=n(i,4)*22;rect(g,x,y,4+i%5,1,i%2?'#719a9d':'#496d75')}
 }else rect(g,0,0,24,24,'#6d705c');
 tiles.set(key,c);return c;
}
export function drawGround(g,map,cam,w,h,t){
 const sx=Math.max(0,Math.floor(cam.x/TILE)),sy=Math.max(0,Math.floor(cam.y/TILE));
 const ex=Math.min(map.w-1,Math.ceil((cam.x+w)/TILE)),ey=Math.min(map.h-1,Math.ceil((cam.y+h)/TILE));
 for(let y=sy;y<=ey;y++)for(let x=sx;x<=ex;x++){
  const type=map.ground[y][x],v=Math.floor(noise(x,y,6)*6);g.drawImage(tileTexture(type,v,map.theme),x*TILE,y*TILE);
  if(type==='water'&&noise(x,y,13)>.7){const a=Math.floor(t/280+x)%16;rect(g,x*TILE+a,y*TILE+11,5,1,'#7c9da0')}
 }
}
function symbol(g,x,y,kind,c='#e2ceb0'){
 if(kind==='coin'){ellipse(g,x,y,7,7,'#6d5434');ellipse(g,x,y,5,5,c);rect(g,x-1,y-3,2,6,'#8d702f')}
 else if(kind==='scroll'){rect(g,x-5,y-7,10,13,c);rect(g,x-7,y-7,14,2,'#b6a17e');for(let i=0;i<3;i++)rect(g,x-3,y-3+i*3,6,1,'#69523e')}
 else if(kind==='leaf'){poly(g,[[x-5,y+6],[x-6,y-2],[x-2,y-7],[x+7,y-7],[x+5,y+2],[x,y+5]],'#a8b97c');line(g,x-5,y+6,x+4,y-5,'#5f7549')}
 else if(kind==='hammer'){rect(g,x-6,y-7,11,5,c);rect(g,x-1,y-2,3,10,c)}
 else if(kind==='gem'){poly(g,[[x-7,y-2],[x-4,y-7],[x+4,y-7],[x+7,y-2],[x,y+8]],'#9fbdc2');line(g,x,y+8,x+2,y-4,'#658997')}
 else if(kind==='fish'){poly(g,[[x-7,y],[x-3,y-4],[x+3,y-4],[x+7,y],[x+3,y+4],[x-3,y+4]],c);poly(g,[[x-7,y],[x-11,y-5],[x-11,y+5]],c);rect(g,x+3,y-1,1,1,'#4d473a')}
 else if(kind==='dragon'){poly(g,[[x-8,y+5],[x-5,y-1],[x-2,y-7],[x+1,y-3],[x+6,y-6],[x+7,y],[x+3,y+5]],'#b3c18a');rect(g,x+3,y-2,2,1,'#544b38')}
 else if(kind==='crown'){poly(g,[[x-8,y-5],[x-4,y],[x,y-7],[x+4,y],[x+8,y-5],[x+6,y+6],[x-6,y+6]],'#d1ba78')}
 else if(kind==='home'){poly(g,[[x-8,y],[x,y-8],[x+8,y],[x+5,y],[x+5,y+7],[x-5,y+7],[x-5,y]],c);rect(g,x-1,y+2,3,5,'#695544')}
 else if(kind==='goods'){rect(g,x-7,y-4,14,10,c);rect(g,x-6,y-6,12,3,'#a08150');line(g,x-5,y,x+5,y,'#775f43')}
 else if(kind==='bank'){poly(g,[[x-8,y-3],[x,y-8],[x+8,y-3]],c);for(let i=-5;i<=5;i+=5)rect(g,x+i,y-2,2,7,c);rect(g,x-8,y+6,16,2,c)}
 else if(kind==='ship'){poly(g,[[x-7,y+1],[x+8,y+1],[x+3,y+6],[x-4,y+6]],c);rect(g,x,y-8,1,9,c);poly(g,[[x-1,y-7],[x-1,y],[x-7,y]],'#b4c2b7')}
 else if(kind==='shield'){poly(g,[[x-6,y-6],[x+6,y-6],[x+5,y+3],[x,y+8],[x-5,y+3]],c);rect(g,x-1,y-4,2,8,'#7d6454')}
 else {poly(g,[[x,y-8],[x+2,y-2],[x+8,y],[x+2,y+2],[x,y+8],[x-2,y+2],[x-8,y],[x-2,y-2]],c)}
}
function sign(g,x,y,kind){
 rect(g,x-11,y-12,22,24,'#3c3429');rect(g,x-9,y-10,18,20,'#64513d');rect(g,x-8,y-9,16,1,'#a38b62');symbol(g,x,y,kind);
}
function windowArt(g,x,y,w,h){
 rect(g,x-2,y-2,w+4,h+4,'#433b33');rect(g,x,y,w,h,'#8fa6a1');rect(g,x+1,y+1,w-2,2,'#d5d2b0');rect(g,x+w/2-1,y,2,h,'#55483d');rect(g,x,y+h/2, w,2,'#55483d');rect(g,x-3,y+h+1,w+6,3,'#6d5744');
}
function building(g,o){
 const {x,y,w,h}=o,base=y+h,roof=o.roof||'#796856',stone=o.castle||['bank','treasury'].includes(o.id);
 rect(g,x+4,base-3,w+6,10,'#44513d80');
 const wallY=y+h*.47,wallH=base-wallY;
 rect(g,x+4,wallY,w-8,wallH,'#463e33');rect(g,x+7,wallY+1,w-14,wallH-4,stone?'#8b8880':'#c0a786');
 for(let yy=wallY+3;yy<base-4;yy+=9){if(stone){for(let xx=x+8-((yy|0)%11);xx<x+w-8;xx+=15){rect(g,Math.max(x+7,xx),yy,Math.min(14,x+w-7-xx),8,(xx+yy)%3?'#96928a':'#827f78');rect(g,Math.max(x+7,xx),yy,Math.min(12,x+w-7-xx),1,'#a7a197')}}else{if(yy>base-22)rect(g,x+7,yy,w-14,1,'#a18a69')}}
 if(!stone){for(let xx=x+12;xx<x+w-10;xx+=36)rect(g,xx,wallY,5,wallH-4,'#66513f');rect(g,x+5,wallY+7,w-10,5,'#66513f');rect(g,x+5,base-10,w-10,5,'#615041')}
 const doorW=22,doorH=31,doorX=x+w/2-doorW/2,doorY=base-doorH;
 rect(g,doorX-3,doorY-3,doorW+6,doorH+3,'#4f4435');rect(g,doorX,doorY,doorW,doorH,'#75573f');for(let i=0;i<doorW;i+=5)rect(g,doorX+i,doorY,1,doorH,'#503d31');rect(g,doorX,doorY+5,doorW,2,'#a59c86');rect(g,doorX,doorY+21,doorW,2,'#a59c86');rect(g,doorX+doorW-6,doorY+17,3,3,'#bda66d');
 rect(g,doorX-5,base-2,doorW+10,5,'#8a8373');rect(g,doorX-7,base+3,doorW+14,3,'#a9a18d');
 for(const dx of [-w*.29,w*.29])windowArt(g,x+w/2+dx-11,base-43,22,26);
 if(o.castle){
  rect(g,x+9,y+6,w-18,h*.49,'#8e8b83');for(let xx=x+10;xx<x+w-10;xx+=18)rect(g,xx,y,12,10,'#77766e');
  for(const xx of [x+8,x+w-49]){rect(g,xx,y+8,41,h-9,'#8d8b85');for(let r=y+12;r<base-5;r+=11){rect(g,xx+1,r,39,1,'#6b6a64');rect(g,xx+((r|0)%16),r,1,10,'#6b6a64')}poly(g,[[xx-4,y+11],[xx+20,y-22],[xx+45,y+11]],shade(roof,.88));windowArt(g,xx+12,y+25,16,23)}
 }
 const roofTop=y-8, eave=wallY+5;
 poly(g,[[x-5,eave],[x+w*.29,roofTop],[x+w*.72,roofTop],[x+w+5,eave]],shade(roof,.63));
 poly(g,[[x,eave-5],[x+w*.30,roofTop+3],[x+w*.50,roofTop+3],[x+w*.50,eave-5]],shade(roof,.89));
 poly(g,[[x+w*.50,roofTop+3],[x+w*.70,roofTop+3],[x+w,eave-5],[x+w*.50,eave-5]],roof);
 for(let yy=roofTop+8;yy<eave-6;yy+=8){const p=(yy-roofTop)/(eave-roofTop),l=x+w*.29*(1-p),r=x+w-w*.28*(1-p);line(g,l,yy,r,yy,shade(roof,.68));for(let xx=l+((yy|0)%13);xx<r;xx+=13){line(g,xx,yy,xx-2,Math.min(eave-6,yy+7),shade(roof,.79));if((xx+yy)%4>1)rect(g,xx+1,yy+1,5,1,shade(roof,1.14))}}
 rect(g,x-5,eave-2,w+10,5,'#514335');rect(g,x-4,eave-4,w+8,2,shade(roof,1.15));line(g,x+w*.5,roofTop+2,x+w*.5,eave-4,shade(roof,.71),2);
 const sx=x+w/2,sy=base-doorH-14;sign(g,sx,sy,o.sign);
 // Warm windows and signs remain subdued, with no billboard text.
 rect(g,doorX-9,doorY+8,3,9,'#544636');rect(g,doorX-12,doorY+9,7,8,'#4d4337');rect(g,doorX-10,doorY+11,3,4,'#dbc08a');
}
function tree(g,o){
 const x=o.x,y=o.y,v=o.variant??.4,co=v>.55?'#4f7547':'#587c4b';
 ellipse(g,x+4,y+1,17,6,'#425b3e65');rect(g,x-4,y-24,8,24,'#544638');rect(g,x-2,y-23,3,20,'#8b6849');rect(g,x+2,y-14,3,8,'#65513c');
 const parts=[[-20,-26,17,14],[0,-33,21,18],[17,-24,17,15],[-9,-44,17,15],[8,-42,17,14]];
 for(const [dx,dy,rx,ry] of parts){const a=x+dx,b=y+dy;poly(g,[[a-rx,b-ry/2],[a-rx+5,b-ry],[a+rx-4,b-ry],[a+rx,b-ry/3],[a+rx,b+ry-4],[a+rx-5,b+ry],[a-rx+5,b+ry],[a-rx,b+ry-5]],shade(co,.68));poly(g,[[a-rx+2,b-ry/2],[a-rx+7,b-ry+2],[a+rx-5,b-ry+2],[a+rx-2,b-ry/3],[a+rx-3,b+ry-4],[a-rx+5,b+ry-2]],co);poly(g,[[a-rx+6,b-ry+4],[a+rx-7,b-ry+4],[a+rx-4,b-3],[a,b+3],[a-rx+5,b-2]],shade(co,1.13))}
 for(let i=0;i<9;i++){const dx=(noise(i,Math.floor(x),5)-.5)*39,dy=-20-noise(i,Math.floor(y),7)*25;rect(g,x+dx,y+dy,4,2,shade(co,i%2?1.22:.8))}
}
function shrub(g,o){const {x,y}=o;ellipse(g,x,y,10,4,'#4f6744');poly(g,[[x-10,y-2],[x-12,y-8],[x-6,y-12],[x,y-9],[x+5,y-13],[x+11,y-8],[x+9,y-1]],'#57794a');rect(g,x-7,y-9,6,3,'#78925a');rect(g,x+3,y-10,5,3,'#80995f')}
function flowers(g,o){const {x,y}=o;for(let i=0;i<5;i++){const dx=(i%3)*6-7,dy=Math.floor(i/3)*6;rect(g,x+dx,y-6+dy,1,7,'#466d42');const c=['#cfb872','#a679a1','#ded2a9','#b57a75'][Math.floor((o.variant||.3)*4)];rect(g,x+dx-2,y-8+dy,5,3,c);rect(g,x+dx,y-9+dy,1,5,c);rect(g,x+dx,y-7+dy,1,1,'#8d7046')}}
function barrel(g,x,y){ellipse(g,x+1,y+1,11,4,'#3f473b60');rect(g,x-9,y-24,18,24,'#594737');rect(g,x-7,y-23,14,21,'#9a7651');for(let i=-6;i<=6;i+=4)rect(g,x+i,y-23,1,21,'#705339');ellipse(g,x,y-23,10,4,'#5c4a3b');ellipse(g,x,y-23,8,3,'#b49a76');rect(g,x-9,y-17,18,3,'#66635b');rect(g,x-9,y-6,18,3,'#66635b')}
function crate(g,x,y,w=20){rect(g,x,y-18,w,18,'#65513d');rect(g,x+2,y-16,w-4,14,'#a1845d');line(g,x+3,y-15,x+w-4,y-3,'#6e553d',3);line(g,x+w-4,y-15,x+3,y-3,'#6e553d',3);rect(g,x,y-18,w,2,'#bd9a70')}
function rock(g,o){const {x,y}=o;poly(g,[[x-17,y],[x-20,y-9],[x-13,y-18],[x+4,y-21],[x+17,y-11],[x+17,y]],'#595b57');poly(g,[[x-15,y-3],[x-17,y-10],[x-10,y-16],[x+3,y-19],[x+13,y-11],[x+11,y-3]],'#868880');poly(g,[[x-13,y-8],[x-9,y-16],[x+2,y-18],[x+4,y-10]],'#9b9a8f')}
function portal(g,o){const {x,y,w,h}=o,base=y+h,px=x+w/2;rect(g,x+2,y+12,w-4,h-5,'#65715d');rect(g,x+7,y+16,12,h-9,'#918e79');rect(g,x+w-19,y+16,12,h-9,'#918e79');rect(g,x+7,y+13,w-14,10,'#555b50');for(let j=0;j<5;j++){rect(g,x+8+j*(w-16)/5,y+14,(w-16)/5-1,8,'#8b8a78')}sign(g,px,y+8,o.sign);rect(g,px-16,base-3,32,4,'#b1a389')}
function well(g,o){const x=o.x,y=o.y;ellipse(g,x+7,y+4,25,8,'#5d6a4e88');rect(g,x-16,y-19,35,19,'#777970');for(let yy=y-18;yy<y;yy+=6){for(let xx=x-15;xx<x+18;xx+=8)rect(g,xx,yy,7,5,'#96988d')}ellipse(g,x+2,y-20,19,8,'#5b605b');ellipse(g,x+2,y-20,14,5,'#536c70');rect(g,x-18,y-48,4,29,'#6b5140');rect(g,x+18,y-48,4,29,'#6b5140');rect(g,x-21,y-50,46,5,'#76583f');rect(g,x+1,y-45,2,24,'#b4a47f')}
function furniture(g,o){
 const {x,y,w}=o,k=o.furniture;
 if(k==='bed'){rect(g,x,y-30,w,30,'#5b4634');rect(g,x+4,y-27,w-8,23,'#aab0a0');rect(g,x+9,y-25,w-20,8,'#d2c6ad');rect(g,x+4,y-14,w-8,11,'#858d73');rect(g,x,y-3,w,4,'#73563e')}
 else if(k==='desk'||k==='goods'||k==='bench'){rect(g,x+4,y-13,6,16,'#634a36');rect(g,x+w-10,y-13,6,16,'#634a36');rect(g,x,y-29,w,18,'#99734d');rect(g,x,y-12,w,7,'#6b513a');rect(g,x+1,y-29,w-2,2,'#bc9872');if(k==='goods'){for(let i=0;i<8;i++){const a=x+7+i*(w-12)/8;rect(g,a,y-24,7,6,i%2?'#a57857':'#9aaf79')}}else if(k==='desk'){rect(g,x+10,y-25,18,10,'#d0c1a2');rect(g,x+13,y-23,12,1,'#76624a');rect(g,x+w-20,y-28,6,8,'#706958')}}
 else if(k==='books'||k==='shelf'){rect(g,x,y-50,w,50,'#5d4937');rect(g,x+3,y-46,w-6,43,'#96734f');for(let yy=y-44;yy<y;yy+=14){for(let i=0;i<Math.floor((w-8)/8);i++){const a=x+5+i*8;rect(g,a,yy+2,6,9,['#8c5654','#6e8370','#a4905d','#6d728b'][i%4]);rect(g,a+1,yy+3,4,1,'#c6b897')}rect(g,x+2,yy+12,w-4,3,'#5d4937')}}
 else if(k==='barrel'){for(let i=0;i<3;i++)barrel(g,x+12+i*24,y)}
 else if(k==='crate'||k==='chest'){crate(g,x,y,Math.min(w,50));if(k==='chest')rect(g,x+w/3,y-12,5,5,'#c5a66c')}
 else if(k==='lamp'){rect(g,x+8,y-30,3,30,'#6a5540');rect(g,x+2,y-32,15,13,'#4d4134');rect(g,x+5,y-30,9,9,'#cdb783');rect(g,x,y,20,3,'#5e4e3c')}
 else if(k==='vault'){rect(g,x,y-37,w,37,'#555d5d');rect(g,x+3,y-34,w-6,31,'#7b8581');ellipse(g,x+w/2,y-17,10,10,'#505a58');ellipse(g,x+w/2,y-17,7,7,'#9fa49a');rect(g,x+w/2-1,y-22,2,10,'#4e5856')}
 else if(k==='throne'){rect(g,x+10,y-48,w-20,48,'#69513e');rect(g,x+16,y-44,w-32,38,'#916356');rect(g,x+6,y-14,w-12,13,'#9d7a55');rect(g,x+10,y-14,w-20,5,'#b19466')}
 else if(k==='crystal'){rock(g,{x:x+20,y});poly(g,[[x+18,y-6],[x+10,y-28],[x+19,y-41],[x+27,y-25],[x+24,y-6]],'#91a6b6')}
 else shrub(g,{x:x+20,y:y-5})
}
function resource(g,o,t,active){
 const {x,y}=o;
 if(o.goods==='berry'){shrub(g,o);for(let i=0;i<4;i++)rect(g,x-7+i*4,y-8+(i%2)*3,3,3,'#9e5251')}
 else if(o.goods==='herb'){flowers(g,{...o,variant:.4});shrub(g,{x,y:y+3})}
 else if(o.goods==='wood'){rect(g,x-11,y-11,22,10,'#79583e');ellipse(g,x+11,y-6,4,5,'#b7a181');rect(g,x-8,y-9,15,1,'#a08056')}
 else if(o.goods==='ore'||o.goods==='crystal'){rock(g,o);if(o.goods==='crystal')poly(g,[[x-6,y-4],[x-10,y-17],[x,y-27],[x+7,y-14],[x+3,y-3]],'#8fabb8')}
 else if(o.goods==='fish'){ellipse(g,x,y-2,14,5,'#779c9e');symbol(g,x,y-7,'fish','#a6b5aa')}
 else if(o.goods==='egg'){ellipse(g,x,y-2,10,4,'#a68d62');ellipse(g,x,y-10,7,10,'#bbc5a0');rect(g,x-3,y-12,3,3,'#82997b')}
 else drawPet(g,x,y,t,0);
 if(active){const yy=y-37+(Math.floor(t/220)%2);rect(g,x-1,yy,3,7,'#f1d28a');rect(g,x-1,yy+9,3,3,'#f1d28a')}
}
export function drawPerson(g,x,y,outfit='#795b4a',dir='down',walk=false,t=0,variant=0){
 const phase=walk?Math.floor(t/125)%4:0, stride=[0,3,0,-3][phase];
 const skin=['#c99e77','#ad805e','#d6b08a','#98704f'][variant%4],hair=['#4c3d32','#67503e','#9a7952','#574f4d'][variant%4];
 ellipse(g,x,y+2,10,4,'#3d423760');
 // feet, articulated legs, tunic, sleeves and hair share the same outlined pixel palette.
 const back=dir==='up',side=dir==='left'||dir==='right',flip=dir==='left'?-1:1;
 const pants=shade(outfit,.59),dark='#403c34';
 rect(g,x-7,y-14,6,11+stride,dark);rect(g,x+1,y-14,6,11-stride,dark);
 rect(g,x-6,y-13,4,9+stride,pants);rect(g,x+2,y-13,4,9-stride,pants);
 rect(g,x-8,y-4+stride,7,4,'#423c33');rect(g,x+1,y-4-stride,7,4,'#423c33');
 rect(g,x-8,y-27,16,15,dark);rect(g,x-7,y-26,14,13,outfit);rect(g,x-6,y-25,4,10,shade(outfit,1.17));rect(g,x+5,y-24,2,10,shade(outfit,.77));
 rect(g,x-10,y-25+stride/2,4,11,shade(outfit,.84));rect(g,x-10,y-15+stride/2,4,3,skin);rect(g,x+6,y-25-stride/2,4,11,shade(outfit,.84));rect(g,x+6,y-15-stride/2,4,3,skin);
 rect(g,x-7,y-15,14,2,'#5a4c3a');if(!back)rect(g,x-1,y-16,3,3,'#ac9262');
 rect(g,x-7,y-39,14,13,dark);rect(g,x-6,y-38,12,10,back?hair:skin);
 rect(g,x-5,y-40,10,4,hair);rect(g,x-7,y-38,14,3,hair);if(back){rect(g,x-6,y-35,12,8,hair);rect(g,x-4,y-34,8,2,shade(hair,1.15))}else if(side){rect(g,x-5*flip,y-35,3,8,hair);rect(g,x+2*flip,y-33,2,2,'#3b3832');rect(g,x+5*flip,y-31,2,2,skin)}else{rect(g,x-4,y-33,2,2,'#3d3933');rect(g,x+2,y-33,2,2,'#3d3933');rect(g,x-1,y-30,2,1,'#996b58');rect(g,x-6,y-35,2,6,hair)}
 rect(g,x-3,y-27,6,2,shade(outfit,1.33));
 if(variant%3===2&&!back){rect(g,x-9,y-39,18,3,'#8c7f5d');rect(g,x-6,y-44,12,6,'#a18f64');rect(g,x-5,y-40,10,2,'#645840')}
}
export function drawPet(g,x,y,t,walking=false){const a=walking?Math.floor(t/150)%2:0;ellipse(g,x,y,8,3,'#3f493a55');poly(g,[[x-9,y-4],[x-13,y-8],[x-5,y-8],[x-4,y-12],[x+6,y-13],[x+9,y-7],[x+5,y-2],[x-5,y-2]],'#486649');rect(g,x-5,y-10,11,7,'#739164');rect(g,x+2,y-16,7,8,'#769968');rect(g,x+5,y-13,5,4,'#9fae75');rect(g,x+6,y-14,2,2,'#3b4735');poly(g,[[x-2,y-10],[x-9,y-19+a],[x-10,y-10],[x-6,y-7]],'#829a78');poly(g,[[x+1,y-14],[x+3,y-20],[x+5,y-15]],'#c4b68d');rect(g,x-4,y-3,3,3,'#496348');rect(g,x+4,y-3,3,3,'#496348')}
export function drawMarker(g,x,y,t,locked=false){
 const yy=y-48+(Math.floor(t/320)%2)*2;rect(g,x-4,yy-2,8,15,'#483d33');rect(g,x-1,yy,3,8,locked?'#a7a091':'#e3c479');rect(g,x-1,yy+10,3,3,locked?'#a7a091':'#e3c479');
}
export function drawObject(g,o,t,flag=false){
 switch(o.kind){case'building':building(g,o);break;case'portal':portal(g,o);break;case'tree':tree(g,o);break;case'shrub':shrub(g,o);break;case'flowers':flowers(g,o);break;case'barrel':barrel(g,o.x,o.y);break;case'crate':crate(g,o.x-10,o.y);break;case'rock':rock(g,o);break;case'well':well(g,o);break;case'furniture':furniture(g,o);break;case'pet':drawPet(g,o.x,o.y,t);break;case'resource':resource(g,o,t,flag);break;case'npc':drawPerson(g,o.x,o.y,o.outfit,'down',false,t,(o.id.length+o.name.length)%4);if(flag)drawMarker(g,o.x,o.y,t);break;case'exit':rect(g,o.x-14,o.y-5,28,7,'#78654b');symbol(g,o.x,o.y-9,'home','#d0bea0');break;}
}
