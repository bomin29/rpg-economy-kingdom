import {TILE,noise} from './pixel-maps.mjs';
const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
const poly=(g,pts,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<pts.length;i++){const [x,y]=pts[i];i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y))}g.closePath();g.fill()};
const line=(g,x1,y1,x2,y2,color,w=1)=>{g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(Math.round(x1)+.5,Math.round(y1)+.5);g.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);g.stroke()};
function shade(hex,k){if(!hex?.startsWith('#')||hex.length!==7)return hex;return '#'+[1,3,5].map(i=>Math.min(255,Math.max(0,Math.round(parseInt(hex.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('')}
function ellipse(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(Math.round(x),Math.round(y),rx,ry,0,0,Math.PI*2);g.fill()}
// Generated original transparent sprites: separate physical objects, never a baked-in map.
const worldAtlas=typeof Image!=='undefined'?new Image():null;
if(worldAtlas)worldAtlas.src=new URL('./world-atlas.webp',import.meta.url).href;
const atlasRects={guild:[0,0,222,223],cottage:[225,18,214,202],market:[447,29,215,192],bank:[666,0,221,220],tree:[0,225,221,219],well:[246,247,168,192],stall:[443,254,215,176],tower:[669,220,218,223]};
function atlasArt(g,id,x,y,w,h){if(!worldAtlas?.complete||!worldAtlas.naturalWidth||!atlasRects[id])return false;const [sx,sy,sw,sh]=atlasRects[id];g.drawImage(worldAtlas,sx,sy,sw,sh,Math.round(x),Math.round(y),Math.round(w),Math.round(h));return true}
function spriteBuilding(g,o){const k=o.asset||({quests:'guild',homebase:'cottage',market:'market',shop:'market',bank:'bank',fund:'guild',trade:'market',raid:'guild',mint:'tower',treasury:'tower'})[o.id];if(!k)return false;const r=atlasRects[k],w=o.w+4,h=w*(r[3]/r[2]);ellipse(g,o.x+o.w*.5,o.y+o.h-3,o.w*.49,10,'#2b422c60');return atlasArt(g,k,o.x-2,o.y+o.h-h,w,h)}

const charAtlas=typeof Image!=='undefined'?new Image():null;
if(charAtlas)charAtlas.src=new URL('./characters.webp',import.meta.url).href;
const charRects={down:[60,0,106,217],left:[280,3,108,211],right:[491,3,118,210],up:[724,1,109,218],maru:[54,224,112,220],woman:[279,224,105,220],banker:[493,224,124,220],official:[711,224,132,220]};
export function portraitKey(id){if(id==='player'||id==='intro-helper')return 'down';if(id==='intro-carpenter')return 'official';if(id==='intro-family')return 'maru';if(/bank|wizard|mint|account/.test(id))return 'banker';if(/shop|merchant|guide|keeper|family|neighbor|리아|소피/.test(id)&&!id.includes('bank'))return 'woman';if(/maru|carpent|artisan|builder|ranger|helper|trader|wanderer/.test(id))return 'maru';return 'official'}
function characterArt(g,x,y,outfit,dir,walk,t,id){
 if(!charAtlas?.complete||!charAtlas.naturalWidth)return false;
 const type=id==='player'?dir:portraitKey(id||'');const r=charRects[type]||charRects.down;
 const [sx,sy,sw,sh]=r,H=type==='official'||type==='banker'?49:46,W=H*sw/sh;
 const phase=walk?Math.sin(t/108):0,bob=walk?Math.round(Math.abs(phase)*1.3):0;
 const top=Math.floor(sh*.68),lower=sh-top,topH=Math.round(H*.68),bottomH=H-topH,xx=Math.round(x-W/2),yy=Math.round(y-H);
 ellipse(g,x,y+1,Math.max(8,W*.4),4,'#28352570');
 // Split body and boot sections so limbs alternate around the original directional pose.
 if(walk){const half=Math.floor(sw/2),dw=W/2,step=Math.round(phase*1.7);
   g.drawImage(charAtlas,sx,sy+top,half,lower,xx+Math.round(step*.5),yy+topH+step-bob,Math.ceil(dw),bottomH-step);
   g.drawImage(charAtlas,sx+half,sy+top,sw-half,lower,xx+Math.floor(dw)-Math.round(step*.5),yy+topH-step-bob,Math.ceil(dw),bottomH+step);
   g.drawImage(charAtlas,sx,sy,sw,top,xx,yy-bob,Math.ceil(W),topH+1);
 }else g.drawImage(charAtlas,sx,sy,sw,sh,xx,yy,Math.ceil(W),H);
 return true;
}
const furnitureAtlas=typeof Image!=='undefined'?new Image():null;
if(furnitureAtlas)furnitureAtlas.src=new URL('./furniture-atlas.webp',import.meta.url).href;
const furnitureRects={workbench:[4,17,213,193],books:[246,0,176,221],desk:[441,25,218,183],goods:[666,31,220,171],bed:[27,225,170,217],chest:[228,254,211,165],throne:[473,222,159,215],barrel:[660,248,226,186]};
function furnitureArt(g,o){const k=({workbench:'workbench',books:'books',shelf:'books',desk:'desk',goods:'goods',bed:'bed',chest:'chest',vault:'chest',throne:'throne',barrel:'barrel',crate:'barrel',bench:'workbench'})[o.furniture];
 if(!k||!furnitureAtlas?.complete||!furnitureAtlas.naturalWidth)return false;
 const [sx,sy,sw,sh]=furnitureRects[k],ww=Math.min(o.w,({workbench:94,books:68,desk:116,goods:120,bed:60,chest:74,throne:52,barrel:88})[k]),hh=ww*sh/sw,xx=o.x+(o.w-ww)/2;
 ellipse(g,xx+ww/2,o.y,ww*.43,Math.max(4,hh*.075),'#34291f58');
 g.drawImage(furnitureAtlas,sx,sy,sw,sh,Math.round(xx),Math.round(o.y-hh),Math.round(ww),Math.round(hh));return true;
}
const tiles=new Map();
function tileTexture(type,v,room){
 const key=type+v+(room?.wall||'')+(room?.rug||'');
 if(tiles.has(key))return tiles.get(key);
 const c=document.createElement('canvas');c.width=c.height=TILE;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const n=(a,b)=>noise(a+v*19,b,v);
 if(type==='grass'){
  rect(g,0,0,24,24,'#57834a');
  for(let i=0;i<55;i++){const x=Math.floor(n(i,3)*24),y=Math.floor(n(i,4)*24),co=['#49723e','#608c4b','#719653','#527a41','#5d8948'][i%5];rect(g,x,y,i%4===0?2:1,1,co);if(i%6===0){rect(g,x+1,y-1,1,1,'#719750');rect(g,x-1,y+1,1,1,'#476f3d')}}
 }else if(type==='stone'){
  // Organic, irregular cobbles with a darker seam and lit upper edges.
  rect(g,0,0,24,24,'#817353');
  const nodes=[];for(let yy=-1;yy<5;yy++)for(let xx=-1;xx<5;xx++)nodes.push({x:xx*7+(yy%2)*2+2+(n(xx+11,yy+8)-.5)*3.6,y:yy*7+2+(n(xx+31,yy+12)-.5)*3.5});
  for(const a of nodes){let pts=[[-1,-1],[25,-1],[25,25],[-1,25]];
   for(const b of nodes){if(a===b)continue;const dx=b.x-a.x,dy=b.y-a.y,midX=(b.x+a.x)/2,midY=(b.y+a.y)/2;const fn=([x,y])=>(x-midX)*dx+(y-midY)*dy+.45*Math.hypot(dx,dy);const out=[];for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length],u=fn(p),v=fn(q);if(u<=0)out.push(p);if((u<=0)!==(v<=0)){const k=u/(u-v);out.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k])}}pts=out;if(!pts.length)break}
   if(pts.length<3)continue;const co=['#b4a072','#bda97b','#ae996e','#b8a17a','#a6966f'][Math.floor(n(Math.floor(a.x)+80,Math.floor(a.y)+10)*5)];poly(g,pts,co);for(let i=0;i<pts.length;i++){const q=pts[i],r=pts[(i+1)%pts.length];if((q[1]+r[1])/2<a.y-1)line(g,q[0],q[1],r[0],r[1],shade(co,1.13),.65)}}
 }else if(type==='wood'){
  rect(g,0,0,24,24,'#8a694f');for(let y=0;y<24;y+=6){const co=['#967459','#8f6d50','#9c7b5b','#a18060'][(y/6+v)%4];rect(g,0,y,24,5,co);rect(g,0,y+5,24,1,'#69513f');rect(g,(v*7+y*3)%22,y,1,5,'#765940');for(let i=0;i<3;i++)rect(g,Math.floor(n(i+y,1)*18),y+1+i%3,4+i,1,shade(co,.91));}
 }else if(type==='rug'){
  const co=room?.rug||'#80664f';rect(g,0,0,24,24,co);
  for(let yy=0;yy<24;yy+=2)for(let xx=0;xx<24;xx+=3)if(n(xx,yy)>.48)rect(g,xx,yy,2,1,shade(co,.89));
  const motif=shade(co,1.18);poly(g,[[12,6],[18,12],[12,18],[6,12]],motif);poly(g,[[12,9],[15,12],[12,15],[9,12]],shade(co,.82));rect(g,11,11,2,2,'#ab9161');rect(g,2,2,2,2,shade(co,1.12));rect(g,20,20,2,2,shade(co,1.12));
 }else if(type==='wall'){
  const co=room?.wall||'#796a58';rect(g,0,0,24,24,co);for(let y=0;y<24;y+=8){rect(g,0,y+7,24,1,shade(co,.75));rect(g,(v+y*2)%12,y,1,7,shade(co,.82));rect(g,0,y,24,1,shade(co,1.1))}
 }else if(type==='cave'){
  rect(g,0,0,24,24,['#65645c','#626058','#706d65','#6c6860','#737067','#66645c'][v%6]);for(let i=0;i<10;i++)rect(g,n(i,3)*22,n(i,5)*23,1+(i%3),1,i%2?'#514e49':'#858176');
 }else if(type==='water'){
  rect(g,0,0,24,24,['#5b8388','#568086','#60888d','#61878a','#577f85','#62878a'][v%6]);for(let i=0;i<5;i++){const x=n(i,3)*20,y=n(i,4)*22;rect(g,x,y,4+i%5,1,i%2?'#719a9d':'#496d75')}
 }else rect(g,0,0,24,24,'#6d705c');
 tiles.set(key,c);return c;
}
function roomWallDetail(g,map){const wall=map.theme?.wall||'#77675c';for(const tx of [5,13,23]){const x=tx*TILE,y=58;windowArt(g,x-15,y-32,30,29);rect(g,x-19,y-2,38,3,shade(wall,.6));rect(g,x-17,y-33,34,2,'#66513d');rect(g,x-15,y-30,2,26,'#bf9962');}
 for(const tx of [9,20]){const x=tx*TILE,y=58;rect(g,x-7,y-28,14,30,'#5d4332');poly(g,[[x-6,y-26],[x+6,y-26],[x+6,y-1],[x,y+4],[x-6,y-1]],map.theme?.rug||'#83594a');symbol(g,x,y-12,'shield','#c1a174');rect(g,x-9,y-30,18,2,'#b09262');}
 const x=map.w*TILE;rect(g,2*TILE,4*TILE-3,x-4*TILE,5,shade(wall,.59));rect(g,2*TILE,4*TILE+2,x-4*TILE,1,shade(wall,1.22));}
export function drawGround(g,map,cam,w,h,t){
 const sx=Math.max(0,Math.floor(cam.x/TILE)),sy=Math.max(0,Math.floor(cam.y/TILE));
 const ex=Math.min(map.w-1,Math.ceil((cam.x+w)/TILE)),ey=Math.min(map.h-1,Math.ceil((cam.y+h)/TILE));
 for(let y=sy;y<=ey;y++)for(let x=sx;x<=ex;x++){
  const type=map.ground[y][x],v=Math.floor(noise(x,y,6)*6);g.drawImage(tileTexture(type,v,map.theme),x*TILE,y*TILE);
  if(type==='rug'){const edges=[[0,-1],[0,1],[-1,0],[1,0]];for(let k=0;k<4;k++){const [dx,dy]=edges[k];if(map.ground[y+dy]?.[x+dx]==='rug')continue;const a=x*TILE,b=y*TILE;rect(g,a+(k===3?21:0),b+(k===1?21:0),k<2?24:3,k<2?3:24,'#a78b61');rect(g,a+(k===3?22:k===2?1:0),b+(k===1?22:k===0?1:0),k<2?24:1,k<2?1:24,'#554533');}}
  if(type==='stone'&&map.kind==='world'){
    // Feather the hard tile boundary with irregular grassy notches along the actual stone path.
    const edges=[[0,-1],[0,1],[-1,0],[1,0]];for(let k=0;k<4;k++){const [dx,dy]=edges[k];if(map.ground[y+dy]?.[x+dx]!=='grass')continue;for(let i=0;i<24;i+=2){const n=noise(x*29+i,y*19+k,52);const d=1+Math.floor(n*5);const xx=x*TILE+(k===2?0:k===3?24-d:i),yy=y*TILE+(k===0?0:k===1?24-d:i);rect(g,xx,yy,k<2?2:d,k<2?d:2,'#57834a');if(n>.6)rect(g,xx+(k<2?0:d-1),yy+(k<2?d-1:0),1,1,'#719653')}}
  }
  if(type==='grass'){
   // Fine tufts at path edges blend the tile boundaries into terrain.
   const adjacent=[[0,-1],[0,1],[-1,0],[1,0]].some(([dx,dy])=>map.ground[y+dy]?.[x+dx]==='stone');if(adjacent){for(let i=0;i<7;i++){const dx=noise(x*8+i,y,32)*22,dy=noise(x*8+i,y,33)*22;rect(g,x*TILE+dx,y*TILE+dy,1,3,'#416b3a');rect(g,x*TILE+dx+1,y*TILE+dy-1,1,2,'#70a057')}}
  }
  if(type==='water'&&noise(x,y,13)>.7){const a=Math.floor(t/280+x)%16;rect(g,x*TILE+a,y*TILE+11,5,1,'#7c9da0')}
 }
 if(map.kind==='room')roomWallDetail(g,map);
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
 if(spriteBuilding(g,o))return;
 const {x,y,w,h}=o,base=y+h,roof=o.roof||'#796856',stone=o.castle||['bank','treasury'].includes(o.id);
 rect(g,x+4,base-3,w+6,10,'#44513d80');
 const wallY=y+h*.47,wallH=base-wallY;
 rect(g,x+4,wallY,w-8,wallH,'#463e33');rect(g,x+7,wallY+1,w-14,wallH-4,stone?'#7e827b':'#b6a17e');
 for(let yy=wallY+3;yy<base-4;yy+=9){if(stone){for(let xx=x+8-((yy|0)%11);xx<x+w-8;xx+=15){rect(g,Math.max(x+7,xx),yy,Math.min(14,x+w-7-xx),8,(xx+yy)%3?'#96928a':'#827f78');rect(g,Math.max(x+7,xx),yy,Math.min(12,x+w-7-xx),1,'#a7a197')}}else{if(yy>base-22)rect(g,x+7,yy,w-14,1,'#918165');else for(let xx=x+8;xx<x+w-9;xx+=5){const n=noise(xx,yy,18);if(n>.57)rect(g,xx,yy,3,1,n>.86?'#c6af88':'#aa9473')}}}
 if(!stone){for(let xx=x+12;xx<x+w-10;xx+=36){rect(g,xx,wallY,5,wallH-4,'#594636');rect(g,xx+1,wallY+3,1,wallH-9,'#81664b')};rect(g,x+5,wallY+7,w-10,5,'#66513f');rect(g,x+5,base-10,w-10,5,'#615041')}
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
 const size=76+(o.variant??.3)*24;ellipse(g,o.x+4,o.y-1,size*.28,9,'#304b2c65');if(atlasArt(g,'tree',o.x-size/2,o.y-size+2,size,size))return;
 const x=o.x,y=o.y,v=o.variant??.4,co=v>.55?'#4f7547':'#587c4b';
 ellipse(g,x+4,y+1,17,6,'#425b3e65');rect(g,x-4,y-24,8,24,'#544638');rect(g,x-2,y-23,3,20,'#8b6849');rect(g,x+2,y-14,3,8,'#65513c');
 const parts=[[-20,-26,17,14],[0,-33,21,18],[17,-24,17,15],[-9,-44,17,15],[8,-42,17,14]];
 for(const [dx,dy,rx,ry] of parts){const a=x+dx,b=y+dy;poly(g,[[a-rx,b-ry/2],[a-rx+5,b-ry],[a+rx-4,b-ry],[a+rx,b-ry/3],[a+rx,b+ry-4],[a+rx-5,b+ry],[a-rx+5,b+ry],[a-rx,b+ry-5]],shade(co,.68));poly(g,[[a-rx+2,b-ry/2],[a-rx+7,b-ry+2],[a+rx-5,b-ry+2],[a+rx-2,b-ry/3],[a+rx-3,b+ry-4],[a-rx+5,b+ry-2]],co);poly(g,[[a-rx+6,b-ry+4],[a+rx-7,b-ry+4],[a+rx-4,b-3],[a,b+3],[a-rx+5,b-2]],shade(co,1.13))}
 for(let i=0;i<9;i++){const dx=(noise(i,Math.floor(x),5)-.5)*39,dy=-20-noise(i,Math.floor(y),7)*25;rect(g,x+dx,y+dy,4,2,shade(co,i%2?1.22:.8))}
}
function shrub(g,o){const {x,y}=o;ellipse(g,x,y,9,3,'#3454347a');for(let i=0;i<7;i++){const k=i-3,dx=k*2.6,dy=-5-Math.round(noise(i,x|0,4)*6);const leaf=i%2?'#4c863e':'#5b923e';poly(g,[[x,y-1],[x+dx-3,y+dy+2],[x+dx-3,y+dy-2],[x+dx,y+dy-4],[x+dx+3,y+dy-2],[x+dx+2,y+dy+3]],'#365c33');poly(g,[[x+1,y-2],[x+dx-2,y+dy],[x+dx,y+dy-3],[x+dx+2,y+dy-1],[x+dx+1,y+dy+2]],leaf);rect(g,x+dx-1,y+dy-1,2,1,'#83a854')}}
function flowers(g,o){const {x,y}=o;for(let i=0;i<4;i++){const dx=(i%3)*6-6,dy=(i%2)*5,ht=7+Math.floor(noise(i,x|0,9)*7);line(g,x+dx,y+dy,x+dx+1,y+dy-ht,'#376c35');poly(g,[[x+dx,y+dy-2],[x+dx-5,y+dy-6],[x+dx-4,y+dy-8],[x+dx+1,y+dy-5]],'#52883c');poly(g,[[x+dx+1,y+dy-4],[x+dx+5,y+dy-9],[x+dx+6,y+dy-7]],'#6d9744');const c=['#d2b24f','#ae74a2','#d7ccb0','#bc7d67'][Math.floor((o.variant||.3)*4)];const px=x+dx+1,py=y+dy-ht;ellipse(g,px,py,3.5,3.5,shade(c,.7));rect(g,px-3,py-1,7,3,c);rect(g,px-1,py-3,3,7,c);rect(g,px-1,py-1,3,3,'#9c7540');rect(g,px,py-2,1,1,'#ebc76f')}}
function barrel(g,x,y){ellipse(g,x+1,y+1,11,4,'#3f473b60');rect(g,x-9,y-24,18,24,'#594737');rect(g,x-7,y-23,14,21,'#9a7651');for(let i=-6;i<=6;i+=4)rect(g,x+i,y-23,1,21,'#705339');ellipse(g,x,y-23,10,4,'#5c4a3b');ellipse(g,x,y-23,8,3,'#b49a76');rect(g,x-9,y-17,18,3,'#66635b');rect(g,x-9,y-6,18,3,'#66635b')}
function crate(g,x,y,w=20){rect(g,x,y-18,w,18,'#65513d');rect(g,x+2,y-16,w-4,14,'#a1845d');line(g,x+3,y-15,x+w-4,y-3,'#6e553d',3);line(g,x+w-4,y-15,x+3,y-3,'#6e553d',3);rect(g,x,y-18,w,2,'#bd9a70')}
function rock(g,o){const {x,y}=o;poly(g,[[x-17,y],[x-20,y-9],[x-13,y-18],[x+4,y-21],[x+17,y-11],[x+17,y]],'#595b57');poly(g,[[x-15,y-3],[x-17,y-10],[x-10,y-16],[x+3,y-19],[x+13,y-11],[x+11,y-3]],'#868880');poly(g,[[x-13,y-8],[x-9,y-16],[x+2,y-18],[x+4,y-10]],'#9b9a8f')}
function portal(g,o){const {x,y,w,h}=o,base=y+h,px=x+w/2;rect(g,x+2,y+12,w-4,h-5,'#65715d');rect(g,x+7,y+16,12,h-9,'#918e79');rect(g,x+w-19,y+16,12,h-9,'#918e79');rect(g,x+7,y+13,w-14,10,'#555b50');for(let j=0;j<5;j++){rect(g,x+8+j*(w-16)/5,y+14,(w-16)/5-1,8,'#8b8a78')}sign(g,px,y+8,o.sign);rect(g,px-16,base-3,32,4,'#b1a389')}
function well(g,o){const x=o.x,y=o.y;ellipse(g,x,y,24,7,'#30452e60');if(atlasArt(g,'well',x-23,y-55,46,55))return;ellipse(g,x+7,y+4,25,8,'#5d6a4e88');rect(g,x-16,y-19,35,19,'#777970');for(let yy=y-18;yy<y;yy+=6){for(let xx=x-15;xx<x+18;xx+=8)rect(g,xx,yy,7,5,'#96988d')}ellipse(g,x+2,y-20,19,8,'#5b605b');ellipse(g,x+2,y-20,14,5,'#536c70');rect(g,x-18,y-48,4,29,'#6b5140');rect(g,x+18,y-48,4,29,'#6b5140');rect(g,x-21,y-50,46,5,'#76583f');rect(g,x+1,y-45,2,24,'#b4a47f')}
function stall(g,o){ellipse(g,o.x,o.y,42,10,'#30452e55');if(atlasArt(g,'stall',o.x-42,o.y-69,84,69))return;crate(g,o.x-21,o.y,40)}
function fence(g,o){for(let x=o.x;x<o.x+o.w;x+=12){rect(g,x,o.y-15,4,16,'#674b32');rect(g,x+1,o.y-14,1,11,'#a18257')}rect(g,o.x,o.y-12,o.w,3,'#775737');rect(g,o.x,o.y-5,o.w,3,'#775737')}
function furniture(g,o){
 if(furnitureArt(g,o))return;
 const {x,y,w}=o,k=o.furniture;
 if(k==='bed'){rect(g,x,y-30,w,30,'#5b4634');rect(g,x+4,y-27,w-8,23,'#aab0a0');rect(g,x+9,y-25,w-20,8,'#d2c6ad');rect(g,x+4,y-14,w-8,11,'#858d73');rect(g,x,y-3,w,4,'#73563e')}
 else if(k==='workbench'){rect(g,x+5,y-13,6,16,'#594532');rect(g,x+w-10,y-13,6,16,'#594532');rect(g,x,y-28,w,19,'#825c38');for(let i=0;i<7;i++)rect(g,x+2,y-27+i*2,w-4,1,'#aa8151');rect(g,x,y-9,w,5,'#594531');for(let i=0;i<4;i++){rect(g,x+7+i*12,y-24,11,6,'#bd9662');rect(g,x+8+i*12,y-23,8,1,'#e0b37b')}rect(g,x+w-18,y-30,3,18,'#9d754e');rect(g,x+w-22,y-31,11,5,'#666663')}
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
export function drawPerson(g,x,y,outfit='#795b4a',dir='down',walk=false,t=0,variant=0,id=''){
 if(characterArt(g,x,y,outfit,dir,walk,t,id))return;
 const cycle=walk?Math.sin(t/95):0,step=Math.round(cycle*3),bob=walk?Math.round(Math.abs(cycle)):0;
 x=Math.round(x);y=Math.round(y);
 const skin=['#cda581','#b38b69','#d4b18b','#a97a58'][variant%4],hair=['#47382c','#61503d','#91744c','#544f49'][variant%4];
 const dark='#35332c', hi=shade(outfit,1.22),lo=shade(outfit,.72),cloth=shade(outfit,.92);
 const back=dir==='up',side=dir==='left'||dir==='right',f=dir==='left'?-1:1;
 const P=(pts,c)=>poly(g,pts.map(([a,b])=>[x+a,y+b-bob]),c),R=(a,b,w,h,c)=>rect(g,x+a,y+b-bob,w,h,c);
 ellipse(g,x+1,y+1,9,3.8,'#253a2c80');
 // Boots and knees are tapered instead of using square legs. Alternating upper arms and knees swing.
 for(const i of (side?[1,-1]:[-1,1])){const dx=side?i*2:i*3.6,dy=i*step;P([[dx-3,-16],[dx+2,-16],[dx+3,-8+dy],[dx+2,-2+dy],[dx-3,-2+dy],[dx-3,-8+dy]],dark);P([[dx-2,-15],[dx+1,-15],[dx+2,-8+dy],[dx-1,-6+dy],[dx-2,-8+dy]],shade(outfit,.55));P([[dx-3,-7+dy],[dx+2,-7+dy],[dx+2,-3+dy],[dx+4*(side?f:1),-2+dy],[dx+3*(side?f:1),dy],[dx-3,dy]],'#403a2c');R(dx-2,-6+dy,2,3,'#695849')}
 // Tunic silhouette, tunic hem, shoulder and arm shadows.
 const shoulder=side?6:8;
 P([[-shoulder,-29],[-5,-32],[4,-32],[shoulder,-29],[shoulder-1,-24],[5,-21],[6,-14],[0,-12],[-7,-14],[-5,-22]],dark);
 P([[-shoulder+1,-29],[-4,-31],[4,-31],[shoulder-1,-28],[4,-23],[5,-15],[0,-13],[-5,-15],[-4,-23]],cloth);
 P([[-shoulder+2,-28],[-3,-30],[-2,-22],[-4,-16],[-5,-16],[-4,-24]],hi);
 P([[4,-30],[shoulder-1,-28],[4,-22],[5,-15],[1,-14],[2,-22]],lo);
 for(const i of [-1,1]){const a=side?i*4:i*7,dy=Math.round(-step*i*.6);P([[a-2,-29],[a+2,-29],[a+3,-24+dy],[a+1,-18+dy],[a-3,-18+dy],[a-3,-24+dy]],dark);P([[a-1,-28],[a+2,-28],[a+2,-24+dy],[a+1,-20+dy],[a-2,-20+dy]],i<0?hi:lo);R(a-2,-20+dy,4,3,skin);R(a-1,-19+dy,2,2,shade(skin,1.12))}
 R(-5,-18,10,2,'#554530');if(!back)R(side?f*3-1:-1,-18,3,2,'#bda36a');
 // Neck, hair, facial angles and highlight pixels.
 R(-2,-34,4,5,shade(skin,.83));
 P([[-5,-42],[-1,-44],[4,-43],[6,-40],[6,-35],[3,-32],[-3,-32],[-6,-36],[-6,-40]],dark);
 if(back){P([[-5,-41],[0,-43],[4,-42],[5,-39],[5,-35],[2,-33],[-4,-34],[-5,-37]],hair);R(-3,-40,4,2,shade(hair,1.25));R(-4,-37,2,3,shade(hair,.78));}
 else if(side){P([[-5,-40],[-1,-42],[4,-41],[5,-36],[3,-33],[-2,-33],[-5,-36]],skin);P([[-5,-42],[2,-43],[5,-40],[1,-39],[-1,-36],[-4,-35],[-5,-37]],hair);R(f*3-1,-38,1,1,dark);R(f*5-1,-36,2,2,skin);R(f*3-1,-34,2,1,shade(skin,.77))}
 else {P([[-5,-40],[-2,-42],[3,-42],[5,-39],[5,-35],[2,-33],[-2,-33],[-5,-36]],skin);P([[-5,-41],[-2,-43],[3,-43],[5,-41],[5,-39],[1,-40],[-2,-39],[-4,-37],[-5,-37]],hair);R(-4,-40,1,2,shade(hair,1.3));R(-3,-37,1,1,dark);R(2,-37,1,1,dark);R(-1,-36,2,1,shade(skin,1.12));R(-1,-34,2,1,shade(skin,.78));}
 if(!back){P([[-4,-31],[0,-29],[4,-31],[3,-27],[0,-26],[-3,-27]],shade(outfit,1.32));}
 else{P([[-5,-30],[4,-30],[4,-24],[0,-22],[-4,-25]],shade(outfit,1.12));}
 if(variant===2){P([[-8,-42],[-5,-44],[-2,-48],[2,-48],[5,-44],[8,-42],[6,-40],[-6,-40]],'#65583c');P([[-6,-43],[-3,-44],[-2,-47],[1,-47],[4,-44],[6,-43]],'#ad9862');R(-5,-42,10,1,'#c2aa70')}
 if(variant===0){ // shoulder satchel and neck scarf for the adventurer.
  if(back){P([[-4,-29],[4,-29],[5,-25],[5,-20],[-4,-20],[-5,-24]],'#604a35');R(-3,-28,6,2,'#9b784c');R(-3,-24,6,1,'#b28a55')}
  else{line(g,x-4,y-30-bob,x+4,y-18-bob,'#98764b',1.2);R(3,-20,4,5,'#604832');R(3,-20,4,1,'#b68b5b')}
 }
}
export function drawPet(g,x,y,t,walking=false){const a=walking?Math.floor(t/150)%2:0;ellipse(g,x,y,8,3,'#3f493a55');poly(g,[[x-9,y-4],[x-13,y-8],[x-5,y-8],[x-4,y-12],[x+6,y-13],[x+9,y-7],[x+5,y-2],[x-5,y-2]],'#486649');rect(g,x-5,y-10,11,7,'#739164');rect(g,x+2,y-16,7,8,'#769968');rect(g,x+5,y-13,5,4,'#9fae75');rect(g,x+6,y-14,2,2,'#3b4735');poly(g,[[x-2,y-10],[x-9,y-19+a],[x-10,y-10],[x-6,y-7]],'#829a78');poly(g,[[x+1,y-14],[x+3,y-20],[x+5,y-15]],'#c4b68d');rect(g,x-4,y-3,3,3,'#496348');rect(g,x+4,y-3,3,3,'#496348')}
export function drawMarker(g,x,y,t,locked=false){
 const yy=y-48+(Math.floor(t/320)%2)*2;rect(g,x-4,yy-2,8,15,'#483d33');rect(g,x-1,yy,3,8,locked?'#a7a091':'#e3c479');rect(g,x-1,yy+10,3,3,locked?'#a7a091':'#e3c479');
}
export function drawObject(g,o,t,flag=false){
 switch(o.kind){case'building':building(g,o);break;case'portal':portal(g,o);break;case'tree':tree(g,o);break;case'shrub':shrub(g,o);break;case'flowers':flowers(g,o);break;case'barrel':barrel(g,o.x,o.y);break;case'crate':crate(g,o.x-10,o.y);break;case'rock':rock(g,o);break;case'well':well(g,o);break;case'stall':stall(g,o);break;case'fence':fence(g,o);break;case'furniture':furniture(g,o);break;case'pet':drawPet(g,o.x,o.y,t);break;case'resource':resource(g,o,t,flag);break;case'npc':drawPerson(g,o.x,o.y,o.outfit,'down',false,t,(o.id.length+o.name.length)%4,o.id);if(flag)drawMarker(g,o.x,o.y,t);break;case'exit':rect(g,o.x-14,o.y-5,28,7,'#78654b');symbol(g,o.x,o.y-9,'home','#d0bea0');break;}
}
