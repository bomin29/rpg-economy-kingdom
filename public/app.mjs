import {ROOMS,ROOM_LESSONS,roomSpots,roomGoalId} from './first-person.mjs';
import {portraitKey} from './pixel-art.mjs';
import {PROLOGUE,newPrologue,prologueState,prologueActive,prologueGoal,prologueDialogue} from './prologue.mjs';
import {createPixelGame} from './pixel-engine.mjs';
import {PLACES,INTRO_PLACES,buildMap,TILE} from './pixel-maps.mjs';
import {JOURNEY,journeyStep,isUnlocked,TALK_STEP,phaseName,dailyUnlocked,cooperativeUnlocked} from './journey.mjs';
import {GOODS,REGIONS,FOREIGN,initAdventure} from './adventure.mjs';
import {BUILDINGS,buildingQuiz,ROLE,ROLES,RAID,newKingdom,createPlayer,apply,userView,day} from './rules.mjs';
const $=s=>document.querySelector(s), app=$('#app'), dialog=$('#modal'), mb=$('#modal-body');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=x=>Number(x||0).toLocaleString('ko-KR'), gold=x=>n(x)+' G', amount=x=>(x>0?'+':'')+n(x)+' G';
const secret=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
const attr=x=>esc(JSON.stringify(x)); const button=(label,a,style="secondary")=>`<button type="button" class="${style}" data-act="${attr(a)}">${esc(label)}</button>`;
const btn=(label,nav,style="secondary")=>`<button class="${style}" data-nav="${esc(nav)}">${esc(label)}</button>`;
const field=(name,label,value='',type='text',extra='')=>`<div class="field"><label for="${name}-${fieldSeq}">${esc(label)}</label><input id="${name}-${fieldSeq++}" name="${name}" type="${type}" value="${esc(value)}" required ${extra}></div>`;
let fieldSeq=0;
const select=(name,label,options,chosen)=>`<div class="field"><label for="${name}-${fieldSeq}">${esc(label)}</label><select id="${name}-${fieldSeq++}" name="${name}" required>${options.map(([v,t])=>`<option value="${esc(v)}" ${String(v)===String(chosen)?'selected':''}>${esc(t)}</option>`).join('')}</select></div>`;
const textarea=(name,label)=>`<div class="field"><label for="${name}-${fieldSeq}">${esc(label)}</label><textarea id="${name}-${fieldSeq++}" name="${name}" required maxlength="180"></textarea></div>`;
const form=(type,fields,label='신청하기',extra={})=>`<form class="form" data-form="${type}" data-extra="${attr(extra)}">${fields}<button class="primary" type="submit">${esc(label)}</button></form>`;
const box=(title,body,extra='')=>`<section class="card stack ${extra}"><h3>${esc(title)}</h3>${body}</section>`;
const section=(title,body,action='')=>`<section class="section"><div class="section-title"><h2>${esc(title)}</h2>${action}</div>${body}</section>`;
const empty=t=>`<div class="empty">${esc(t)}</div>`;
const pill=(text,style='')=>`<span class="pill ${style}">${esc(text)}</span>`;
const metric=(label,value,sub='')=>`<div class="metric"><small>${esc(label)}</small><strong>${esc(value)}</strong>${sub?`<span class="small">${esc(sub)}</span>`:''}</div>`;
const row=(a,b)=>`<div class="list-row"><div>${a}</div><div class="actions">${b}</div></div>`;
const header=(icon,title,desc)=>`<div class="page-heading"><div class="row"><span class="symbol">${icon}</span><div><h1>${esc(title)}</h1><p class="muted">${esc(desc)}</p></div></div><button class="ghost" data-nav="home">왕국 광장</button></div>`;
const progress=(v,max,style='')=>`<div class="progress ${style}" role="progressbar" aria-label="진행률" aria-valuenow="${Math.max(0,Math.min(100,Math.round(v/max*100)))}"><span style="width:${Math.max(0,Math.min(100,v/max*100))}%"></span></div>`;
const time=t=>new Date(t).toLocaleDateString('ko-KR',{month:'short',day:'numeric',timeZone:'Asia/Seoul'});
let authMode='join', session=null, view=null, demo=null, actor='teacher', screen='home', busy=false, pendingGate=null, toastTimer, syncTimer;
const stageName={1:'기초 왕국',2:'금융 길드',3:'세계 무역'};
const names=()=>view.players.map(p=>[p.id,p.name??'모험가']);
const pname=id=>view.players.find(p=>p.id===id)?.name??'모험가';
const is=role=>view.teacher||view.me?.role===role;
const can=id=>view.stage>=BUILDINGS.find(b=>b.id===id)?.stage;
function showToast(msg,error=false){const el=$('#toast');el.textContent=msg;el.className='show'+(error?' error-toast':'');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.className='',3800)}
function modal(title,body){mb.innerHTML=`<div class="modal-head"><h2 id="modal-title">${esc(title)}</h2><button type="button" data-close aria-label="닫기">×</button></div>${body}`;if(!dialog.open)dialog.showModal()}
function close(){pendingGate=null;npcActivity=null;dialog.classList.remove('pixel-panel');dialog.close()}
function codeModal(title,code){modal(title,`<p>이 코드를 따로 보관하세요. 다른 기기에서도 코드를 입력하면 같은 기록에 접속할 수 있습니다.</p><div class="record">${esc(code)}</div><button class="primary" data-copy="${esc(code)}">코드 복사</button><p class="notice">이 코드는 개인 열쇠입니다. 교사 코드는 학생에게 공유하지 말고, 학생 코드는 해당 학생에게만 전달해 주세요. 분실 시 교사가 모험가 코드를 재발급할 수 있습니다.</p>`)}
async function request(payload){const r=await fetch('/api/kingdom',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});let data;try{data=await r.json()}catch{throw Error('저장 서버가 연결되지 않았어요. Netlify Functions가 배포되었는지 확인해 주세요.')}if(!r.ok)throw Error(data.error||'서버 연결에 실패했어요.');return data}
function saveDemo(){localStorage.setItem('rpg-demo-v1',JSON.stringify(demo))}
function startDemo(){destroyPixel();try{demo=JSON.parse(localStorage.getItem('rpg-demo-v1'))}catch{}if(!demo||demo.schema!==1){demo=newKingdom('햇살 왕국','DEMO');demo.stage=3;demo.treasury=180;const p=createPlayer(demo,'하늘');p.role='citizen';const m=createPlayer(demo,'별빛');m.role='merchant';createPlayer(demo,'초록').role='audit';saveDemo()}initAdventure(demo);demo.stage=3;actor=demo.players[0]?.id||'teacher';session={demo:true};view=userView(demo,actor);screen='home';render()}
async function login(code,token){destroyPixel();const r=await request({type:'view',code,token});session={code,token};sessionStorage.setItem('rpg-session-v1',JSON.stringify(session));view=r.view;screen='home';render();schedule()}
async function create(name){destroyPixel();const token=secret(),r=await request({type:'create',name,token});session={code:r.code,token};sessionStorage.setItem('rpg-session-v1',JSON.stringify(session));view=r.view;screen='home';render();schedule();codeModal('교사 접속 코드 발급 완료',r.code+'.'+token)}
function schedule(){clearInterval(syncTimer);syncTimer=setInterval(async()=>{if(!session||session.demo||busy||document.hidden||dialog.open||document.activeElement?.matches('input,select,textarea'))return;try{const r=await request({...session,type:'view'});if(r.view.revision!==view.revision){view=r.view;render()}}catch{}},12000)}
async function act(a,{quiet=false}={}){
 if(busy)return false;const previousJourney=journeyStep(view?.me);busy=true;try{
  if(session.demo){const copy=structuredClone(demo);try{if(a.type==='addPlayer'){if(actor!=='teacher')throw Error('교사만 등록할 수 있어요.');createPlayer(demo,a.name);demo.revision++;}else if(a.type==='resetCode'){throw Error('체험 모드에서는 접속 코드를 발급하지 않아요.')}else apply(demo,actor,a);initAdventure(demo);saveDemo();view=userView(demo,actor)}catch(e){demo=copy;throw e}}
  else {const r=await request({...session,type:'action',opId:crypto.randomUUID(),action:a});view=r.view}
  render();if(['advFeed','advList'].includes(a.type)&&journeyStep(view?.me)>previousJourney){close();renderRoom();showToast('새 모험: '+JOURNEY[journeyStep(view.me)].title);}else if(!quiet)showToast('활동이 기록되었습니다.');return true
 }catch(e){if(!quiet)showToast(e.message||'처리하지 못했어요.',true);else throw e;return false}finally{busy=false}
}
async function refresh(){if(session.demo){showToast('체험 기록이 저장되어 있습니다.');return}if(busy)return;try{view=(await request({...session,type:'view'})).view;render();showToast('최신 기록을 불러왔어요.')}catch(e){showToast(e.message,true)}}
async function go(id){
 if(dialog.open&&npcActivity){close();if(id==='home')return;}
 if(screen==='home'&&pixelGame&&!view.teacher&&['bag','records'].includes(id)){openNPCActivity(id==='records'?'journal':id);return;}
 if(!pages[id]||id==='admin'&&!view.teacher)return;
 if(pixelGame&&!view.teacher&&(ROOMS[id]||REGIONS[id])){if(stageAllowed(id))followGoal(id);else showToast('현재 모험부터 완료해 주세요.',true);return;}
 const b=BUILDINGS.find(x=>x.id===id);
 if(b&&view.stage<b.stage){showToast('교사가 운영 단계를 변경하면 입장할 수 있어요.',true);return;}
 if(b&&!view.teacher&&!view.me.unlocked.includes(id)){try{if(!await act({type:'advVisit',id},{quiet:true}))return}catch(e){showToast(e.message,true);return}}
 if(id!=='home')stopMovement();screen=id;render();window.scrollTo(0,0);
}
function quiz(){const b=buildingQuiz(pendingGate,view.raid);modal('핵심 확인 퀴즈',`<div class="row">${pill(b.name)}${pill(view.me.unlocked.includes(b.id)?'복습':'정답 +5 XP','gold')}</div><h3>${esc(b.q)}</h3><div class="answers">${b.opts.map((x,i)=>`<button type="button" data-answer="${i}">${esc(x)}</button>`).join('')}</div><p class="error hide" id="quiz-error"></p>`)}
const navItems=[{id:'home',name:'왕국 광장',icon:'🏡'},...BUILDINGS.map(b=>({...b,name:b.name})),{id:'bag',name:'나의 가방',icon:'🎒'},{id:'records',name:'활동 기록',icon:'📖'}];
function authRender(){app.innerHTML=`<main class="auth"><section class="auth-left"><div class="brand"><span class="brand-mark">♜</span> 우리 반 RPG 경제 왕국</div><div class="auth-title"><span class="pill gold">함께 지키는 우리 마을</span><h1>드래곤과 함께<br>나만의 모험을!</h1><p>숲을 탐험하고, 상점을 운영하며, 드래곤을 키우는 우리 반 경제 왕국.</p></div><div class="landscape" aria-hidden="true"><span class="big-building">🏪</span><span class="big-building mid">🏰</span><span class="big-building end">🏦</span></div></section><section class="auth-main"><div class="auth-box"><div><h1>왕국에 오신 것을 환영해요!</h1><p class="muted">회원가입 없이 접속 코드로 이용할 수 있어요.</p></div><div class="auth-switch"><button class="${authMode==='join'?'active':''}" data-auth-tab="join">왕국 입장</button><button class="${authMode==='create'?'active':''}" data-auth-tab="create">새 왕국 만들기</button></div><div class="card stack">${authMode==='create'?form('create',field('name','왕국 이름','','text','maxlength="35" placeholder="예: 햇살 왕국"'),'왕국 개국하기'):form('join',field('access','개인 접속 코드','','text','placeholder="왕국코드.개인코드" autocomplete="off" spellcheck="false"'),'입장하기')}<p class="small">${authMode==='create'?'교사 전용 접속 코드가 발급됩니다. 이후 모험가 별명과 학생 접속 코드를 만들 수 있습니다.':'교사와 모험가 모두 발급받은 코드를 입력하세요.'}</p></div><button class="ghost" data-demo>🧭 체험 왕국 둘러보기</button><p class="small">체험 기록은 이 브라우저에서만 저장됩니다. 실제 학급 운영 기록과 분리됩니다. 실제 기록은 서버에 저장됩니다.</p></div></section></main>`}
function navButton(item){const locked=item.stage&&view.stage<item.stage;return `<button class="${screen===item.id?'active ':''}${locked?'locked':''}" data-nav="${item.id}"><span class="icon">${item.icon}</span>${esc(item.name)}${locked?' 🔒':''}</button>`}
function shell(content){const items=[...navItems.filter(i=>view.teacher?i.id!=='bag':true),...(view.teacher?[{id:'admin',name:'교사 운영실',icon:'⚙️'}]:[])];app.innerHTML=`<div class="shell"><aside class="sidebar"><div class="brand"><span class="brand-mark">♜</span><span>경제 왕국<br><small class="small" style="color:#c0d5c0">우리 반 RPG</small></span></div><div><div class="caption">왕국 탐험</div><nav class="nav">${items.map(navButton).join('')}</nav></div><div class="sidebar-bottom"><p class="small" style="color:#b6cbbb;margin-bottom:9px">${esc(view.name)} · ${view.teacher?'교사':esc(ROLE[view.me.role])}</p><button class="ghost" data-logout>왕국 나가기</button></div></aside><main class="content"><div class="topbar"><div class="brand"><span class="brand-mark">♜</span><span>${esc(view.name)}</span></div><div class="row"><span class="status ${session.demo?'demo':''}">${session.demo?'체험 모드':'서버 저장'}</span>${view.teacher?pill('교사','gold'):pill('Lv. '+(1+Math.floor(view.me.xp/100))+' '+view.me.name,'gold')}${session.demo?`<div class="demo-switch"><select id="demo-actor" aria-label="체험 시점"><option value="teacher" ${actor==='teacher'?'selected':''}>교사 시점</option>${demo.players.map(p=>`<option value="${p.id}" ${actor===p.id?'selected':''}>${esc(p.name)} 시점</option>`).join('')}</select></div>`:''}<button class="ghost" data-refresh title="최신 기록 불러오기">새로고침</button></div></div><div class="wrap">${content}</div></main></div><nav class="mobile-nav">${items.map(i=>`<button data-nav="${i.id}" class="${screen===i.id?'active':''}">${i.icon} ${esc(i.name)}</button>`).join('')}<button data-logout>나가기</button></nav>`}
function home(){
 const v=view,p=v.me,lv=p?1+Math.floor(p.xp/100):null;
 const title=p?(lv>=5?'왕국 수호자':lv>=3?'숙련 모험가':'새내기 모험가'):'왕국 관리자';
 const stats=v.teacher?[metric('왕국 모험가',n(v.players.length)+'명'),metric('국고',gold(v.treasury)),metric('시중 골드',gold(v.circulation)),metric('승인 대기',n(v.claims.filter(x=>x.status==='대기').length+v.requests.filter(x=>x.status==='대기').length+v.loans.filter(x=>x.status==='대기').length)+'건')]:[metric('보유 골드',gold(p.gold),'내가 사용 가능한 골드'),metric('경험치',n(p.xp)+' XP','다음 레벨까지 '+(100-p.xp%100)+' XP'),metric('예금',gold(p.savings)),metric('대출 상환 잔액',gold(p.debt))];
 return `<div class="hero"><div>${pill(stageName[v.stage])}<h1>${esc(v.name)}에 오신 것을 환영해요!</h1><p>${v.teacher?'모험가들과 함께 운영하는 경제 왕국':esc(p.name)+' · '+esc(ROLE[p.role])+' · '+title}</p>${p?`<div class="row" style="margin-top:12px"><span class="badge-level">Lv. ${lv}</span><span>${p.xp%100} / 100 XP</span></div><div style="max-width:220px;margin-top:7px">${progress(p.xp%100,100,'gold')}</div>`:''}</div><div class="hero-art" aria-hidden="true"><span>🌳</span>🏰<span>🌲</span></div></div>
 <div class="section stat-grid">${stats.join('')}</div>
 <div class="section treasury-card"><div class="row between"><div><span class="small">왕국 발전 게이지</span><div><strong class="coin">${gold(v.treasury)}</strong> <span class="muted">/ ${gold(v.settings.goal)}</span></div></div><div>${pill(Math.min(100,Math.round(v.treasury/v.settings.goal*100))+'%','gold')}</div></div>${progress(v.treasury,v.settings.goal,'gold')}<div class="row between"><p>${v.treasury>=v.settings.goal?'🎉 공동 목표를 달성했어요!':'🎉 공동 목표: '+esc(v.settings.festival)}</p>${btn('국고 보기','treasury')}</div></div>
 ${section('왕국 탐험',`<div class="map">${BUILDINGS.map(b=>{const locked=v.stage<b.stage;return `<button class="building ${locked?'locked':''}" data-nav="${b.id}"><span class="mapbadge">${locked?'🔒 '+b.stage+'단계':p?.unlocked.includes(b.id)?'해금 완료':'입장'}</span><span class="scene">${b.icon}</span><span class="building-name">${esc(b.name)}</span><span class="small">${esc(b.role)} · ${stageName[b.stage]}</span></button>`}).join('')}</div>`,pill(v.stage+' / 3 단계'))}
 ${v.teacher?section('운영 바로가기',`<div class="grid">${box('모험가 등록 및 역할 배정',`<p class="muted">별명과 접속 코드를 관리합니다.</p>${btn('교사 운영실','admin','primary')}`)}${box('일일 퀘스트 승인',`<p class="muted">제출된 수행 기록을 확인합니다.</p>${btn('퀘스트 게시판','quests','primary')}`)}</div>`):section('오늘의 추천 활동',`<div class="card row between"><div class="row"><span class="quest-icon">📜</span><div><h3>오늘의 퀘스트</h3><p class="small">공공근로와 나의 1인 1역으로 골드와 XP를 얻어요.</p></div></div>${btn('퀘스트 시작','quests','primary')}</div>`)}`;
}
function quests(){let v=view,p=v.me;const list=v.quests.map(q=>{const c=p&&v.claims.find(c=>c.qid===q.id&&c.day===day()&&c.status!=='반려');return `<div class="card stack"><div class="row"><span class="quest-icon">${q.kind==='공공근로'?'🧹':'📜'}</span><div>${pill(q.kind)}<h3>${esc(q.name)}</h3></div></div><div class="row">${pill('+'+gold(q.gold),'gold')}${pill('+'+q.xp+' XP','blue')}</div>${v.teacher?button('삭제',{type:'removeQuest',id:q.id},'ghost'):c?`<button class="ghost" disabled>${esc(c.status)}</button>`:button('수행 완료 신청',{type:'claim',id:q.id},'primary')}</div>`}).join('');
return header('📜','퀘스트 게시판','가계 · 소득과 합리적 선택')+`<div class="info-strip">💰 승인된 보상에서 소득세 ${v.settings.incomeTax}%가 자동 납부됩니다. 공공근로는 모든 모험가가 참여할 수 있어요.</div>`+section('오늘의 퀘스트',`<div class="grid">${list||empty('등록된 퀘스트가 없어요.')}</div>`)+(v.teacher?section('퀘스트 관리',`<div class="grid">${box('수행 승인 대기',v.claims.filter(x=>x.status==='대기').map(c=>row(`<b>${esc(pname(c.pid))}</b><p class="small">${esc(c.name)} · ${gold(c.gold)} · ${c.xp} XP</p>`,button('승인',{type:'claimReview',id:c.id,ok:true},'primary')+button('반려',{type:'claimReview',id:c.id,ok:false},'ghost'))).join('')||empty('대기 중인 신청이 없어요.'))}${box('새 퀘스트',form('addQuest',field('name','퀘스트 이름')+'<div class="form-grid">'+field('gold','골드 보상',10,'number','min="0"')+field('xp','XP 보상',10,'number','min="0"')+'</div>'+select('kind','종류',[['일일 퀘스트','일일 퀘스트'],['공공근로','공공근로'],['성장 퀘스트','성장 퀘스트']]),'등록하기'))}</div>`):'')+section('수행 기록',table(['날짜','퀘스트','보상','상태'],v.claims.slice(0,70).map(c=>[esc(c.day),esc((v.teacher?pname(c.pid)+' · ':'')+c.name),gold(c.gold)+' / '+c.xp+' XP',pill(c.status,c.status==='승인'?'':'gold')])));
}
function table(head,rows){return rows.length?`<div class="card table-wrap"><table><thead><tr>${head.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:empty('아직 기록이 없어요.')}
function shop(){const v=view;return header('🏪','아이템 상점','기업 · 판매 수입과 이윤, 부가가치세')+`<div class="info-strip">🪙 기본 가격에 부가가치세 ${v.settings.vat}%가 추가됩니다. 현재 물가 지수 ${v.settings.priceIndex}%</div>`+section('판매 중인 아이템',`<div class="grid">${v.items.map(it=>{let price=Math.ceil(it.price*v.settings.priceIndex/100),t=Math.floor(price*v.settings.vat/100);return `<div class="card product"><div class="product-icon">${esc(it.icon)}</div><div class="row between"><h3>${esc(it.name)}</h3>${pill('재고 '+it.stock)}</div><p class="amount coin">${gold(price+t)}</p><p class="small">상품 ${gold(price)} + 세금 ${gold(t)}</p>${v.teacher?form('editItem','<div class="form-grid">'+field('price','가격',it.price,'number','min="1"')+field('stock','재고',it.stock,'number','min="0"')+'</div>','수정',{id:it.id}):it.stock?button('구매하기',{type:'buy',id:it.id},'primary'):'<button disabled class="ghost">품절</button>'}</div>`}).join('')}</div>`)+(is('merchant')?section('상인 길드 운영',`<div class="grid">${box('기업 장부',metric('기업 금고',gold(v.enterprise))+metric('과세 전 이윤',gold(v.enterpriseProfit))+button(v.teacher?'법인세 납부':'법인세 납부 승인 요청',{type:'corpTax'},'primary'))}${box('신규 상품',form('addItem',field('name','상품 이름')+'<div class="form-grid">'+field('price','판매가',30,'number','min="1"')+field('cost','비용',5,'number','min="0"')+field('stock','재고',10,'number','min="1"')+'</div>',v.teacher?'상품 등록':'등록 승인 요청'))}</div>`):'')}
function treasury(){const v=view,t=v.settings;return header('🏰','국세청 & 국고','정부 · 세금과 공공재, 학급 예산 투표')+`<div class="stat-grid">${metric('국고 잔액',gold(v.treasury))}${metric('소득세',t.incomeTax+'%')}${metric('부가가치세',t.vat+'%')}${metric('축제 목표',gold(t.goal))}</div>`+section('왕국 공동 목표',`<div class="card stack"><div class="row between"><h3>🎉 ${esc(t.festival)}</h3><strong>${gold(v.treasury)} / ${gold(t.goal)}</strong></div>${progress(v.treasury,t.goal,'gold')}${v.teacher&&v.treasury>=t.goal?button('왕국 축제 개최',{type:'festival'},'primary'):''}${v.festivalHistory.length?'<p class="small">지난 축제: '+esc(v.festivalHistory[0].name)+' · '+time(v.festivalHistory[0].at)+'</p>':''}</div>`)+section('예산안과 학급 투표',`<div class="list">${v.proposals.map(pr=>`<div class="card stack"><div class="row between"><h3>${esc(pr.title)}</h3>${pill(pr.status,pr.status==='투표 중'?'gold':'')}</div><p class="muted">${esc(pr.kind)} · ${gold(pr.amount)} · ${pr.audit?'감사 확인 완료':'감사 확인 대기'}</p><div class="row">${pill('찬성 '+pr.yes+'표')}${pill('반대 '+pr.no+'표','red')}</div>${progress(pr.yes,Math.max(1,pr.yes+pr.no))}${pr.status==='투표 중'?'<div class="actions">'+(!v.teacher&&!pr.voted?button('찬성',{type:'vote',id:pr.id,yes:true},'primary')+button('반대',{type:'vote',id:pr.id,yes:false},'ghost'):'')+((is('audit')&&!pr.audit)?button('감사 확인',{type:'audit',id:pr.id}):'')+(v.teacher?button('최종 집행',{type:'budget',id:pr.id,ok:true},'primary')+button('부결',{type:'budget',id:pr.id,ok:false},'ghost'):'')+'</div>':''}</div>`).join('')||empty('아직 제안된 예산안이 없어요.')}</div>`)+((is('tax')||is('audit'))?section('예산 제안 및 복지',`<div class="grid">${box('공공재 예산안',form('propose',field('title','예산안 이름')+field('amount','사용 예산',100,'number','min="1"'),'투표 열기',{kind:'공공재'}))}${v.players.length?box('기초 생활 지원 예산안',form('propose',field('title','지원 사유(교사용)','복지 지원')+select('pid','대상 별명',names())+field('amount','지원 골드',20,'number','min="1"'),'투표 열기',{kind:'복지'})):''}</div>`):'')+section('교실 환경',box('오염도 '+(v.pollution||0)+'%',progress(v.pollution||0,100,'gold')+'<p class=small>복구 부담금을 기록하면 모의 오염도를 5만큼 줄입니다. 실제 복구 활동과 함께 운영하세요.</p>'))+section('주간 국고 알림판',table(['날짜','수입·지출 내용','골드'],v.ledger.slice(0,100).map(l=>[time(l.at),esc(l.label),`<b class="${l.amount>=0?'positive':'negative'}">${amount(l.amount)}</b>`])));
}
function bank(){const v=view,p=v.me,t=v.settings;return header('🏦','왕국 은행','저축 · 대출 · 이자소득세')+`<div class="stat-grid">${metric('왕국 총 예금',gold(v.totalSavings))}${metric('예금 이자율',t.interest+'%','정산 시 적용')}${metric('대출 이자율',t.loanRate+'%')}${metric('이자소득세',t.interestTax+'%')}</div>`+(p?section('나의 통장',`<div class="grid">${box('예금 · '+gold(p.savings),form('deposit',field('amount','예금할 골드',10,'number','min="1"'),'예금하기'))}${box('예금 인출',form('withdraw',field('amount','인출할 골드',10,'number','min="1"'),'인출하기'))}${box('대출 신청',form('loan',field('amount','대출 골드',50,'number','min="1" max="5000"'),'승인 요청'))}${box('대출 상환 · '+gold(p.debt),form('repay',field('amount','상환할 골드',Math.max(1,p.debt),'number','min="1"'),'상환하기'))}</div>`):'')+(is('bank')?section('금고지기 업무',`<div class="grid">${box('대출 승인 대기',v.loans.filter(l=>l.status==='대기').map(l=>row(`<b>${esc(pname(l.pid))}</b><p>${gold(l.amount)}</p>`,button(v.teacher?'승인':'승인 요청',{type:'loanReview',id:l.id,ok:true},'primary')+(v.teacher?button('반려',{type:'loanReview',id:l.id,ok:false},'ghost'):''))).join('')||empty('대기 신청이 없어요.'))}${box('예금 이자 정산',`<p class="muted">정산일에 한 번 실행하세요. 이자에서 이자소득세가 공제되며 국고로 이동합니다.</p>${button(v.teacher?'이자 지급':'이자 지급 승인 요청',{type:'interest'},'primary')}`)}</div>`):'')+section('대출 기록',table(['날짜','신청','상환 예정액','상태'],v.loans.map(l=>[time(l.at),gold(l.amount),l.total?gold(l.total):'-',pill(l.status)])));
}
function fund(){const v=view;return header('🌱','길드 투자회사','왕국 발전 사업 투자 · 수익과 위험')+`<div class="notice">학습용 모의 골드 투자입니다. 원금 손실이 발생할 수 있으며 실제 돈은 사용하지 않습니다. 투자 수익 과세 ${v.settings.investmentTax}%</div>`+section('학급 사업',`<div class="grid">${v.projects.map(pr=>`<div class="card stack"><div class="row between"><h3>${esc(pr.title)}</h3>${pill(pr.open?'모집 중':'정산 완료',pr.open?'gold':'')}</div><p class="muted">${esc(pr.description)}</p>${metric('총 투자금',gold(pr.total))}${view.me?'<p>나의 투자 '+gold(pr.stakes.reduce((a,s)=>a+s.amount,0))+'</p>':''}${pr.open&&view.me?form('invest',field('amount','투자할 골드',10,'number','min="1"'),'투자하기',{id:pr.id}):''}${pr.open&&is('fund')?form('settle',field('percent','토론 결과 수익률(-100~100%)',10,'number','min="-100" max="100"'),v.teacher?'정산 실행':'정산 승인 요청',{id:pr.id}):''}${!pr.open?`<p>정산 수익률 <b>${pr.result}%</b></p>`:''}</div>`).join('')}</div>`)+(is('fund')?section('새 사업 만들기',box('아이디어 등록',form('addProject',field('title','사업 이름')+textarea('description','사업 설명'),v.teacher?'사업 등록':'등록 승인 요청'))):'')}
function trade(){const v=view,t=v.settings;return header('⚓','이세계 무역항','무역 · 환율 · 관세')+`<div class="stat-grid">${metric('환율','1 외국화 = '+gold(t.exchange))}${metric('관세율',t.tariff+'%')}</div>`+section('이웃 왕국 수입품',`<div class="grid">${v.imports.map(it=>{const price=it.foreign*t.exchange,tariff=Math.floor(price*t.tariff/100);return `<div class="card product"><div class="product-icon">📦</div><div class="row between"><h3>${esc(it.name)}</h3>${pill('재고 '+it.stock)}</div><p class="amount coin">${gold(price+tariff)}</p><p class="small">외국 가격 ${it.foreign} × 환율 ${t.exchange} + 관세 ${gold(tariff)}</p>${v.me&&it.stock?button('수입품 구매',{type:'importBuy',id:it.id},'primary'):''}</div>`}).join('')}</div>`)+(is('trade')?section('무역상 업무',box('새 수입품 등록',form('addImport',field('name','수입품 이름')+'<div class="form-grid">'+field('foreign','외국 화폐 가격',20,'number','min="1"')+field('stock','재고',10,'number','min="1"')+'</div>',v.teacher?'등록하기':'등록 승인 요청'))):'')}
function mint(){const v=view,t=v.settings;return header('🔮','왕실 조폐국','중앙은행 · 통화량과 물가 안정')+`<div class="stat-grid">${metric('시중 골드',gold(v.circulation))}${metric('왕국 총 예금',gold(v.totalSavings))}${metric('기준금리',t.baseRate+'%')}${metric('물가지수',t.priceIndex+'%')}</div>`+section('경제 현황',`<div class="card stack"><h3>골드 유통과 저축</h3><div class="row between"><span>시중 골드</span><b>${gold(v.circulation)}</b></div>${progress(v.circulation,Math.max(1,v.circulation+v.totalSavings))}<div class="row between"><span>예금</span><b>${gold(v.totalSavings)}</b></div>${progress(v.totalSavings,Math.max(1,v.circulation+v.totalSavings),'gold')}<p class="notice">물가 지수는 학급 토론과 시뮬레이션 정책에 따라 조정합니다. 실제 경제의 물가는 여러 요인이 함께 결정합니다.</p></div>`)+(is('mint')?section('대마법사 업무',`<div class="grid">${box('정책 조정',form('policy','<div class="form-grid">'+field('baseRate','기준금리(%)',t.baseRate,'number','min="0" max="50"')+field('priceIndex','물가 지수(%)',t.priceIndex,'number','min="1" max="300"')+field('exchange','환율',t.exchange,'number','min="1" max="100"')+field('tariff','관세율(%)',t.tariff,'number','min="0" max="50"')+'</div>',v.teacher?'정책 적용':'정책 승인 요청'))}${v.players.length?box('골드 발행',form('mint',select('pid','대상 모험가',names())+field('amount','발행 골드',20,'number','min="1"'),v.teacher?'골드 발행':'발행 승인 요청')):''}</div>`):'')}
function raid(){const v=view,r=v.raid,info=r&&RAID[r.kind];return header('🐉','보스 레이드','위기를 해결하기 위해 경제 주체들이 협력합니다.')+(r?`<div class="raid-card"><div>${pill(r.status,'gold')}<h1>${esc(info.name)}</h1><p>${esc(info.story)}</p><p style="margin-top:10px">참여 의견 ${Object.keys(r.answers).length}개</p></div><div class="monster">${info.icon}</div></div>`:'<div class="raid-card"><div><h1>평화로운 왕국</h1><p>교사가 월간 레이드를 열면 참여할 수 있어요.</p></div><div class="monster">🛡️</div></div>')+(r?.status==='진행 중'?(v.teacher?section('길드 의견',`<div class="card stack">${Object.entries(r.answers).map(([id,a])=>row(`<b>${esc(pname(id))} · ${esc(ROLE[a.role])}</b><p>${esc(info.options[a.choice])}</p><p class="small">${esc(a.reason)}</p>`,pill('제출 완료'))).join('')||empty('모험가의 의견을 기다리는 중이에요.')}${button('토론 마무리 및 결과 공개',{type:'raidEnd'},'primary')}</div>`):section('나의 해결 전략',r.answers[v.me.id]?box('의견 제출 완료',`<p>${esc(info.options[r.answers[v.me.id].choice])}</p><p class="muted">${esc(r.answers[v.me.id].reason)}</p>`):box('길드의 입장에서 해결책 제안',form('raidAnswer',select('choice','해결책',info.options.map((x,i)=>[i,x]))+textarea('reason','이유와 다른 경제 주체에 미칠 영향'),'의견 제출')))):'')+(v.teacher?section('월간 위기 열기',`<div class="grid">${Object.entries(RAID).map(([id,x])=>box(x.icon+' '+x.name,`<p>${esc(x.story)}</p>${button('레이드 시작',{type:'raidStart',id},'primary')}`)).join('')}</div>`):'')+section('지난 레이드',table(['날짜','보스','참여','결과'],v.raidHistory.map(x=>[time(x.at),esc(RAID[x.kind].name),x.participants+'명',pill(x.status)])))}
function bag(){const p=view.me;return header('🎒','나의 가방','구매한 아이템과 사용 기록')+section('소지 아이템',`<div class="grid">${p.inventory.map(it=>box('🎁 '+it.name,`<p class="small">획득 ${time(it.at)} · ${it.used?'사용 완료':'사용 가능'}</p>${it.used?'':button('사용 완료 기록',{type:'useItem',id:it.id},'primary')}`)).join('')||empty('아직 구매한 아이템이 없어요.')}</div>`)}
function records(){const v=view;return header('📖','활동 기록',v.teacher?'왕국 전체의 거래 내역을 확인합니다.':'나의 골드 거래 내역을 확인합니다.')+(v.teacher?section('모험가별 장부',`<div class="grid">${v.players.map(p=>box(p.name+' · '+ROLE[p.role],`<div class="row">${pill(gold(p.gold),'gold')}${pill(p.xp+' XP')}</div><details class="details"><summary>최근 거래 내역</summary>${p.history.slice(0,20).map(l=>row(`<b>${esc(l.label)}</b><p class="small">${time(l.at)}</p>`,`<span class="amount">${amount(l.amount)}</span>`)).join('')||empty('기록 없음')}</details>`)).join('')||empty('등록된 학생이 없어요.')}</div>`,`<button class="secondary" data-export>기록 JSON 내보내기</button>`):section('나의 골드 장부',table(['날짜','거래','금액'],v.me.history.map(l=>[time(l.at),esc(l.label),`<b class="${l.amount>=0?'positive':'negative'}">${amount(l.amount)}</b>`]))))}
function admin(){const v=view,t=v.settings;return header('⚙️','교사 운영실','왕국 운영 단계와 모험가·승인·보상을 관리합니다.')+`<div class="grid">${box('왕국 코드',`<div class="record">${esc(v.code)}</div><p class="small">교사와 학생 개인 코드로 기존 왕국에 접속할 수 있어요.</p>${!session.demo?'<button class="secondary" data-copy="'+esc(session.code+'.'+session.token)+'">나의 교사 코드 복사</button>':''}`)}${box('모험가 등록',form('addPlayer',field('name','모험가 별명','','text','maxlength="20"'),'모험가 코드 발급'))}</div>`+section('모험가 목록',v.players.length?`<div class="card table-wrap"><table><thead><tr><th>별명</th><th>보유 골드</th><th>XP</th><th>직업</th><th>개인 코드</th></tr></thead><tbody>${v.players.map(p=>`<tr><td><b>${esc(p.name)}</b></td><td>${gold(p.gold)}</td><td>${p.xp}</td><td><select data-role-pid="${esc(p.id)}" aria-label="${esc(p.name)} 직업">${ROLES.map(r=>`<option value="${r}" ${p.role===r?'selected':''}>${esc(ROLE[r])}</option>`).join('')}</select></td><td>${button('재발급',{type:'resetCode',pid:p.id},'ghost')}</td></tr>`).join('')}</tbody></table></div>`:empty('먼저 모험가 별명을 등록하세요.'))+
section('왕국 설정',box('운영 단계 및 세율',form('settings',field('name','왕국 이름',v.name)+select('stage','콘텐츠 해금 단계',[[1,'1단계 · 가계, 기업, 정부'],[2,'2단계 · 은행, 투자회사 추가'],[3,'3단계 · 무역, 중앙은행, 레이드 추가']],v.stage)+'<div class="form-grid">'+field('goal','축제 목표 골드',t.goal,'number','min="1"')+field('festival','축제 이름',t.festival)+field('startGold','신규 학생 기본 골드',t.startGold,'number','min="0"')+[['incomeTax','소득세'],['vat','부가가치세'],['interestTax','이자소득세'],['corpTax','법인세'],['investmentTax','투자수익세'],['tariff','관세'],['interest','예금 이자율'],['loanRate','대출 이자율']].map(([k,l])=>field(k,l+'(%)',t[k],'number','min="0" max="50"')).join('')+field('burden','복구 부담금 기본값',t.burden,'number','min="0"')+field('pollution','현재 오염 지수(0~100)',v.pollution||0,'number','min="0" max="100"')+'</div>','설정 저장')))+
(v.players.length?section('보상과 안전장치',`<div class="grid">${box('월급 · 행동 보상',form('reward',select('pid','모험가',names())+field('label','보상 사유','1인 1역 월급')+'<div class="form-grid">'+field('gold','골드',30,'number','min="0"')+field('xp','XP',20,'number','min="0"')+'</div>','보상 지급'))}${box('환경·질서 복구 부담금',form('burden',select('pid','모험가',names())+field('label','복구 사유')+field('amount','부담금',t.burden,'number','min="0"'),'부담금 기록'))}${box('기초 생활 지원',form('welfare',select('pid','모험가',names())+field('amount','지원 골드',20,'number','min="1"'),'국고에서 지원'))}</div>`):'')+
section('길드 승인 요청',`<div class="card stack">${v.requests.filter(x=>x.status==='대기').map(r=>{const labels={item:'상품 등록',project:'사업 등록',import:'수입품 등록',policy:'경제 정책',mint:'골드 발행',interest:'이자 지급',settle:'투자 정산',corpTax:'법인세 납부',loan:'대출 승인'};return row(`<b>${esc(pname(r.by))} · ${esc(labels[r.type]||r.type)}</b><p class="small">${esc(Object.entries(r.data).map(([k,x])=>(k==='pid'?pname(x):x)).join(' / '))}</p>`,button('승인',{type:'requestReview',id:r.id,ok:true},'primary')+button('반려',{type:'requestReview',id:r.id,ok:false},'ghost'))}).join('')||empty('대기 중인 길드 요청이 없어요.')}</div>`)+section('기록 보관',box('왕국 데이터 내보내기','<p class="muted">접속 코드를 사용하여 기기를 바꾸더라도 같은 왕국 기록을 불러올 수 있습니다. 개인 접속 코드는 내보낸 파일에 포함하지 않습니다.</p><button class="secondary" data-export>기록 JSON 내보내기</button>'))}
let pixelGame=null,pixelIdentity='',talk=null,npcActivity=null,objectiveOpen=false,pendingFollow=null,workbenchSeeking=false;
const introPlayers=new Set();
const journey=()=>journeyStep(view?.me),teacherView=()=>!!view?.teacher;
const inPrologue=()=>!view?.teacher&&!!view?.me&&prologueActive(view.me);
const goal=()=>inPrologue()?prologueGoal(view.me):JOURNEY[journey()];
const stageAllowed=id=>{if(inPrologue())return id===goal()?.target; if(id==='raid'&&!teacherView()&&!cooperativeUnlocked(journey()))return false;const b=BUILDINGS.find(x=>x.id===id);return (!b||view.stage>=b.stage)&&isUnlocked(id,journey(),teacherView())};
function destroyPixel(){roomRendered='';roomWork=0;pixelGame?.destroy();pixelGame=null;pixelIdentity='';talk=null;objectiveOpen=false;npcActivity=null;pendingFollow=null;workbenchSeeking=false}
function stopMovement(){pixelGame?.stop()}
const worldNav=(id,label)=>`<button class="game-tab" data-nav="${id}">${label}</button>`;
function pixelIdentityKey(){return session.demo?'demo:'+actor:session.code+':'+(view.teacher?'teacher':view.me?.id)}
const iconButton=(icon,label,action)=>`<button class="pixel-icon" data-pixel="${action}" aria-label="${esc(label)}" title="${esc(label)}">${icon}</button>`;
function pixelShell(){
 const key=pixelIdentityKey(),fresh=!pixelGame||pixelIdentity!==key||!$('#pixel-canvas');
 if(fresh){
  destroyPixel();pixelIdentity=key;
  app.innerHTML=`<main class="pixel-game" id="pixel-game"><canvas id="pixel-canvas" tabindex="0" aria-label="드래곤 왕국 탐험 지도. 방향키 또는 클릭으로 이동하고 E 키로 대화하세요."></canvas>
   <section id="first-person" aria-label="1인칭 실내" hidden></section><div id="outdoor-goal" class="outdoor-goal" hidden></div>
   <div class="pixel-hud"><div class="pixel-player"><span class="pixel-portrait">◆</span><div><b id="pixel-player-name"></b><div class="pixel-xp"><i id="pixel-xp-fill"></i></div></div></div><div class="pixel-wallet"><span class="coin-icon">G</span><b id="pixel-gold"></b></div><div id="pixel-time" class="pixel-time" hidden></div></div>
   <div class="pixel-tools">${iconButton('◈','현재 모험 의뢰','objective')}${iconButton('▤','지도 보기','map')}${iconButton('▣','나의 가방','bag')}${iconButton('☰','메뉴','menu')}</div>
   <button id="pixel-prompt" class="pixel-prompt" data-pixel="interact" hidden></button>
   <div class="pixel-touch"><button data-pixel-dir="arrowup" aria-label="위로 이동">▲</button><button data-pixel-dir="arrowleft" aria-label="왼쪽으로 이동">◀</button><button data-pixel-dir="arrowdown" aria-label="아래로 이동">▼</button><button data-pixel-dir="arrowright" aria-label="오른쪽으로 이동">▶</button></div>
   <div id="pixel-dialogue" class="pixel-dialogue" hidden></div><aside id="pixel-side" class="pixel-side" hidden></aside>
   <div class="pixel-scene-caption" id="pixel-scene-caption"></div>
  </main>`;
  pixelGame=createPixelGame($('#pixel-canvas'),{initialScene:inPrologue()?'intro-town':'world',timeOfDay:()=>inPrologue()?goal()?.time:null,companion:()=>inPrologue()&&prologueState(view.me).step>0,teacher:teacherView,hasPet:()=>!inPrologue()&&!view.teacher&&journey()>=3,isPaused:()=>!!talk||dialog.open||objectiveOpen||!!ROOMS[pixelGame?.scene],isFirstPerson:id=>!!ROOMS[id],resourceName:id=>GOODS[id]?.name,onPrompt:txt=>{const el=$('#pixel-prompt');if(el){el.textContent=txt;el.hidden=!txt||!!talk||objectiveOpen}},onScene:id=>{roomWork=0;renderRoom();const el=$('#pixel-scene-caption');if(el){el.textContent=id==='world'?view.name:[...PLACES,...INTRO_PLACES].find(x=>x.id===id)?.name||(id==='intro-town'?'마루의 마을':'');el.classList.remove('show');void el.offsetWidth;el.classList.add('show')}},isTarget:(scene,o)=>{
   if(view.teacher)return false;const j=goal(),target=j?.target;
   if(inPrologue())return scene==='intro-town'?(o.id===target):(scene===target&&(workbenchSeeking?o.id==='workbench':o.id===j.npc));
   if(scene==='world')return o.kind==='npc'&&o.id==='guide'&&target==='guide'||o.kind==='door'&&o.id===target;
   return target===scene&&(o.kind==='npc'&&(j.npc?o.id===j.npc:o.primary)||scene==='forest'&&o.kind==='resource'&&journey()===4);
  },onExit:()=>{if(pendingFollow)continueFollow(pendingFollow)},onInteract:handlePixelInteraction});
  if(inPrologue()&&prologueState(view.me).step===0){startNPC(pixelGame.map.interact.find(o=>o.id==='maru'),'intro-town')}else if(!inPrologue()&&!view.teacher&&journey()===0&&!introPlayers.has(key)){introPlayers.add(key);const guide=pixelGame.map.interact.find(o=>o.id==='guide');if(guide)startNPC(guide,'world')}
 }
 const p=view.me,a=prologueState(p),intro=inPrologue();$('#pixel-player-name').textContent=intro?'마루의 하루':view.teacher?'국왕':p.name+' Lv.'+(1+Math.floor(p.xp/100));
 $('#pixel-xp-fill').style.width=(intro?a.step/PROLOGUE.length*100:p?p.xp%100:100)+'%';$('#pixel-gold').textContent=n(intro?a.wallet:p?.gold??view.enterprise);
 const time=$('#pixel-time');time.hidden=!intro;time.textContent=intro?prologueGoal(p).time:'';const bag=$('[data-pixel="bag"]');if(bag)bag.hidden=intro;
 renderRoom();
 if(npcActivity&&dialog.open)renderNPCActivity();
 if(talk)drawTalk();
}
function hideSide(){objectiveOpen=false;const el=$('#pixel-side');if(el){el.hidden=true;el.innerHTML=''}}
function showSide(kind){
 if(!pixelGame)return;finishTalk();pixelGame.stop();objectiveOpen=true;const prompt=$('#pixel-prompt');if(prompt)prompt.hidden=true;const el=$('#pixel-side');el.hidden=false;const step=journey(),j=goal();
 if(kind==='objective'){
  el.innerHTML=`<div class="pixel-side-head"><b>모험 일지</b><button data-pixel="close-side" aria-label="닫기">×</button></div><small>${view.teacher?'교사 관찰 모드':inPrologue()?'마루와 함께 · '+(prologueState(view.me).step+1)+' / '+PROLOGUE.length:phaseName(step)+(step<10?' '+(step+1)+' / 10':'')}</small><h3>${esc(view.teacher?'왕국 관리':j.title)}</h3><p>${esc(view.teacher?'장소를 자유롭게 둘러보세요.':j.hint)}</p>${!view.teacher&&j.target?`<button class="pixel-choice" data-pixel="follow">길 안내 받기</button>`:''}<small>방향키 / WASD 또는 화면 터치 · E 대화</small>`;
 }else if(kind==='map'){
  el.innerHTML=`<div class="pixel-side-head"><b>왕국 지도</b><button data-pixel="close-side" aria-label="닫기">×</button></div><div class="pixel-minimap" id="pixel-minimap"><canvas id="mini-canvas" width="248" height="200"></canvas></div><div class="map-legend"><span>● 내 위치</span><span>◆ 현재 목적지</span></div><div class="pixel-map-destinations">${(inPrologue()?INTRO_PLACES:PLACES).filter(p=>stageAllowed(p.id)).map(p=>`<button class="pixel-map-link" data-pixel-dest="${p.id}">${esc(p.name)}</button>`).join('')}</div>`;
  drawSmallMap();
 }else{
  el.innerHTML=`<div class="pixel-side-head"><b>메뉴</b><button data-pixel="close-side" aria-label="닫기">×</button></div>${session.demo?`<label>체험 시점<select id="demo-actor" aria-label="체험 시점"><option value="teacher" ${actor==='teacher'?'selected':''}>교사 시점</option>${demo.players.map(x=>`<option value="${x.id}" ${actor===x.id?'selected':''}>${esc(x.name)} 시점</option>`).join('')}</select></label>`:''}${inPrologue()?'':'<button class="pixel-choice" data-pixel="records">내 경제 일지</button>'}${view.teacher?`<button class="pixel-choice" data-nav="admin">교사 운영실</button>`:''}${session.demo&&!view.teacher?'<button class="pixel-choice" data-pixel="replay-intro">마루의 하루 다시 체험</button>':''}<button class="pixel-choice" data-refresh>기록 새로고침</button><button class="pixel-choice" data-logout>왕국 나가기</button><small>방향키 / WASD 이동 · E 대화 · 건물과 NPC를 클릭해 이동</small>`;
 }
}
function drawSmallMap(){
 const c=$('#mini-canvas');if(!c)return;const g=c.getContext('2d');const intro=inPrologue(),places=intro?INTRO_PLACES:PLACES,map=buildMap(intro?'intro-town':'world');const sx=c.width/map.w,sy=c.height/map.h;
 for(let y=0;y<map.h;y++)for(let x=0;x<map.w;x++){g.fillStyle=({grass:'#75915b',stone:'#b6a17e',water:'#5e8488'})[map.ground[y][x]]||'#7a7868';g.fillRect(x*sx,y*sy,sx+1,sy+1)}
 for(const p of places){g.fillStyle=stageAllowed(p.id)?p.roof||'#6d715d':'#858276';g.fillRect(p.x*sx,p.y*sy,p.w*sx,p.h*sy)}
 const dest=goal()?.target,q=places.find(p=>p.id===dest);g.fillStyle='#e6c87d';if(q)g.fillRect((q.x+q.w/2)*sx-2,(q.y+q.h)*sy-2,5,5);
 if(pixelGame.scene===(intro?'intro-town':'world')){const pos=pixelGame.pos;g.fillStyle='#f4eee0';g.beginPath();g.arc(pos.x/TILE*sx,pos.y/TILE*sy,3,0,Math.PI*2);g.fill()}
}
function followGoal(id){
 finishTalk();hideSide();if(!pixelGame)return;const target=id||goal()?.target;if(!target)return;
 pendingFollow=target;continueFollow(target);
}
function continueFollow(target){
 if(!pixelGame||!target)return;const root=inPrologue()?'intro-town':'world',j=goal();
 if(pixelGame.scene!==root){
  if(ROOMS[pixelGame.scene]){if(pixelGame.scene===target){pendingFollow=null;renderRoom();return;}pixelGame.leave();return;}
  if(pixelGame.scene===target){const n=pixelGame.map.interact.find(x=>workbenchSeeking&&target==='intro-work'?x.id==='workbench':j?.npc?x.id===j.npc:x.primary||x.kind==='resource');if(n)pixelGame.walkTo(n);return}
  const ex=pixelGame.map.interact.find(x=>x.kind==='exit');if(ex)pixelGame.walkTo(ex);return;
 }
 const o=pixelGame.map.interact.find(x=>x.id===target);if(o)pixelGame.walkTo(o);
}
const scripted={
 guide:{lines:['나는 안내원 리아야. 이제 네 모험을 시작할 차례야! 모험가 길드에서 네 이름을 등록해 보렴.'],lesson:'guide'},
 guildmaster:{lines:['어서 와, 새 모험가! 메인 퀘스트에서는 네 경제생활에 필요한 일을 하나씩 배울 거야. 나중에는 이곳에서 교실 활동과 배움 의뢰를 받아 골드와 경험치를 얻을 수 있어.','이제 네 집에 가서 작은 드래곤을 돌보는 법을 배워 보렴.'],lesson:'quests',choices:[['의뢰 확인','guild']]},
 questkeeper:{lines:['메인 퀘스트를 마친 것을 축하해! 이제 일일 퀘스트야. 교사가 매일 수업 퀴즈, 실천 활동, 1인 1역 같은 의뢰를 직접 등록한단다.','의뢰를 읽고 수행하거나 답을 제출하면 소득과 XP가 생겨. 자동 채점 또는 교사의 확인을 거쳐 보상을 받지. 오늘의 의뢰부터 살펴보렴.'],lesson:'daily',choices:[['오늘의 의뢰','guild']]},
 caretaker:{lines:['이 작은 드래곤이 이제 네 친구야. 먹이를 주면 친밀도와 경험치가 올라가.','가방에 있는 달빛 열매를 하나 먹여 볼래?'],lesson:'homebase',choices:[['먹이 주기','feed']]},
 homekeeper:{lines:['이 집은 네가 꾸밀 수 있는 공간이야. 나에게 이야기하면 지갑과 소비 기록도 살펴볼 수 있어.'],choices:[['경제 일지','journal'],['집 꾸미기','decor'],['드래곤 돌보기','feed']]},
 merchant:{lines:['어서 오렴! 모험에서 모은 재료는 필요한 친구에게 팔 수 있단다.','상품과 수량, 가격을 네가 결정해. 먼저 물건 하나를 시장에 등록해 보자.'],lesson:'market',choices:[['상품 등록','list'],['상품 구경','market']]},
 artisan:{lines:['여러 재료를 조합하면 드래곤 먹이와 장식품을 만들 수 있어. 만든 물건은 쓰거나 팔 수 있지.'],choices:[['제작하기','craft'],['시장 구경','market']]},
 royalmerchant:{lines:['이곳은 왕립 상단이야. 여기서 급식 줄 우선권처럼 교실에서도 쓸 수 있는 이용권을 살 수 있어.','구매한 이용권은 가방에 들어가. 사용 신청은 교사가 확인한 뒤 완료해 준단다.'],lesson:'shop',choices:[['보상 상품 구경','rewards']]},
 wholesaler:{lines:['다른 왕국에서 들어온 특별한 재료도 살 수 있어. 필요한 물건과 가진 골드를 함께 생각해 보렴.'],choices:[['수입 재료','imports']]},
 banker:{lines:['골드를 모두 써 버리지 않고 일부를 맡겨 둘 수 있단다. 저축은 미래의 목표를 준비하는 방법이지.','예금과 인출을 직접 해 보고 네 선택을 생각해 보렴.'],lesson:'bank',choices:[['예금과 인출','banking']]},
 accountant:{lines:['월급에서 소득세를 빼면 실수령액이 된단다. 돈이 어디서 와서 어디에 쓰였는지 확인해 보렴.'],choices:[['내 장부','journal'],['은행 업무','banking']]},
 auditor:{lines:['왕국의 세금은 다리, 보호구역처럼 모두에게 필요한 곳에 쓰여. 시민의 돈이 바르게 쓰이는지도 살펴야 하지.','이제 메인 퀘스트가 끝났어. 먼저 길드의 의뢰 담당자에게 일일 퀘스트 방법을 배우렴.'],lesson:'treasury',choices:[['왕국의 예산','treasury']]},
 minister:{lines:['일일 퀘스트를 알아보았구나! 이제 공동 퀘스트야. 우리 왕국이 모은 세금으로 다리나 보호구역을 만들고 함께 축제를 열 수 있어.','친구들과 어떤 사업이 필요한지 의논하고 예산안에 투표해. 감사관이 확인하고 교사가 최종 집행하지. 왕국의 위기가 찾아오면 수호대에서 해결책을 함께 찾아보렴.'],lesson:'cooperative',choices:[['예산과 투표','treasury']]},
 captain:{lines:['멀리 바람 왕국과 해양 왕국에서 다른 자원이 들어와. 교사가 왕립 상단을 통해 무역을 진행하지.'],choices:[['무역 기록','trade']]},
 importer:{lines:['환율과 관세에 따라 수입에 드는 비용이 달라져. 왕립 무역품을 확인해 볼래?'],choices:[['수입 재료','imports'],['무역 기록','trade']]},
 builder:{lines:['왕국에는 새로운 다리와 드래곤 보호구역 같은 발전 사업이 필요해. 수익을 기대할 수도, 손실을 보기도 하지.'],choices:[['사업 둘러보기','fund']]},
 investor:{lines:['투자할 때는 잃어도 감당할 수 있는 금액과 다른 선택을 생각해 보렴.'],choices:[['사업 투자','fund']]},
 wizard:{lines:['왕국의 골드와 물건이 어떻게 움직이는지 생각해 보렴. 골드가 많다고 언제나 좋은 것은 아니야.'],choices:[['왕국 경제 현황','mint']]},
 mintkeeper:{lines:['교사는 모의 경제의 금리와 물가를 조정할 수 있어.'],choices:[['경제 현황','mint']]},
 commander:{lines:['왕국의 어려움은 모험가들이 함께 의견을 나눠 해결해야 해.'],choices:[['왕국 위기 의뢰','raid']]},
 scout:{lines:['새로운 임무가 시작되면 이곳에서 소식을 들을 수 있어.'],choices:[['위기 의뢰','raid']]},
 ranger:{lines:['주변을 돌아다니며 반짝이는 재료를 찾아 봐. 가까이 가서 E를 누르거나 재료를 클릭하면 채집할 수 있단다.']},
 wanderer:{lines:['좋은 하루야! 길을 따라 걸으면 왕국의 여러 장소를 발견할 수 있단다.']},
 'trader-road':{lines:['자원은 필요한 친구에게 팔 수 있어. 시장에서 가격을 정해 보렴.']},
 'guard-road':{lines:['왕국의 규칙을 지키며 즐거운 모험을 해 보렴.']}
};
function startNPC(o,scene){
 if(!o)return;hideSide();pixelGame?.stop();pendingFollow=null;
 if(inPrologue()){
  const j=goal(),d=prologueDialogue(view.me);
  if(o.id===j?.npc){workbenchSeeking=false;talk={name:d.name,portrait:d.color,sprite:portraitKey(o.id==='intro-family'?'maru':o.id),lines:d.lines,index:0,choices:d.choices,prologue:j.id,done:true};drawTalk();return}
  showMessage(o.name,'마루와 함께 오늘의 다음 일을 먼저 해 볼까요?',[['길 안내 받기','follow']]);return;
 }
 const info=scripted[o.id]||{lines:['어서 오렴, 모험가!']};
 const lines=info.lesson&&journey()>TALK_STEP[info.lesson]&&!view.teacher?[info.lines[0]]:info.lines;
 let choices=view.teacher?[]:[...(info.choices||[])];
 if(!view.teacher){if(!dailyUnlocked(journey())&&info.lesson!=='daily')choices=choices.filter(c=>c[1]!=='guild');if(!cooperativeUnlocked(journey())&&info.lesson!=='cooperative')choices=choices.filter(c=>!['treasury','raid'].includes(c[1]));if(info.lesson&&journey()<TALK_STEP[info.lesson]){showMessage(o.name,'현재 모험을 먼저 마치고 다시 찾아와 주세요.',[['길 안내 받기','follow']]);return}}
 if(view.teacher&&scene!=='world'&&pages[scene])choices.push(['교사 운영 화면','teacher:'+scene]);
 talk={name:o.name,portrait:o.outfit||'#735d4a',sprite:portraitKey(o.id),lines,index:0,lesson:info.lesson,choices,scene,done:false};drawTalk();
}
function showMessage(name,text,choices=[]){hideSide();pixelGame?.stop();talk={name,portrait:'#6d7a60',sprite:portraitKey(name.includes('마루')?'maru':name.includes('리아')?'guide':'official'),lines:[text],index:0,choices,done:true};drawTalk()}
function drawTalk(){
 const root=$('#pixel-dialogue');if(!root)return;
 if(!talk){root.hidden=true;return}root.hidden=false;
 const waiting=talk.index<talk.lines.length-1,needs=!talk.done&&talk.lesson&&journey()===TALK_STEP[talk.lesson]&&!view.teacher;
 root.innerHTML=`<div class="pixel-talk-name"><span class="npc-face" data-portrait="${esc(talk.sprite||'official')}" style="--npc-color:${esc(talk.portrait)}"> </span><strong>${esc(talk.name)}</strong><button data-pixel="close-talk" aria-label="대화 닫기">×</button></div><p>${esc(talk.lines[talk.index]||'')}</p><div class="pixel-talk-options">${waiting||needs?`<button data-pixel="next-talk" class="pixel-choice">${waiting?'다음 ▸':'알겠어요 ▸'}</button>`:talk.choices.length?talk.choices.map((c,i)=>`<button class="pixel-choice" data-npc-choice="${i}">${esc(c[0])}</button>`).join('')+'<button class="pixel-choice subdued" data-pixel="close-talk">나중에</button>':'<button class="pixel-choice" data-pixel="close-talk">알겠어요</button>'}</div>`;
 const prompt=$('#pixel-prompt');if(prompt)prompt.hidden=true;
}
function finishTalk(){talk=null;const root=$('#pixel-dialogue');if(root){root.hidden=true;root.innerHTML=''}const prompt=$('#pixel-prompt');if(prompt&&prompt.textContent)prompt.hidden=!!ROOMS[pixelGame?.scene];renderRoom()}
async function nextTalk(){
 if(!talk||busy)return;
 if(talk.index<talk.lines.length-1){talk.index++;drawTalk();return}
 const current=talk;
 if(current.lesson&&!current.done&&!view.teacher&&journey()===TALK_STEP[current.lesson]){
  const before=journey();if(!await act({type:'advJourney',id:current.lesson}))return;current.done=true;
  if(talk!==current)return;const next=JOURNEY[journey()];if(current.choices.length){drawTalk();return}
  finishTalk();if(journey()!==before)showToast('새 모험: '+next.title);return;
 }
 current.done=true;if(current.choices.length)drawTalk();else finishTalk();
}
async function choosePrologue(choice){
 if(!talk?.prologue||busy)return;const id=talk.prologue;
 if(id==='work'&&choice==='go-workbench'){finishTalk();workbenchSeeking=true;const job=pixelGame.map.interact.find(x=>x.id==='workbench');if(job)pixelGame.walkTo(job);return;}
 if(!await act({type:'advPrologue',id,choice},{quiet:false}))return;
 finishTalk();
 if(id==='hello'){followGoal();return;}
 if(id==='work'&&choice==='prepare'){workbenchSeeking=false;showMessage('목수 마루','벤치가 완성됐어! 장인에게 가서 일한 대가를 받자.',[['장인에게 가기','follow']]);return}
 if(!inPrologue()){pendingFollow=null;pixelGame.setRoot('world');pixelShell();const guide=pixelGame.map.interact.find(o=>o.id==='guide');if(journey()===0&&guide)startNPC(guide,'world');else showSide('objective');return}
 const next=goal();showMessage('목수 마루',({hello:'좋아, 목공방으로 가 보자.',work:'일한 보람이 있네! 이제 시장에 들르자. (+90G)',market:'장을 다 봤으니 은행에 가 볼까?',bank:'저축은 내일을 준비하는 일이야. 마을 회관에도 들러 보자.',square:'오늘도 모두가 함께 마을을 지켰구나. 이제 집으로 돌아가자.'})[id]||next.hint,[['마루와 함께 가기','follow']]);
}
async function handlePixelInteraction(o,scene,engine){
 if(busy)return;
 if(inPrologue()){
  if(o.kind==='door'){if(o.id!==goal()?.target){showToast(goal().hint,true);return}engine.enter(o.id);if(ROOMS[o.id]){pendingFollow=null;renderRoom();}else if(pendingFollow===o.id)continueFollow(o.id);return}
  if(o.kind==='npc'){startNPC(o,scene);return}
  if(o.kind==='task'&&o.id==='workbench'&&goal()?.id==='work'){
   if(prologueState(view.me).prepared){showMessage('목수 마루','벤치를 완성했어. 장인에게 가자.',[['장인에게 가기','follow']]);return}
   talk={name:'목공 작업대',portrait:'#806044',sprite:'maru',lines:['잘라 둔 목재에 손잡이를 붙이고 벤치를 완성해 봐요.'],index:0,choices:[['망치로 벤치 완성','prepare']],prologue:'work',done:true};drawTalk();return;
  }
 }
 if(o.kind==='door'){
  if(!stageAllowed(o.id)){const goal=JOURNEY[journey()];showToast(view.teacher?'아직 운영 단계에서 해금되지 않았어요.':goal.hint,true);return}
  if(!view.teacher&&BUILDINGS.some(b=>b.id===o.id)&&!view.me.unlocked.includes(o.id)){if(!await act({type:'advVisit',id:o.id}))return}
  engine.enter(o.id);if(ROOMS[o.id]){pendingFollow=null;renderRoom();}else if(pendingFollow===o.id)continueFollow(o.id);return;
 }
 if(o.kind==='npc'){startNPC(o,scene);return}
 if(o.kind==='resource'&&!view.teacher){
  if(busy)return;const before=journey();const ok=await act({type:'advGather',region:scene,goods:o.goods},{quiet:false});if(ok){showToast(GOODS[o.goods].name+' 획득!'+(journey()>before?' 새 모험: '+JOURNEY[journey()].title:''));}
 }
}
function openNPCActivity(id){
 finishTalk();hideSide();pixelGame?.stop();
 if(id==='follow'){followGoal();return}
 if(inPrologue()){showSide('objective');return}
 if(id==='guild'&&!teacherView()&&!dailyUnlocked(journey())){showMessage('의뢰 담당자','메인 퀘스트를 완료하면 일일 의뢰를 받을 수 있어요.',[['현재 의뢰','objective']]);return}
 if(['treasury','raid'].includes(id)&&!teacherView()&&!cooperativeUnlocked(journey())){showMessage('왕국 재무관','일일 퀘스트 안내를 마친 뒤 공동 퀘스트를 시작해요.',[['현재 의뢰','objective']]);return}
 if(id==='objective'){showSide('objective');return}
 if(id.startsWith('teacher:')){go(id.split(':')[1]);return}
 npcActivity=id;renderNPCActivity();
}
function renderNPCActivity(){
 if(!npcActivity)return;
 const id=npcActivity;if(id.startsWith('intro-')){renderIntroActivity(id);return;}if(id==='join-guild'){return;}if(id==='tax-ledger'){renderTaxLedger();return;}
 const p=view.me,v=view,a=p?.adventure,head=(title,body)=>{dialog.classList.add('pixel-panel');modal(title,body)};
 const simple=(text,actions='')=>`<div class="pixel-activity-row"><div>${text}</div><div class="actions">${actions}</div></div>`;
 const available=Object.entries(GOODS).filter(([id])=>goodsCount(p,id)>0);
 if(id==='guild'){
  head('길드 의뢰',v.quests.map(q=>{const c=p&&v.claims.find(c=>c.qid===q.id&&c.day===day()&&c.status!=='반려');return simple('<b>'+esc(q.name)+'</b><small>'+esc(q.description||q.kind)+' · '+gold(q.gold)+'</small>',v.teacher?'':c?pill(c.status):q.mode==='quiz'?form('claim',select('response','선택',q.options.map(x=>[x,x])),'제출',{id:q.id}):q.mode==='written'?form('claim',textarea('response','나의 기록'),'제출',{id:q.id}):button('완료 신청',{type:'claim',id:q.id},'primary'))}).join('')||empty('지금은 의뢰가 없어요.'));return
 }
 if(id==='feed'&&p){const d=a.dragon;head(d.name+' · Lv. '+d.level,`<p>포만감 ${d.full}% · 친밀도 ${d.bond}%</p>`+['berry','fish','feed'].filter(g=>goodsCount(p,g)).map(g=>simple(itemTitle(g)+' × '+goodsCount(p,g),button('먹이 주기',{type:'advFeed',id:g},'primary'))).join('')+(journey()>=10?['egg','dragon'].filter(g=>goodsCount(p,g)).map(g=>simple(itemTitle(g),button('새 친구 맞이하기',{type:'advHatch',id:g}))).join(''):'')+form('advName',field('name','이름',d.name),'이름 바꾸기'));return}
 if(id==='journal'&&p){const tx=p.history.slice(0,100),spend=-tx.filter(x=>x.amount<0&&/구매|학생 상점|현실 보상|왕립 상단/.test(x.label)).reduce((n,x)=>n+x.amount,0);head('나의 경제 일지',`<p>지갑 <b>${gold(p.gold)}</b> · 저축 <b>${gold(p.savings)}</b></p><p>최근 소비 <b>${gold(spend)}</b> · 저축 목표까지 <b>${gold(Math.max(0,a.goal-p.savings))}</b></p><div class="room-summary">${[['학생 상점',tx.filter(x=>x.amount<0&&x.category==='학생 상점')],['현실 이용권',tx.filter(x=>x.amount<0&&x.category==='현실 보상')],['왕립 상단',tx.filter(x=>x.amount<0&&x.category==='왕립 상단')],['세금',tx.filter(x=>x.amount<0&&x.category==='세금')]].map(([label,items])=>'<div><span>'+label+'</span><b>'+gold(-items.reduce((n,x)=>n+x.amount,0))+'</b></div>').join('')}</div>`+form('advGoal',field('goal','저축 목표',a.goal,'number','min="1"'),'목표 설정')+tx.slice(0,12).map(x=>simple(esc(x.label),gold(x.amount))).join(''));return}
 if(id==='decor'&&p){head('집 꾸미기',['cape','collar','bed','lamp'].filter(g=>goodsCount(p,g)).map(g=>simple(itemTitle(g),button('장식하기',{type:'advEquip',id:g}))).join('')||'<p>꾸밀 수 있는 물건을 시장에서 구해 보세요.</p>');return}
 if(id==='list'&&p){head('내 상품 판매',available.length?form('advList',select('goods','판매할 물건',available.map(([id,g])=>[id,g.name+' · '+goodsCount(p,id)+'개']))+field('qty','수량',1,'number','min="1" max="100"')+field('price','개당 가격',10,'number','min="1" max="10000"'),'판매 등록')+'<p>판매가는 네가 정해요. 친구가 사면 골드가 들어옵니다.</p>':empty('먼저 숲에서 물건을 구해 보세요.'));return}
 if(id==='market'){head('시장 매대',v.adventure.offers.map(o=>simple('<b>'+esc(GOODS[o.goods]?.name)+'</b><small>'+esc(o.sellerName)+' · '+o.qty+'개 · '+gold(shopTotal(o.price))+'</small>',p?(o.seller===p.id?button('판매 취소',{type:'advUnlist',id:o.id}):button('구매',{type:'advBuy',id:o.id},'primary')):'')).join('')||empty('판매 상품이 아직 없어요.'));return}
 if(id==='craft'&&p){head('제작 공방',Object.entries(GOODS).filter(([,g])=>g.recipe).map(([id,g])=>simple('<b>'+itemTitle(id)+'</b><small>'+Object.entries(g.recipe).map(([k,n])=>GOODS[k].name+' '+goodsCount(p,k)+'/'+n).join(' · ')+'</small>',button('제작',{type:'advCraft',id},'primary'))).join(''));return}
 if(id==='rewards'){head('왕립 상단 이용권',v.items.map(i=>simple('<b>'+esc(i.icon||'🎁')+' '+esc(i.name)+'</b><small>'+gold(shopTotal(Math.ceil(i.price*v.settings.priceIndex/100)))+' · '+i.stock+'개</small>',p?button('구매',{type:'advRewardBuy',id:i.id},'primary'):'')).join('')||empty('판매 상품이 없어요.'));return}
 if(id==='imports'){head('수입 재료',FOREIGN.map(f=>simple('<b>'+itemTitle(f.id)+'</b><small>'+gold(shopTotal(v.adventure.royalPrice[f.id]))+' · '+v.adventure.royalStock[f.id]+'개</small>',p?button('구매',{type:'advRoyalBuy',id:f.id},'primary'):'')).join(''));return}
 if(id==='banking'&&p){head('금고지기의 은행 업무',`<p>지갑 ${gold(p.gold)} · 예금 ${gold(p.savings)}</p>`+form('deposit',field('amount','맡길 골드',10,'number','min="1"'),'저축하기')+form('withdraw',field('amount','찾을 골드',10,'number','min="1"'),'인출하기')+(journey()>=10?form('loan',field('amount','빌릴 골드',20,'number','min="1"'),'대출 신청'):'')+(p.debt?form('repay',field('amount','상환 골드',p.debt,'number','min="1"'),'상환하기'):''));return}
 if(id==='bag'&&p){head('가방',`<div class="pixel-bag">${available.map(([id,g])=>`<div><span>${g.icon}</span><b>${esc(g.name)}</b><small>× ${goodsCount(p,id)}</small></div>`).join('')}</div>`+p.inventory.map(i=>simple('🎟 '+esc(i.name)+' · '+esc(i.used?'사용 완료':i.status||'보유'),!i.used&&i.status!=='신청 중'?button('사용 신청',{type:'advRedeem',id:i.id},'primary'):'')).join(''));return}
 if(id==='bag'&&v.teacher){head('왕립 상단 보유 상품',v.items.map(i=>simple(esc(i.name),i.stock+'개')).join(''));return}
 const fn=pages[id];if(fn){head(({treasury:'왕국의 공동 재정',fund:'왕국 발전 사업',trade:'왕국 무역',mint:'마법 탑',raid:'수호대 의뢰',records:'거래 기록'})[id]||'왕국 업무',fn());return}
 head('왕국 일지','<p>이곳에서 더 많은 모험을 발견해 보세요.</p>');
}
let roomWork=0,roomRendered='';
const roomSummary=rows=>'<div class="room-summary">'+rows.map(([label,value])=>'<div><span>'+esc(label)+'</span><b>'+esc(value)+'</b></div>').join('')+'</div>';
const roomChoice=(label,id,choice)=>'<button type="button" class="primary" data-intro-choice="'+esc(id+':'+choice)+'">'+esc(label)+'</button>';
const lessonChoice=(label,id)=>'<button type="button" class="primary" data-room-lesson="'+esc(id)+'">'+esc(label)+'</button>';
const roomSheet=(title,body)=>{dialog.classList.add('pixel-panel');modal(title,body)};
function visibleSpots(scene){
 if(scene.startsWith('intro-')&&(!inPrologue()||goal()?.target!==scene))return [];
 return roomSpots(scene,{intro:inPrologue(),step:journey(),prepared:prologueState(view.me).prepared,teacher:teacherView()});
}
const roomPreloads=new Map();
function preloadRoom(id){
 const art=ROOMS[id]?.art;if(!art||roomPreloads.has(art))return;
 const img=new Image();img.decoding='async';img.src='./rooms/'+art+'.webp';roomPreloads.set(art,img);
}
function renderRoom(){
 if(!pixelGame)return;
 const scene=pixelGame.scene,room=ROOMS[scene],el=$('#first-person'),worldGoal=$('#outdoor-goal');if(!el)return;
 const j=goal(),guided=!view.teacher&&j?.target,goalPlace=[...INTRO_PLACES,...PLACES].find(p=>p.id===j?.target);
 const nextButton=(label)=>'<button type="button" data-pixel="follow">'+esc(label)+'</button>';
 preloadRoom(scene);preloadRoom(j?.target);if(j?.target==='maru')preloadRoom('intro-work');
 const nextText=goalPlace?.name||(j?.target==='guide'?'안내원 리아':j?.target==='maru'?'목수 마루':j?.title);
 $('#pixel-game').classList.toggle('in-room',!!room);
 el.hidden=!room;
 if(worldGoal){
  worldGoal.hidden=!!room||!guided||talk||j.target==='maru'||(scene===j.target&&!ROOMS[scene]);
  const text=guided?'<span>'+esc(j.title)+'</span>'+nextButton((scene==='world'||scene==='intro-town'?'':'밖으로 나가 ') +(nextText||'목적지')+'까지'):'';
  if(worldGoal.innerHTML!==text)worldGoal.innerHTML=text;
 }
 if(!room){if(roomRendered){el.innerHTML='';roomRendered=''}return}
 const spots=visibleSpots(scene),a=prologueState(view.me);
 const active=guided&&j?.target===scene?roomGoalId(scene,journey(),a.prepared):null;
 const path='./rooms/'+room.art+'.webp';
 const actionMarkup=spots.map(o=>'<button type="button" class="room-spot'+(o.id===active?' active':'')+'" style="left:'+o.x+'%;top:'+o.y+'%" data-room-action="'+esc(o.id)+'" aria-label="'+esc(o.label)+'"><span class="room-spot-icon" aria-hidden="true">'+esc(o.icon)+'</span><span>'+esc(o.label)+'</span></button>').join('');
 const guidance=guided?(j.target===scene?'<span>'+esc(j.title)+'</span>':'<span>'+esc(j.title)+'</span>'+nextButton((nextText||'다음 장소')+' 이동 →')):'';
 if(roomRendered!==scene){
  el.innerHTML='<div class="room-ambience" style="background-image:url('+path+')"></div><div class="room-frame"><img class="room-image" src="'+path+'" alt="'+esc(room.title)+' 정면 실내 풍경" draggable="false"><div id="room-spots"></div></div><div class="room-location">'+esc(room.title)+'</div><button type="button" class="room-exit" data-pixel="leave-room">← 밖으로</button><div class="room-goal" id="room-goal"></div>';
  roomRendered=scene;
 }
 const spotsEl=$('#room-spots'),goalEl=$('#room-goal');if(spotsEl.innerHTML!==actionMarkup)spotsEl.innerHTML=actionMarkup;if(goalEl.innerHTML!==guidance)goalEl.innerHTML=guidance;
}
function renderIntroActivity(id){
 const a=prologueState(view.me),p=goal()?.id;
 if(id==='intro-workbench'&&p==='work'&&!a.prepared){
  const steps=['목재 다듬기','판자 조립하기','망치로 벤치 완성'];
  roomSheet('목공 작업대','<div class="room-task"><b>⚒</b><span>마을 벤치 제작 '+roomWork+' / 3</span></div><div class="room-work-progress">'+steps.map((_,i)=>'<i class="'+(i<roomWork?'done':'')+'"></i>').join('')+'</div><div class="room-action-buttons"><button class="primary" data-room-work>'+steps[Math.min(roomWork,2)]+'</button></div>');return;
 }
 if(id==='intro-wage'&&p==='work'&&a.prepared){roomSheet('임금 봉투',roomSummary([['벤치 제작 임금','100 G'],['소득세 (10%)','− 10 G'],['실수령액','90 G']])+'<div class="room-action-buttons">'+roomChoice('임금 받기','work','work')+'</div>');return;}
 if((id==='intro-food'||id==='intro-decor')&&p==='market'){
  const decor=id==='intro-decor',cost=decor?40:20,tax=cost/10;
  roomSheet(decor?'먹이와 장식':'드래곤 먹이','<div class="room-task"><b>'+(decor?'🎀':'🍓')+'</b><span>'+(decor?'먹이 + 비단 장식':'신선한 드래곤 먹이')+'</span></div>'+roomSummary([['상품값',gold(cost)],['부가가치세',gold(tax)],['결제 금액',gold(cost+tax)],['결제 후 남은 돈',gold(a.wallet-cost-tax)]])+'<div class="room-action-buttons">'+roomChoice('구매하기','market',decor?'decor':'food')+'</div>');return;
 }
 if(id==='intro-saving'&&p==='bank'){roomSheet('예금 창구',roomSummary([['지갑',gold(a.wallet)],['예금',gold(a.savings)]])+'<p>집을 고칠 때 쓸 돈을 얼마나 맡길까?</p><div class="room-action-buttons">'+roomChoice('20 G 저축','bank','save20')+roomChoice('40 G 저축','bank','save40')+roomChoice('지갑에 두기','bank','keep')+'</div>');return;}
 if((id==='intro-well'||id==='intro-bridge')&&p==='square'){
  const well=id==='intro-well';roomSheet(well?'모두의 우물':'안전한 나무다리','<div class="room-task"><b>'+(well?'💧':'🌉')+'</b><span>'+(well?'주민 모두가 깨끗한 물을 이용할 수 있어요.':'주민과 상인이 안전하게 강을 건널 수 있어요.')+'</span></div>'+roomSummary([['마루가 오늘 낸 세금',gold(a.tax)],['마을 시설','주민의 세금으로 마련']])+'<p>다른 주민들과 의견을 나누어 결정해요.</p><div class="room-action-buttons">'+roomChoice('이 시설에 의견 남기기','square',well?'well':'bridge')+'</div>');return;
 }
 if(id==='intro-review'&&p==='home'){roomSheet('하루의 장부',roomSummary([['아침 지갑','30 G'],['임금',gold(a.earned)],['물건값','− '+gold(a.spent)],['소득세와 부가가치세','− '+gold(a.tax)],['저축',gold(a.savings)],['남은 지갑',gold(a.wallet)]])+'<p>일한 대가를 받고, 필요한 물건을 사고, 나중을 위해 남겨 두었어요. 세금은 함께 쓰는 시설을 만드는 데 보탬이 됩니다.</p><div class="room-action-buttons">'+roomChoice('나의 모험 시작하기','home','finish')+'</div>');return;}
}
async function chooseRoomIntro(id,choice){
 if(!inPrologue()||goal()?.id!==id||busy)return;
 if(!await act({type:'advPrologue',id,choice}))return;
 close();finishTalk();pendingFollow=null;
 if(id==='work'&&choice==='prepare'){showToast('벤치가 완성됐어요. 임금 봉투를 확인하세요.');renderRoom();return}
 if(!inPrologue()){
  pixelGame.setRoot('world');pixelShell();const guide=pixelGame.map.interact.find(o=>o.id==='guide');if(journey()===0&&guide)startNPC(guide,'world');else showToast('나의 모험을 시작해 보세요.');return;
 }
 showToast(({work:'실수령액 90 G를 받았어요.',market:'구매했어요.',bank:'선택한 골드가 기록되었어요.',square:'공동시설에 의견을 남겼어요.'})[id]||'활동 완료');renderRoom();
}
async function roomAction(id){
 if(busy||!pixelGame||!visibleSpots(pixelGame.scene).some(o=>o.id===id))return;
 hideSide();finishTalk();
 if(id.startsWith('intro-')){npcActivity=id;renderIntroActivity(id);return;}
 if(id.startsWith('teacher:')){await go(id.split(':')[1]);return;}
 if(id==='join-guild'){npcActivity=id;roomSheet('모험가 등록','<p>길드에서 의뢰를 받아 골드와 경험치를 얻을 수 있어요.</p><div class="room-action-buttons">'+lessonChoice('모험가로 등록하기','quests')+'</div>');return;}
 if(id==='tax-ledger'){npcActivity=id;renderTaxLedger();return;}
 const lesson=ROOM_LESSONS[id];
 if(lesson&&journey()===TALK_STEP[lesson]){if(!await act({type:'advJourney',id:lesson}))return;}
 if(id==='guild'&&!dailyUnlocked(journey()))return;
 if(id==='treasury'&&!cooperativeUnlocked(journey()))return;
 openNPCActivity(id);
}
function renderTaxLedger(){
 roomSheet('왕국 세금 장부',roomSummary([['국고',gold(view.treasury)],['소득세',view.settings.incomeTax+'%'],['부가가치세',view.settings.vat+'%']])+'<p>세금은 우물과 다리, 드래곤 보호구역처럼 함께 쓰는 시설로 돌아갑니다.</p>'+(journey()===9?'<div class="room-action-buttons">'+lessonChoice('장부 확인 완료','treasury')+'</div>':''));
}

document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||!pixelGame)return;
 if(b.dataset.roomAction){await roomAction(b.dataset.roomAction);return;}
 if(b.hasAttribute('data-room-work')){if(busy||npcActivity!=='intro-workbench'||goal()?.id!=='work')return;roomWork++;if(roomWork>=3){await chooseRoomIntro('work','prepare');}else renderIntroActivity('intro-workbench');return;}
 if(b.dataset.introChoice){const [id,choice]=b.dataset.introChoice.split(':');await chooseRoomIntro(id,choice);return;}
 if(b.dataset.roomLesson){const id=b.dataset.roomLesson;if(!view.teacher&&journey()===TALK_STEP[id]&&await act({type:'advJourney',id})){close();renderRoom();showToast('다음 모험: '+(JOURNEY[journey()]?.title||'왕국 생활'));}return;}
 if(b.dataset.npcChoice!==undefined&&talk){const choice=talk.choices[Number(b.dataset.npcChoice)];if(choice){if(talk.prologue)await choosePrologue(choice[1]);else openNPCActivity(choice[1])}return}
 if(b.dataset.pixelDest){followGoal(b.dataset.pixelDest);return}
 const a=b.dataset.pixel;if(!a)return;
 if(a==='replay-intro'&&session.demo&&!view.teacher){const p=demo.players.find(x=>x.id===actor);p.adventure.prologue=newPrologue();saveDemo();view=userView(demo,actor);destroyPixel();render();return}
 if(a==='leave-room'){pendingFollow=null;finishTalk();hideSide();pixelGame.leave();return;}
 if(a==='close-talk')finishTalk();else if(a==='next-talk')await nextTalk();else if(a==='interact')pixelGame.interact();else if(a==='close-side')hideSide();else if(a==='follow')followGoal();else if(['menu','map','objective'].includes(a))showSide(a);else if(a==='bag')openNPCActivity('bag');else if(a==='records')openNPCActivity(view.teacher?'records':'journal');
});
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-pixel-dir]');if(b&&pixelGame){e.preventDefault();b.setPointerCapture?.(e.pointerId);pixelGame.touchStart(b.dataset.pixelDir)}});
document.addEventListener('pointerup',()=>pixelGame?.touchEnd());
document.addEventListener('pointercancel',()=>pixelGame?.touchEnd());
document.addEventListener('keydown',e=>{if(!pixelGame||dialog.open)return;if(e.key==='Escape'&&talk)finishTalk();else if(e.key==='Escape'&&objectiveOpen)hideSide();else if(e.key==='Escape'&&ROOMS[pixelGame.scene]){pendingFollow=null;pixelGame.leave()}else if(e.key.toLowerCase()==='m'&&!talk)showSide('map')});
const itemTitle=id=>GOODS[id]?.icon+' '+GOODS[id]?.name;
const goodsCount=(p,id)=>p?.adventure?.bag?.[id]||0;
const shopTotal=price=>price+Math.floor(price*view.settings.vat/100);
function regionPage(id){const r=REGIONS[id],p=view.me;const count=p?.adventure?.day===day()?p.adventure.gathered:0;return header(r.icon,r.name,'자연에서 재료를 얻고 왕국으로 돌아가세요.')+`<div class="region-scene region-${id}"><div class="region-decoration">${Array.from({length:22},(_,i)=>`<span style="left:${(i*37+4)%94}%;top:${(i*29+7)%88}%">${id==='forest'?'🌲':id==='mine'?'🪨':id==='lake'?'🌿':'🌳'}</span>`).join('')}</div><div class="region-hud">${p?'오늘 탐험 '+count+' / '+view.adventure.gatherLimit:'교사 관찰 모드'}</div><div class="resource-row">${r.goods.map(g=>`<div class="resource"><span>${GOODS[g].icon}</span><b>${esc(GOODS[g].name)}</b><small>${g==='dragon'?'길들이기 · 탐험 3회':g==='egg'?'발견 · 탐험 2회':'채집 · 탐험 1회'}</small>${p?button(g==='dragon'?'길들이기':g==='egg'?'알 찾기':'채집하기',{type:'advGather',region:id,goods:g},'primary'):''}</div>`).join('')}</div></div>`+(p?section('나의 채집물',`<div class="item-grid">${r.goods.map(id=>`<div class="item-tile"><span>${GOODS[id].icon}</span><b>${esc(GOODS[id].name)}</b><small>${goodsCount(p,id)}개</small></div>`).join('')}</div>`):'') }
function house(){if(view.teacher)return header('🏡','모험가의 집','학생의 집은 학생 시점에서 둘러볼 수 있어요.')+box('체험하기',session.demo?'하단 시점 선택에서 모험가를 선택하세요.':'학생 개인 코드로 입장해 보세요.');const p=view.me,a=p.adventure,d=a.dragon;
 const since=new Date(Date.now()-7*86400000).toISOString();const tx=p.history.filter(x=>x.at>=since);const expenses=tx.filter(x=>x.amount<0&&(/구매|학생 상점|현실 보상|왕립 상단|시장 거래세/.test(x.label)));const spend=-expenses.reduce((n,x)=>n+x.amount,0);const income=tx.filter(x=>x.amount>0&&!/인출|대출|투자 정산/.test(x.label)).reduce((n,x)=>n+x.amount,0);const taxes=-tx.filter(x=>x.amount<0&&/세$|거래세/.test(x.label)).reduce((n,x)=>n+x.amount,0);const categories={};for(const x of expenses){const key=x.category||'기타 구매';categories[key]=(categories[key]||0)-x.amount}const leading=Object.entries(categories).sort((a,b)=>b[1]-a[1])[0];
 return header('🏡','나의 집','드래곤과 함께 쉬고 나의 경제생활을 돌아봐요.')+`<div class="house-scene"><div class="house-window">☀</div><div class="house-dragon"><span>🐉</span><h2>${esc(d.name)}</h2><p>${esc(d.kind)} · Lv. ${d.level}</p></div><div class="house-decor">${a.equipped.map(g=>GOODS[g]?.icon||'').join(' ')||'🪴 🛏️'}</div></div><div class="grid">${box('드래곤 돌보기',`<div>포만감 ${d.full}%${progress(d.full,100,'gold')}친밀도 ${d.bond}%${progress(d.bond,100)}성장 XP ${d.xp%50}/50${progress(d.xp%50,50,'gold')}</div><div class="actions">${['berry','fish','feed'].map(id=>goodsCount(p,id)?button(itemTitle(id)+' ×'+goodsCount(p,id),{type:'advFeed',id},'primary'):'').join('')||'먹이는 숲에서 얻거나 시장에서 구매하세요.'}</div>${form('advName',field('name','드래곤 이름',d.name),'이름 변경')}${['egg','dragon'].map(id=>goodsCount(p,id)?button(itemTitle(id)+' 새 친구로 맞이하기',{type:'advHatch',id}):'').join('')}`)}${box('나의 자산과 목표',`<div class="stat-grid">${metric('보유 골드',gold(p.gold))}${metric('저축',gold(p.savings))}</div><b>목표 ${gold(a.goal)}</b>${progress(p.gold+p.savings,a.goal,'gold')}<p>${p.gold+p.savings>=a.goal?'목표를 달성했어요!':'목표까지 '+gold(a.goal-p.gold-p.savings)+' 남았어요.'}</p>${form('advGoal',field('goal','목표 골드',a.goal,'number','min="1" max="1000000"'),'설정')}`)}${box('최근 7일 나의 선택',`<div class="stat-grid">${metric('수입',gold(income))}${metric('소비',gold(spend))}${metric('세금',gold(taxes))}</div>${Object.entries(categories).map(([k,v])=>`<div><div class="row between"><span>${esc(k)}</span><b>${gold(v)}</b></div>${progress(v,Math.max(1,spend),'gold')}</div>`).join('')}<p class="notice">${leading?'가장 많이 지출한 곳은 '+esc(leading[0])+'이에요. ': '아직 소비 내역이 없어요. '}지금의 선택이 나의 저축 목표와 어떻게 연결되는지 생각해 보세요.</p>`)}${box('집과 드래곤 꾸미기',['cape','collar','bed','lamp'].map(id=>goodsCount(p,id)?row(itemTitle(id),button('꾸미기',{type:'advEquip',id})): '').join('')||empty('시장이나 제작 공방에서 장식을 구해요.'))}</div>`;
}
function market(){const v=view,p=v.me,a=v.adventure,offers=a.offers;return header('🏪','왕국 시장','자원을 모으고 제작해 다른 모험가와 거래하세요.')+(p?`<div class="market-banner"><div><h2>${esc(p.adventure.shopName)}</h2><p>판매 수입 ${gold(p.adventure.shopSales)} · 실현 이윤 ${gold(p.adventure.profit||0)}</p></div>${form('advShopName',field('name','상점 이름',p.adventure.shopName),'변경')}</div>`:'')+section('학생 상점',`<div class="item-grid">${offers.map(o=>`<div class="item-tile"><span>${GOODS[o.goods]?.icon}</span><b>${esc(GOODS[o.goods]?.name)}</b><small>${esc(o.sellerName)} · 재고 ${o.qty}</small><strong>${gold(shopTotal(o.price))}</strong><small>판매가 ${gold(o.price)} + 세금</small>${p?o.seller===p.id?button('판매 취소',{type:'advUnlist',id:o.id}):button('1개 구매',{type:'advBuy',id:o.id},'primary'):''}</div>`).join('')||empty('아직 판매 중인 상품이 없어요. 학생들이 채집하고 등록하면 이곳에 표시됩니다.')}</div>`)+(p?section('내 상품 판매 등록',box('가방의 자원과 제작 상품',form('advList',select('goods','판매 상품',Object.entries(GOODS).filter(([id])=>goodsCount(p,id)>0).map(([id,g])=>[id,g.name+' ('+goodsCount(p,id)+'개)']))+field('qty','판매 수량',1,'number','min="1" max="100"')+field('price','개당 가격',10,'number','min="1" max="10000"'),'시장에 등록')))+section('제작 공방',`<div class="item-grid">${Object.entries(GOODS).filter(([,g])=>g.recipe).map(([id,g])=>`<div class="item-tile"><span>${g.icon}</span><b>${g.name}</b><small>${Object.entries(g.recipe).map(([k,n])=>GOODS[k].name+' '+goodsCount(p,k)+'/'+n).join(' · ')}</small>${button('제작하기',{type:'advCraft',id},'primary')}</div>`).join('')}</div>`):'');
}
function royalShop(){const v=view,p=v.me;
return header('👑','왕립 상단','게임 속 수입 상품과 현실에서 사용할 수 있는 보상입니다.')+section('현실 보상 상점',`<div class="item-grid">${v.items.map(it=>{const price=Math.ceil(it.price*v.settings.priceIndex/100);return `<div class="item-tile"><span>${esc(it.icon||'🎁')}</span><b>${esc(it.name)}</b><small>남은 수량 ${it.stock}개</small><small>${esc(it.description||'구매 후 가방에서 사용 신청')}</small><strong>${gold(shopTotal(price))}</strong>${p?button('이용권 구매',{type:'advRewardBuy',id:it.id},'primary'):form('advEditReward',field('price','가격',it.price,'number','min="1"')+field('stock','재고',it.stock,'number','min="0"')+`<input name="description" value="${esc(it.description||'')}" placeholder="이용 조건 (선택)">`,'저장',{id:it.id})}</div>`}).join('')}</div>`)+section('수입 재료',`<div class="item-grid">${FOREIGN.map(f=>`<div class="item-tile"><span>${GOODS[f.id].icon}</span><b>${GOODS[f.id].name}</b><small>${f.name} · 재고 ${v.adventure.royalStock[f.id]}</small><strong>${gold(shopTotal(v.adventure.royalPrice[f.id]))}</strong>${p?button('1개 구매',{type:'advRoyalBuy',id:f.id},'primary'):form('advRoyalPrice',field('price','판매 가격',v.adventure.royalPrice[f.id],'number','min="1"'),'저장',{id:f.id})}</div>`).join('')}</div>`)+(v.teacher?section('현실 보상 관리',`<div class="grid">${box('상품 등록',form('advAddReward',field('name','상품 이름')+field('price','가격',50,'number','min="1"')+field('stock','재고',5,'number','min="0"')+'<input name="description" placeholder="이용 기간 및 조건 (선택)">','등록'))}${box('사용 신청 승인',v.players.flatMap(p=>p.inventory.filter(i=>i.status==='신청 중'&&!i.used).map(i=>row('<b>'+esc(p.name)+'</b> · '+esc(i.name),button('사용 확인',{type:'advRedeemReview',pid:p.id,id:i.id,ok:true},'primary')+button('돌려보내기',{type:'advRedeemReview',pid:p.id,id:i.id,ok:false})))).join('')||empty('대기 중인 신청이 없어요.'))}</div>`):'')}
function newBag(){if(view.teacher)return royalShop();const p=view.me;return header('🎒','나의 가방','모험에서 획득한 재료와 현실 이용권')+section('재료와 상품',`<div class="item-grid">${Object.entries(GOODS).filter(([id])=>goodsCount(p,id)>0).map(([id,g])=>`<div class="item-tile"><span>${g.icon}</span><b>${g.name}</b><small>${goodsCount(p,id)}개</small></div>`).join('')||empty('가방이 비었어요.')}</div>`)+section('현실 이용권',`<div class="grid">${p.inventory.map(it=>box('🎟 '+it.name,`<p>${esc(it.used?'사용 완료':it.status||'보유')} · ${time(it.at)}</p>${!it.used&&it.status!=='신청 중'?button('사용 신청',{type:'advRedeem',id:it.id},'primary'):''}`)).join('')||empty('아직 구매한 이용권이 없어요.')}</div>`)}
function newTrade(){const v=view;return header('⚓','왕국 무역항','외부의 가상 왕국과 왕립 상단이 거래합니다.')+`<div class="trade-hero"><h2>바다 너머의 왕국</h2><p>환율 1 외국화 = ${gold(v.settings.exchange)} · 관세 ${v.settings.tariff}%</p></div>`+section('교역 왕국',`<div class="item-grid">${FOREIGN.map(f=>`<div class="item-tile"><span>${GOODS[f.id].icon}</span><b>${f.name}</b><small>${GOODS[f.id].name} · ${f.foreign} 외국화</small><small>1개 수입 원가 ${gold(f.foreign*v.settings.exchange+Math.floor(f.foreign*v.settings.exchange*v.settings.tariff/100))}</small>${v.teacher?form('advImport',field('qty','수입 수량',5,'number','min="1" max="1000"'),'수입',{id:f.id}):'<small>왕립 상단에서 수입 상품 구매 가능</small>'}</div>`).join('')}</div>`)+(v.teacher?box('왕립 상단 운영 자금',`<div class="row">${metric('왕립 상단 금고',gold(v.enterprise))}${metric('국고',gold(v.treasury))}</div>${form('advFundRoyal',field('amount','모의 운영 자금 발행',200,'number','min="1"'),'운영 자금 지급')}`):btn('왕립 상단으로','shop','primary'))+section('무역 기록',table(['왕국','상품','수량','금액','관세'],v.adventure.tradeLog.map(t=>[esc(t.kingdom),esc(GOODS[t.goods]?.name||'운영 자금'),t.qty,gold(t.base),gold(t.tax)])))}
function newQuests(){const v=view,p=v.me;return header('📜','모험가 길드','일일 퀘스트와 현실 활동의 보상을 받아요.')+section('오늘의 의뢰',`<div class="grid">${v.quests.map(q=>{const c=p&&v.claims.find(c=>c.qid===q.id&&c.day===day()&&c.status!=='반려');return box(q.name,`<p>${esc(q.description||q.kind)}</p><div class="row">${pill('+'+gold(q.gold),'gold')}${pill('실수령 '+gold(q.gold-Math.floor(q.gold*v.settings.incomeTax/100)))}${pill(q.xp+' XP')}</div>${v.teacher?button('삭제',{type:'removeQuest',id:q.id},'ghost'):c?pill(c.status):q.mode==='quiz'?form('claim',select('response','정답 선택',q.options.map(x=>[x,x])),'도전',{id:q.id}):q.mode==='written'?form('claim',textarea('response','나의 생각 또는 수행 기록'),'제출',{id:q.id}):button('수행 완료 신청',{type:'claim',id:q.id},'primary')}`)}).join('')||empty('오늘의 의뢰가 없어요.')}</div>`)+(v.teacher?section('교사 퀘스트 관리',`<div class="grid">${box('승인 대기',v.claims.filter(c=>c.status==='대기').map(c=>row('<b>'+esc(pname(c.pid))+' · '+esc(c.name)+'</b><p>'+esc(c.response||'수행 완료 신청')+'</p>',button('승인',{type:'claimReview',id:c.id,ok:true},'primary')+button('반려',{type:'claimReview',id:c.id,ok:false}))).join('')||empty('대기 중인 의뢰가 없어요.'))}${box('자유 퀘스트 등록',form('addQuest',field('name','퀘스트 이름')+textarea('description','NPC의 의뢰 내용')+select('mode','완료 방식',[['manual','교사 승인'],['written','서술형 · 교사 승인'],['quiz','객관식 자동 채점']])+field('kind','분류','일일 퀘스트')+field('gold','골드 보상',30,'number','min="0"')+field('xp','경험치',10,'number','min="0"')+'<label>객관식 선택지 | 로 구분 (객관식일 때만)</label><input name="options" placeholder="예: 수입|수출|저축"><label>객관식 정답 (선택지 중 하나)</label><input name="answer" placeholder="수입">','등록'))}</div>`):'')+section('수행 기록',table(['날짜','의뢰','상태'],v.claims.slice(0,60).map(c=>[esc(c.day),esc((v.teacher?pname(c.pid)+' · ':'')+c.name),esc(c.status)])))}
function gameShell(content){
 if(screen==='home'){pixelShell();return}
 destroyPixel();
 app.innerHTML=`<div class="game-interior"><header class="interior-bar"><button class="game-tab" data-nav="home">← 왕국 지도</button><b>🐉 ${esc(view.name)}</b><div class="row">${view.me?pill('🪙 '+gold(view.me.gold),'gold'):pill('교사 운영')}${session.demo?`<select id="demo-actor" aria-label="체험 시점"><option value="teacher" ${actor==='teacher'?'selected':''}>교사 시점</option>${demo.players.map(x=>`<option value="${x.id}" ${actor===x.id?'selected':''}>${esc(x.name)} 시점</option>`).join('')}</select>`:''}<button class="game-tab" data-refresh>↻</button></div></header><main class="interior-content">${content}</main><nav class="interior-nav">${worldNav('home','🗺 지도')}${worldNav('homebase','🐉 집')}${worldNav('market','🏪 시장')}${worldNav('shop','👑 상단')}${worldNav('bag','🎒 가방')}${worldNav('quests','📜 퀘스트')}${view.teacher?worldNav('admin','⚙ 운영실'):''}</nav></div>`;
}
const pages={home:()=>'',quests:newQuests,shop:royalShop,treasury,bank,fund,trade:newTrade,mint,raid,bag:newBag,records,admin:()=>admin()+section('모험 설정',box('일일 채집 한도',form('advLimit',field('limit','학생당 탐험 횟수',view.adventure.gatherLimit,'number','min="1" max="100"'),'저장'))),homebase:house,market,...Object.fromEntries(Object.keys(REGIONS).map(id=>[id,()=>regionPage(id)]))};
function render(){fieldSeq=0;if(!session||!view){destroyPixel();authRender();return}if(screen==='admin'&&!view.teacher||BUILDINGS.some(b=>b.id===screen&&view.stage<b.stage))screen='home';gameShell(screen==="home"?"":pages[screen]())}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-close'))return close();
 if(b.dataset.authTab){authMode=b.dataset.authTab;render();return}
 if(b.hasAttribute('data-demo'))return startDemo();
 if(b.dataset.nav)return go(b.dataset.nav);
 if(b.hasAttribute('data-logout')){clearInterval(syncTimer);session=null;view=null;sessionStorage.removeItem('rpg-session-v1');close();render();return}
 if(b.hasAttribute('data-refresh'))return refresh();
 if(b.hasAttribute('data-copy')){try{await navigator.clipboard.writeText(b.dataset.copy);showToast('접속 코드를 복사했습니다.')}catch{showToast('코드 영역을 직접 선택해 복사해 주세요.',true)}return}
 if(b.hasAttribute('data-export')){const data=JSON.stringify(view,null,2),u=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='왕국-기록-'+day()+'.json';a.click();URL.revokeObjectURL(u);return}
 if(b.hasAttribute('data-quiz-start'))return quiz();
 if(b.dataset.answer!==undefined){const id=pendingGate;if(!id)return;try{const ok=await act({type:'quiz',id,answer:Number(b.dataset.answer)},{quiet:true});if(ok){close();screen=id;render();window.scrollTo(0,0);showToast('교과 지식 확인 완료!')}}catch(err){const el=$('#quiz-error');el.textContent=err.message;el.classList.remove('hide')}return}
 if(b.dataset.act){let a=JSON.parse(b.dataset.act);if(a.type==='resetCode'){if(session.demo){showToast('체험에서는 개인 코드를 발급하지 않습니다.',true);return}modal('모험가 코드 재발급',`<p>기존 접속 코드는 사용할 수 없게 됩니다. 기록은 유지됩니다.</p>${button('재발급하기',{...a,type:'resetConfirmed'},'primary')}`);return}if(a.type==='resetConfirmed'){const token=secret();if(await act({...a,type:'resetCode',secret:token})){codeModal('새 모험가 접속 코드',session.code+'.'+token)}return}await act(a)}
});
document.addEventListener('change',async e=>{if(e.target.id==='demo-actor'){destroyPixel();actor=e.target.value;view=userView(demo,actor);screen='home';render();return}if(e.target.dataset.rolePid)await act({type:'role',pid:e.target.dataset.rolePid,value:e.target.value})});
document.addEventListener('submit',async e=>{const f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();if(busy)return;const a={type:f.dataset.form,...JSON.parse(f.dataset.extra||'{}'),...Object.fromEntries(new FormData(f))};const submit=f.querySelector('button[type=submit]');submit.disabled=true;try{
 if(a.type==='join'){busy=true;const [code,token,...rest]=a.access.trim().split('.');if(rest.length||!code||!token)throw Error('왕국코드.개인코드 형식으로 입력해 주세요.');await login(code.toUpperCase(),token.toLowerCase());}
 else if(a.type==='create'){busy=true;await create(a.name)}
 else if(a.type==='addPlayer'){const token=secret();if(await act({...a,secret:token})){if(!session.demo)codeModal('모험가 접속 코드',session.code+'.'+token);else showToast('체험 모험가가 등록되었습니다.')}}
 else if(a.type==='settings'){const {type,...values}=a;await act({type,values})}
 else await act(a);
 }catch(err){showToast(err.message||'요청을 처리하지 못했어요.',true)}finally{busy=false;submit.disabled=false}});
dialog.addEventListener('cancel',()=>{pendingGate=null;npcActivity=null;dialog.classList.remove('pixel-panel')});
render();
try{const saved=JSON.parse(sessionStorage.getItem('rpg-session-v1'));if(saved?.code&&saved?.token)login(saved.code,saved.token).catch(()=>sessionStorage.removeItem('rpg-session-v1'))}catch{}
