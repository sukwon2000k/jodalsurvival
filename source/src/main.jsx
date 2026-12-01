import {AUDIT_RESPONSE,coverupRisk} from './auditScene.js';
import {modern,dayLabel,businessDate,secondYear,businessStrategy,cashScale,credentials} from './business.js';
import {StartBriefing,UnlockPopup} from './PlayPopups.jsx';
import DecisionChoice from './DecisionChoice.jsx';
import {deliveryForecast,teamCostImpact} from './operations.js';
import {PixelIcon,StatDeltas,StatGuide} from './StatUI.jsx';
import {unlockedPerks,companyProfiles,achievedMissions,perkById,pendingCount} from './progression.js';
import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Office from './Office.jsx';
import SetupPanel from './SetupPanel.jsx';
import ReportArt from './ReportArt.jsx';
import ReportView from './ReportView.jsx';
import {CollectionBook,PolicyNotes,GameGuide} from './Notebook.jsx';
import {discoverBook,normalizeBook,newlyEarned} from './collection.js';
import {unlockedReplayRoutes} from './replay.js';
import bird from './assets/bird.webp';
import {difficultyOf,operatingCost,goalLabel,turnLimit,finalGoals} from './difficulty.js';
import {events,sources} from './events.js';
import {initial,choose,next,choiceVisible,restoreGame,employeeMode,procurementBlocked,auditRisk} from './engine.js';
import {reportPages,reportIndex,previousReport,eventIllustration} from './reports.js';
import {createGameAudio} from './gameAudio.js';
import './style.css';
import './mobile.css';
const SAVE='jodal-office-v1',COLLECTION='jodal-endings-v1',BOOK='jodal-book-v1',AUDIO_SETTINGS='jodal-audio-v1',MOTION_SETTING='jodal-motion-v1';
function load(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
const HUD_FIELDS=[['cash','자금','만'],['tech','기술력',''],['trust','신뢰도',''],['growth','성장도','']];
/** 보고서 장을 넘긴 직후에는 그 장에서 읽는 수치를 표시합니다. */
function hudView(state){
 const page=state.stage==='result'?reportPages(state)[reportIndex(state)]:null;
 return page?{...state,...page.snapshot}:state;
}

function hudDifference(previous,next){
 const before=hudView(previous);
 const after=hudView(next);
 const differences=HUD_FIELDS.map(([key])=>[key,after[key]-before[key]]).filter(([,delta])=>delta);
 return differences.length?Object.fromEntries(differences):null;
}

/** 화면과 판정을 분리하고 보고서에서는 저장된 각 시점의 상태만 읽습니다. */
function App(){
 const [game,setGame]=useState(()=>restoreGame(load(SAVE,null)));
 const [name,setName]=useState('새봄 센서'),[modal,setModal]=useState(null),[motion,setMotion]=useState(()=>load(MOTION_SETTING,true)!==false),[anim,setAnim]=useState(0),[collection,setCollection]=useState(()=>{const v=load(COLLECTION,[]);return Array.isArray(v)?v:[];}),[saveError,setSaveError]=useState(false);
 const [audio]=useState(createGameAudio);
 const [audioSettings,setAudioSettings]=useState(()=>{
  const saved=load(AUDIO_SETTINGS,{});
  return {music:saved.music!==false,effects:saved.effects!==false};
 });
 const [book,setBook]=useState(()=>normalizeBook(load(BOOK,null)));
 const [difficulty,setDifficulty]=useState('normal'),[roll,setRoll]=useState(null);
 const s=game||initial(name,0,difficulty,roll),d=difficultyOf(s),event=events.find(e=>e.id===s.eventId),playing=!!game;
 const view=hudView(s);
 const dossierRef=useRef(null);
 const sceneKey=game?[game.stage,game.turn,game.eventId,game.reportIndex].join(':'):'welcome';
 const previousScene=useRef(sceneKey);
 useEffect(()=>{
  if(previousScene.current===sceneKey)return;
  previousScene.current=sceneKey;
  if(!window.matchMedia?.('(max-width: 760px), (max-width: 960px) and (pointer: coarse)').matches)return;
  // 선택지가 아래에 있어도 새 사건이나 보고서는 첫 줄부터 읽을 수 있게 합니다.
  window.scrollTo({top:0,behavior:'instant'});
  if(!modal)dossierRef.current?.focus({preventScroll:true});
 },[sceneKey,modal]);
 const [hudChange,setHudChange]=useState(null);
 const furthestReport=useRef(game?.stage==='result'?reportIndex(game):-1);
 const failed=s.ending?.cleared===false;
 const [forecastPick,setForecastPick]=useState(null);
 const [perkId,setPerkId]=useState('bare'),[unlockNotice,setUnlockNotice]=useState([]);
 // 엔딩 화면에서 바로 다시 시작해도 방금 획득한 특전을 선택할 수 있습니다.
 const currentBook=discoverBook(book,game,collection);
 const perks=unlockedPerks(currentBook);
 useEffect(()=>{
  if(!hudChange)return;
  const timer=window.setTimeout(()=>setHudChange(null),1500);
  return ()=>window.clearTimeout(timer);
 },[hudChange]);
 useEffect(()=>{if(!game)return;try{localStorage.setItem(SAVE,JSON.stringify(game));setSaveError(false);}catch{setSaveError(true);}},[game]);
 useEffect(()=>{setBook(prev=>{const updated=discoverBook(prev,game,collection);try{localStorage.setItem(BOOK,JSON.stringify(updated));}catch{setSaveError(true);}return JSON.stringify(updated)===JSON.stringify(prev)?prev:updated;});},[game,collection]);
 useEffect(()=>{if(!modal)return;const onKey=e=>{if(e.key==='Escape')setModal(null);};document.addEventListener('keydown',onKey);const old=document.activeElement;document.querySelector('.modal-close')?.focus();return()=>{document.removeEventListener('keydown',onKey);old?.focus?.();};},[modal]);
 useEffect(()=>{
  try { localStorage.setItem(MOTION_SETTING,JSON.stringify(motion)); } catch {}
 },[motion]);
 useEffect(()=>{
  audio.configure(audioSettings.music,audioSettings.effects);
  try { localStorage.setItem(AUDIO_SETTINGS,JSON.stringify(audioSettings)); } catch {}
 },[audio,audioSettings]);
 useEffect(()=>{
  document.addEventListener('visibilitychange',audio.updateMusic);
  return ()=>{
   document.removeEventListener('visibilitychange',audio.updateMusic);
   audio.dispose();
  };
 },[audio]);
 function toggleAudio(key,enabled){
  const settings={...audioSettings,[key]:enabled};
  audio.configure(settings.music,settings.effects);
  if(enabled)audio.unlock();
  setAudioSettings(settings);
 }
 function start(){
  if(!roll)return;
  furthestReport.current=-1;
  setHudChange(null);
  setGame(initial(name,roll.seed,difficulty,roll,{endings:currentBook.endings,seenEvents:currentBook.events,previousRouteId:game?.replay?.id,autoReplay:true,perkId,book:currentBook}));
  setUnlockNotice([]);
  setAnim(a=>a+1);
  audio.play('choice');
  setModal(null);
 }
 function act(index){
  const updated=choose(game,index);
  if(updated===game)return;
  furthestReport.current=reportIndex(updated);
  setHudChange(hudDifference(game,updated));
  setGame(updated);
  setAnim(a=>a+1);
  audio.play('choice');
  audio.play('stamp',.16);
 }
 function advance(){
  const updated=next(game);
  if(updated===game)return;
  if(updated.stage==='ending'){
   const endedBook=discoverBook(currentBook,updated,collection);
   const oldRoutes=unlockedReplayRoutes(currentBook.endings);
   const routes=unlockedReplayRoutes(endedBook.endings).filter(route=>!oldRoutes.some(old=>old.id===route.id));
   const earned=[...newlyEarned(currentBook,endedBook),...routes.map(route=>['해금 사건',route.title])];
   setUnlockNotice(earned);
   if(earned.length)setModal('unlock');
  }
  // 이미 읽었던 장을 오갈 때는 변동 표시를 다시 띄우지 않습니다.
  const index=updated.stage==='result'?reportIndex(updated):-1;
  if(index>furthestReport.current){
   furthestReport.current=index;
   setHudChange(hudDifference(game,updated));
  }else setHudChange(null);
  setGame(updated);
  setAnim(a=>a+1);
  audio.play('page');
  if(updated.stage==='result'||updated.stage==='ending')audio.play('stamp',.16);
 }
 function previous(){
  const updated=previousReport(game);
  if(updated===game)return;
  setHudChange(null);
  setGame(updated);
  audio.play('page');
 }
 function openSetup(){setPerkId('bare');setRoll(null);setDifficulty(game?.difficulty||'normal');setModal('briefing');}
 const auditScene=event.id===AUDIT_RESPONSE;
 const visibleChoices=event?.choices.filter(c=>choiceVisible(s,c))||[];
 const setup=<SetupPanel name={name} onName={setName} difficulty={difficulty} onDifficulty={setDifficulty} roll={roll} onRoll={setRoll} onStart={start} motion={motion} perks={perks} perkId={perkId} onPerk={setPerkId}/>;
 const companyPanel=(
  <div className="aside-details">
     <Office state={view} motion={motion} onStaff={person=>setModal({staff:person})}/>
     <div className="company-name"><span>▣</span><div><h2>{view.name}</h2><p>환경센서를 만드는 작은 회사</p></div><small>{view.growth>=55?'성장 중':view.growth>=30?'판로 개척':'시작 단계'}</small></div>
     <div className="employee-board">{[['숙련',view.training,'training'],['피로',view.fatigue,'fatigue'],['만족',view.morale,'morale']].map(([label,value,key])=><button key={key} onClick={()=>setModal({staff:'우리 팀'})}><span><PixelIcon name={key}/>{label}</span><div className={`status-bar ${key}`}><i style={{width:`${value}%`}}/></div><b>{value}</b></button>)}</div>
     {s.version>=5&&<button className="operations-strip" onClick={()=>setModal('operations')}><span>설비 <b>{view.capacity}</b> · 품질 <b>{view.quality}</b></span><small>스탯 영향 보기</small></button>}
     <button className="delivery-note" onClick={()=>setModal('orders')}><span>▣</span><div>{view.orders.length?<><b>{businessDate(s,view.orders[0].due).label} 납품 · {view.orders[0].amount}만</b><small>{view.orders.length}건의 납품 일정 확인 →</small></>:<><b>진행 중인 납품 없음</b><small>감당할 수 있는 약속부터</small></>}</div></button>
     {procurementBlocked(view)&&<div className="compliance-banner"><b>공공 기회 제한 중</b><span>{businessDate(s,view.banUntil).label}까지 · 기존 계약은 이행</span></div>}
     <div className={`goal-note ${d.id}`}><small>{d.label} · 최종 결산 목표</small><p>{goalLabel(s).replace('결산 목표: ','').replace('목표: ','')}</p></div>
     {playing&&modern(s)&&<BusinessCard state={s}/>}<div className="aside-actions"><button disabled={!s.history.length} onClick={()=>setModal('journal')}>▤ 기록</button><button onClick={()=>setModal('sources')}>▱ 정책 노트</button><button onClick={()=>setModal('collection')}><PixelIcon name="collection"/> 컬렉션 북</button></div>
    </div>
 );
 return <div className={`app game-shell ${motion?'':'no-motion'}`} onPointerDownCapture={audio.unlock} onKeyDownCapture={audio.unlock}>
  <header className="game-hud">
   <a className="brand" href="#" onClick={e=>{e.preventDefault();playing&&s.stage!=='ending'?setModal('restart'):openSetup();}}><img className="bird-logo" src={bird} alt="서류를 든 뱁새"/><span>조달로 살아남기</span></a>
   <div className="hud-turn business-clock"><b>{dayLabel(s.turn)}</b><span>{businessDate(s).label}</span></div>
   <HudStats values={playing||roll?view:null} goals={playing?finalGoals(s):null} changes={hudChange} pulse={anim}/>
   <nav className="hud-nav" aria-label="게임 메뉴">
    <button type="button" className="hud-book" aria-label="컬렉션 북 열기" title="컬렉션 북" onClick={()=>setModal('collection')}><PixelIcon name="collection"/></button>
    <button type="button" aria-label="플레이 방법" title="플레이 방법" onClick={()=>setModal('guide')}><PixelIcon name="help"/></button>
    <button type="button" className="hud-settings" aria-label="설정 열기" title="설정" onClick={()=>setModal('settings')}><PixelIcon name="settings"/></button>
   </nav>
  </header>
  <main className={'game-workspace'+(!playing||s.stage!=='event'?' has-mobile-actions':'')}>
   <aside className="company-aside">{modal!=='office'&&companyPanel}</aside>
   {playing&&<nav className="mobile-company-nav" aria-label="회사 빠른 메뉴">
    <button type="button" className="mobile-office" aria-haspopup="dialog" onClick={()=>setModal('office')}>
     <PixelIcon name="capacity"/><span>사무실</span>
    </button>
    <button type="button" className="mobile-orders" aria-haspopup="dialog" onClick={()=>setModal('orders')}>
     <PixelIcon name="배송"/><span>납품 일정</span>{view.orders.length>0&&<b aria-label={view.orders.length+'건'}>{view.orders.length}</b>}
    </button>
   </nav>}
   <section ref={dossierRef} tabIndex={-1} className={`dossier ${playing?s.stage:'welcome'} ${failed&&s.stage==='ending'?'failure':''}`} aria-label={s.stage==='result'?'선택 결과 보고서':'경영 업무일지'} aria-live="polite">
    {!playing?<>
      <div className="dossier-heading"><span>▤ 창업 2년의 기록</span><b>NEW GAME</b></div>
      <div className="welcome-reading"><span className="report-tag neutral">작은 회사의 큰 도전</span><h1>우리 회사의 내일은<br/>당신의 선택에.</h1><ReportArt scene="training"/><p>첫 주문부터 2027년 12월 결산까지.<br/>계약과 직원, 통장 잔고를 챙기며 회사를 키워보세요.</p><div className="welcome-points"><span>⚄ 주사위로 시작하는 회사</span><span>▤ 한 장씩 펼쳐지는 이야기</span><span>✦ 선택과 운이 만드는 결과</span></div></div>
      <div className="page-navigation"><small>가상 기업·수치로 구성한 경영 게임</small><button className="primary" onClick={openSetup}>새 회사 시작하기 <span>→</span></button></div>
    </>:s.stage==='event'?<>
      <div className="dossier-heading"><span>▤ 오늘의 경영 판단</span><b>{dayLabel(s.turn)}</b></div>
      <div className={"decision-reading"+(auditScene?" news-dark audit-decision":"")} key={anim}><div className="report-title"><span className="report-tag neutral">{event.tag}</span><h1>{event.title}</h1></div><ReportArt scene={eventIllustration(event.id)} compact/><p className="decision-speaker">{event.speaker}</p><p className="decision-text">{event.text}{event.context&&<strong className="venture-context">{event.context}</strong>}</p><div className="choice-heading">
       <b>{auditScene?'조사 대응':'오늘의 선택'}</b>
       <span className="operation-cost"><PixelIcon name="cash"/>{auditScene?'운영비 정산 완료':<>예상 운영비 <strong>{operatingCost(s).toLocaleString()}만</strong></>}</span>
      </div>
      <div className={'choices'+(visibleChoices.length>=4?' choices-expanded':'')}>{visibleChoices.map(choice=>{
       const index=event.choices.indexOf(choice);
       const expanded=forecastPick?.anim===anim&&forecastPick.index===index;
       return <DecisionChoice key={index} state={s} event={event} choice={choice} index={index} open={expanded}
        onToggle={()=>setForecastPick(expanded?null:{anim,index})} onSelect={()=>act(index)}/>;
      })}</div></div>
      <div className="decision-footer"><span>✦ 같은 선택도 준비와 운에 따라 달라집니다.</span>{event.source&&<button onClick={()=>setModal({source:event.source})}>정책 노트 ↗</button>}</div>
    </>:s.stage==='result'?<ReportView game={s} onNext={advance} onPrevious={previous} onSource={source=>setModal({source})}/>:<>
      <div className="dossier-heading"><span>▤ 창업 2년의 최종 결산</span><b>{failed?'RESULT · FAILURE':'RESULT · COMPLETE'}</b></div>
      <div className="ending-reading"><span className={`report-tag ${failed?'bad':'good'}`}>{failed?'실패':d.id==='easy'?'스토리 완주':'클리어'}</span><h1>{s.ending.title}</h1><ReportArt scene={failed?'ledger':s.ending.id==='global'?'delivery':'feedback'}/><p>{s.ending.sub}</p><div className={`end-stamp ${failed?'bad':'good'}`}>{s.ending.stamp}</div><div className="outcome-metrics"><span>최종 자금 <b>{s.cash}만</b></span><span>신뢰도 <b>{s.trust}</b></span><span>성장도 <b>{s.growth}</b></span>{d.goal.tech&&<span>기술력 <b>{s.tech}</b></span>}</div><div className="end-goal">{goalLabel(s)}</div><EndingExtras state={s} unlockNotice={unlockNotice}/><button className="source-link" onClick={()=>setModal('journal')}>이번 회사의 결정 기록 보기 →</button><button className="ending-book-button" onClick={()=>setModal({bookEnding:s.ending.id})}>이 엔딩의 정책·사례 펼치기 →</button></div>
      <div className="page-navigation"><small>{d.label} · {businessDate(s).label} · {s.history.length}번의 결정</small><button className="primary" onClick={openSetup}>다시 도전하기 <span>↻</span></button></div>
    </>}
   </section>
  </main>
  <footer className="game-footer"><span>조달로 살아남기 · v0.9.7</span><span>{saveError?'자동 저장을 사용할 수 없습니다 · 현재 플레이는 계속할 수 있어요.':'자동 저장 · 실제 제도와 게임의 각색은 정책 노트에서 확인'}</span></footer>
 {modal&&<div className="modal-backdrop" onClick={()=>setModal(null)}><section className={`modal ${['guide','collection','sources','briefing','unlock'].includes(modal)||modal.source||modal.bookEnding?'notebook-modal':''} ${modal==='unlock'?'unlock-modal':''} ${modal==='office'?'office-modal':''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Tab'){const els=[...e.currentTarget.querySelectorAll('button:not(:disabled),a,input:not(:disabled),select:not(:disabled),[tabindex="0"]')];const first=els[0],last=els.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}}}><button className="modal-close" aria-label="닫기" onClick={()=>setModal(null)}><span className="close-icon" aria-hidden="true"/></button>
 {!(['guide','collection','sources','briefing','unlock'].includes(modal)||modal.source||modal.bookEnding)&&<div className="eyebrow">THE COMPANY NOTEBOOK</div>}
 {modal==='office'?<><h2 id="modal-title">회사 사무실</h2>{companyPanel}</>:modal==='guide'?<GameGuide/>:modal==='briefing'?<StartBriefing onContinue={()=>setModal('setup')}/>:modal==='unlock'?<UnlockPopup items={unlockNotice} onContinue={()=>setModal(null)}/>:modal==='setup'?<><h2 id="modal-title">{s.stage==='ending'?'다시 도전하기':'새 회사의 운명을 굴려보세요'}</h2><p>{s.stage==='ending'?'난이도를 고르고 주사위를 굴린 뒤 이번 회사의 시작 특전을 선택하세요.':'출근하기 전까지 기존 진행은 보존됩니다.'}</p>{setup}</>:modal==='operations'?<><h2 id="modal-title">스탯이 회사에 미치는 영향</h2><p>팀 운영과 납품 결과에 들어가는 현재 회사의 수치입니다.</p><StatGuide values={view}/>{teamCostImpact(view).text&&<p className="operation-alert">{teamCostImpact(view).text}</p>}</>:modal==='orders'?<><h2 id="modal-title">진행 중인 납품 일정</h2>{view.orders.length?view.orders.map((o,i)=><div className="source-entry" key={i}><h3>{businessDate(s,o.due).label} 납품 예정 · {o.amount}만</h3><p>생산 규모 {o.size}. 납품 성공 여부에 따라 실제 회수액이 달라집니다.</p>{s.version>=5&&<p>{deliveryForecast(view,o,d).context} · 납품일에 다시 계산</p>}</div>):<p>진행 중인 계약이 없습니다.</p>}</>:modal==='settings'?<><h2 id="modal-title" className="settings-title"><PixelIcon name="settings"/> 사무실 설정</h2><label className="toggle">배경·페이지·도장 움직임<input type="checkbox" checked={motion} onChange={e=>setMotion(e.target.checked)}/></label><label className="toggle">배경음악<input type="checkbox" checked={audioSettings.music} onChange={e=>toggleAudio('music',e.target.checked)}/></label><label className="toggle">효과음<input type="checkbox" checked={audioSettings.effects} onChange={e=>toggleAudio('effects',e.target.checked)}/></label><p>소리는 첫 조작부터 재생됩니다. 소리와 움직임 설정은 다음 실행에도 적용됩니다.</p><button className="danger" onClick={()=>setModal('restart')}>새 게임 시작하기</button></>:modal==='restart'?<><h2 id="modal-title">새로운 회사를 시작할까요?</h2><p>현재 진행은 새 게임으로 바뀝니다. 컬렉션 북의 사건·선택·엔딩은 남아 있어요.</p><label className="name-label" htmlFor="new-company">회사 이름</label><input id="new-company" maxLength={16} value={name} onChange={e=>setName(e.target.value)}/><button className="primary" onClick={openSetup}>난이도 · 주사위 설정으로 →</button><button className="source-link" onClick={()=>setModal(null)}>계속하기</button></>:modal==='journal'?<><h2 id="modal-title">우리 회사의 결정 기록</h2><div className="run-record"><b>{d.label} · {goalLabel(s)}</b>{s.startingRoll?<p>시작 주사위 [{s.startingRoll.faces.join(' · ')}]<br/>자금 {s.startingRoll.stats.cash}만 · 기술 {s.startingRoll.stats.tech} · 신뢰 {s.startingRoll.stats.trust} · 성장 {s.startingRoll.stats.growth}</p>:<p>구버전에서 이어온 회사 · 시작 주사위 기록 없음</p>}{d.id==='easy'&&<p>운영 연습 지원 {s.storySupport||0}회</p>}</div>{s.history.map(h=><div className="history-entry" key={h.turn+'-'+h.eventId}><small>{dayLabel(h.turn)} · {businessDate(s,h.turn).label} · {h.title}</small><h3>{h.choice}</h3><p>자금 {h.before.cash} → {h.after.cash}만 · 신뢰 {h.before.trust} → {h.after.trust}</p>{h.messages.filter(m=>m.kind!=='neutral').map((m,i)=><p key={i}>{m.title} — {m.text}</p>)}</div>)}</>:modal==='collection'||modal.bookEnding?<CollectionBook book={currentBook} difficulty={s} initialEnding={modal.bookEnding}/>:modal==='sources'||modal.source?<PolicyNotes initialSource={modal.source}/ >:modal.staff?<><h2 id="modal-title">{modal.staff}의 근무 메모</h2><p className="staff-status">{({sleep:'“오늘은 눈이 자꾸 감기네요…”',phone:'“잠깐만 쉬었다 할게요.”',learn:'“설명서를 보면서 익히고 있어요.”',work:'“이 작업은 이제 익숙해요!”'})[employeeMode(view)]}</p><div className="staff-facts"><p>교육·숙련 <b>{view.training}/100</b></p><p>업무 피로 <b>{view.fatigue}/100</b></p><p>직원 만족 <b>{view.morale}/100</b></p><p>생산능력 <b>{view.capacity}</b></p><p>품질관리 <b>{view.quality}</b></p></div><p>교육은 작업 능력에, 피로와 만족은 근무 상태와 사건 확률에 영향을 줍니다. 이직 사건은 팀의 공백으로 반영하고, 현재 배경 인물은 팀을 상징합니다.</p></>:null}
 </section></div>}
 </div>
}
/** 상단의 목표치는 실제 결산 판단에 쓰이는 값입니다. 목표가 없는 스탯은 현재 값만 표시합니다. */
function HudStats({values,goals,changes,pulse}){
 return <section className="hud-stats" aria-label="회사 스탯과 결산 목표">
  {HUD_FIELDS.map(([key,label,unit])=>{
   const value=values?.[key];
   const goal=goals?.[key];
   const met=goal>0&&value!=null?value>=goal:null;
   const delta=changes?.[key];
   const status=met==null?'':met?' goal-met':' goal-unmet';
   return <div className={'hud-stat '+key+status} key={key}>
    <div className="hud-stat-label"><PixelIcon name={key}/><span>{label}</span>
     {met!=null&&<span className="sr-only">{met?'목표 충족':'목표 미충족'}</span>}
    </div>
    <strong className="hud-stat-reading">
     {value==null?'?':value.toLocaleString()}{(!goal&&value!=null)&&unit}
     {goal>0&&<span className="hud-stat-goal" title="결산 목표"><span className="hud-stat-slash" aria-hidden="true"> / </span><span className="sr-only">결산 목표 </span>{goal.toLocaleString()}{unit}</span>}
    </strong>
    {delta!=null&&<span key={pulse} className={'hud-stat-change '+(delta>0?'positive':'negative')} role="status">
     <span className="sr-only">{label} </span>{delta>0?'+':'−'}{Math.abs(delta).toLocaleString()}{key==='cash'?'만원':''}
    </span>}
   </div>;
  })}
 </section>;
}

function BusinessCard({state}){
 const late=secondYear(state);
 const goals=finalGoals(state);
 const pending=state.version>=8&&state.stage==='event'?pendingCount(state):0;
 const covered=state.stage==='event'&&state.violations?.some(item=>item.status==='covered');
 return <section className="business-card" aria-label="창업 진행">
  <div><span><PixelIcon name={late?'growth':'cash'}/>{late?'확장기':'창업기'}</span><b>{businessStrategy(state)}</b></div>
  {covered&&<small className="audit-warning">제재 보류 중 · 재조사 적발률 {coverupRisk(auditRisk(state.violations.length))}%</small>}
  {pending>0&&!covered&&<small className="audit-warning">미해결 거래 {pending}건 · 조사 시 적발률 {auditRisk(state.violations?.length||pending)}%</small>}
  {state.staffGapUntil>=state.turn&&<small className="negative">검사 공백 · {businessDate(state,state.staffGapUntil).label}까지</small>}
  {late&&state.difficulty!=='easy'&&<small>거래 규모 ×{cashScale(state).toFixed(2)}</small>}
  {state.difficulty!=='easy'&&<div className="business-reserve"><small>결산 현금 <b>{state.cash.toLocaleString()} / {goals.cash.toLocaleString()}만</b></small><progress value={Math.min(goals.cash,Math.max(0,state.cash))} max={goals.cash} aria-label="결산 현금 목표 진행"/></div>}
 </section>;
}

function EndingExtras({state,unlockNotice}){
 const profiles=companyProfiles(state),missions=achievedMissions(state),perk=perkById(state.perkId);
 const log=state.perkLog||[];
 const cash=log.reduce((sum,item)=>sum+(item.cash||0),0);
 const fatigue=log.reduce((sum,item)=>sum+(item.fatigue||0),0);
 const training=log.reduce((sum,item)=>sum+(item.training||0),0);
 const tech=log.reduce((sum,item)=>sum+(item.tech||0),0);
 const oddsUses=log.filter(item=>item.chance).length;
 return <div className="ending-extras">
  {modern(state)&&<section className="business-ending"><h2>운영 기록 · {businessStrategy(state)}</h2><p>핵심 직원 이탈 {state.departures||0}회</p>{state.difficulty==='hard'&&<ul>{credentials(state).map(item=><li key={item.id} className={item.met?'credential-met':''}><span aria-hidden="true">{item.met?'✓':'○'}</span> {item.label}<span className="sr-only"> {item.met?'달성':'미달성'}</span></li>)}</ul>}</section>}
  {unlockNotice.length>0&&<section className="unlock-reveal" role="status"><span className="unlock-stamp" aria-hidden="true">해금</span><h2>컬렉션에 새 기록이 들어왔어요</h2><ul>{unlockNotice.map(([type,title],index)=><li key={index}><small>{type}</small> {title}</li>)}</ul></section>}
  {state.version>=5&&<section className="company-profiles"><h2>이번 회사의 분류</h2><div>{profiles.map(item=><article key={item.id}><b>{item.title}</b><small>{item.description}</small></article>)}</div>{!!missions.length&&<p>달성한 칭호 · {missions.map(m=>m.title).join(' · ')}</p>}</section>}
  {perk&&<section className="perk-ledger"><h2><PixelIcon name={perk.icon}/>{perk.title} · 특전 기록</h2><p>발동 {log.length}회{oddsUses?` · 확률 보정 적용 ${oddsUses}회`:''}</p><StatDeltas effects={{cash,fatigue,training,tech}}/></section>}
 </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
