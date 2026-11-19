import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Office from './Office.jsx';
import SetupPanel from './SetupPanel.jsx';
import ReportArt from './ReportArt.jsx';
import ReportView from './ReportView.jsx';
import {CollectionBook,PolicyNotes,GameGuide} from './Notebook.jsx';
import {discoverBook,normalizeBook,ENDINGS} from './collection.js';
import {routeForEnding,unlockedReplayRoutes} from './replay.js';
import bird from './assets/bird.webp';
import {difficultyOf,operatingCost,goalLabel,choiceDetail} from './difficulty.js';
import {events,sources} from './events.js';
import {initial,choose,next,available,MAX_TURNS,restoreGame,employeeMode,procurementBlocked} from './engine.js';
import {reportPages,reportIndex,previousReport,eventIllustration} from './reports.js';
import {createGameAudio} from './gameAudio.js';
import './style.css';
const SAVE='jodal-office-v1',COLLECTION='jodal-endings-v1',BOOK='jodal-book-v1',AUDIO_SETTINGS='jodal-audio-v1';
function load(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
/** 화면과 판정을 분리하고 보고서에서는 저장된 각 시점의 상태만 읽습니다. */
function App(){
 const [game,setGame]=useState(()=>restoreGame(load(SAVE,null)));
 const [name,setName]=useState('새봄 센서'),[modal,setModal]=useState(null),[motion,setMotion]=useState(true),[anim,setAnim]=useState(0),[collection,setCollection]=useState(()=>{const v=load(COLLECTION,[]);return Array.isArray(v)?v:[];}),[saveError,setSaveError]=useState(false);
 const [audio]=useState(createGameAudio);
 const [audioSettings,setAudioSettings]=useState(()=>{
  const saved=load(AUDIO_SETTINGS,{});
  return {music:saved.music!==false,effects:saved.effects!==false};
 });
 const [book,setBook]=useState(()=>normalizeBook(load(BOOK,null)));
 const [difficulty,setDifficulty]=useState('normal'),[roll,setRoll]=useState(null),[officeExpanded,setOfficeExpanded]=useState(false);
 const s=game||initial(name,0,difficulty,roll),d=difficultyOf(s),event=events.find(e=>e.id===s.eventId),playing=!!game;
 const page=game?.stage==='result'?reportPages(game)[reportIndex(game)]:null;
 const view=page?{...s,...page.snapshot}:s;
 const failed=s.ending?.cleared===false;
 const [replayChoice,setReplayChoice]=useState('random');
 // 최근 엔딩 화면에서 바로 새 게임을 열어도 해금 자격을 즉시 계산합니다.
 const unlockEndings=discoverBook(book,game,collection).endings;
 const replayRoutes=unlockedReplayRoutes(unlockEndings);
 const endingRoute=s.stage==='ending'?routeForEnding(s.ending.id):null;
 useEffect(()=>{if(!game)return;try{localStorage.setItem(SAVE,JSON.stringify(game));setSaveError(false);}catch{setSaveError(true);}},[game]);
 useEffect(()=>{setBook(prev=>{const updated=discoverBook(prev,game,collection);try{localStorage.setItem(BOOK,JSON.stringify(updated));}catch{setSaveError(true);}return JSON.stringify(updated)===JSON.stringify(prev)?prev:updated;});},[game,collection]);
 useEffect(()=>{if(!modal)return;const onKey=e=>{if(e.key==='Escape')setModal(null);};document.addEventListener('keydown',onKey);const old=document.activeElement;document.querySelector('.modal-close')?.focus();return()=>{document.removeEventListener('keydown',onKey);old?.focus?.();};},[modal]);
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
  setGame(initial(name,roll.seed,difficulty,roll,{endings:unlockEndings,routeId:replayChoice,previousRouteId:game?.replay?.id}));
  setAnim(a=>a+1);
  audio.play('choice');
  setModal(null);
 }
 function act(index){
  const updated=choose(game,index);
  if(updated===game)return;
  setGame(updated);
  setAnim(a=>a+1);
  audio.play('choice');
  audio.play('stamp',.16);
 }
 function advance(){
  const updated=next(game);
  if(updated===game)return;
  setGame(updated);
  setAnim(a=>a+1);
  audio.play('page');
  if(updated.stage==='result'||updated.stage==='ending')audio.play('stamp',.16);
 }
 function previous(){
  const updated=previousReport(game);
  if(updated===game)return;
  setGame(updated);
  audio.play('page');
 }
 function openSetup(){setReplayChoice('random');setRoll(null);setDifficulty(game?.difficulty||'normal');setModal('setup');}
 const setup=<SetupPanel name={name} onName={setName} difficulty={difficulty} onDifficulty={setDifficulty} roll={roll} onRoll={setRoll} onStart={start} motion={motion} replayRoutes={replayRoutes} replayChoice={replayChoice} onReplayChoice={setReplayChoice}/>;
 return <div className={`app game-shell ${motion?'':'no-motion'}`} onPointerDownCapture={audio.unlock} onKeyDownCapture={audio.unlock}>
  <header className="game-hud">
   <a className="brand" href="#" onClick={e=>{e.preventDefault();playing?setModal('restart'):openSetup();}}><img className="bird-logo" src={bird} alt="서류를 든 뱁새"/><span>조달로 살아남기</span></a>
   <div className="hud-turn"><b>{d.label}</b><span>{String(playing?s.turn:0).padStart(2,'0')} / {MAX_TURNS}턴</span></div>
   <section className="hud-stats" aria-label="회사 상태">{[['cash','₩','자금','만'],['tech','⚙','기술력',''],['trust','◇','신뢰도',''],['growth','♧','성장도','']].map(([key,icon,label,unit])=><div className={`hud-stat ${key}`} key={key}><i aria-hidden="true">{icon}</i><span>{label}</span><strong>{!playing&&!roll?'?':view[key].toLocaleString()}{unit}</strong></div>)}</section>
   <nav className="hud-nav"><button className="hud-book" aria-label="컬렉션 북 열기" title="컬렉션 북" onClick={()=>setModal('collection')}>▤</button><button aria-label="플레이 방법" title="플레이 방법" onClick={()=>setModal('guide')}>?</button><button aria-label="설정 열기" title="설정" onClick={()=>setModal('settings')}>⚙</button></nav>
  </header>
  <main className="game-workspace">
   <aside className={`company-aside ${officeExpanded?'expanded':''}`}>
    <button className="mobile-office-toggle" aria-expanded={officeExpanded} onClick={()=>setOfficeExpanded(v=>!v)}>▥ {view.name}<span>{officeExpanded?'사무실 접기 −':'사무실 보기 +'}</span></button>
    <div className="aside-details">
     <Office state={view} motion={motion} onStaff={person=>setModal({staff:person})}/>
     <div className="company-name"><span>▣</span><div><h2>{view.name}</h2><p>환경센서를 만드는 작은 회사</p></div><small>{view.growth>=55?'성장 중':view.growth>=30?'판로 개척':'시작 단계'}</small></div>
     <div className="employee-board">{[['숙련',view.training,'training'],['피로',view.fatigue,'fatigue'],['만족',view.morale,'morale']].map(([label,value,key])=><button key={key} onClick={()=>setModal({staff:'우리 팀'})}><span>{label}</span><div className={`status-bar ${key}`}><i style={{width:`${value}%`}}/></div><b>{value}</b></button>)}</div>
     <button className="delivery-note" onClick={()=>setModal('orders')}><span>▣</span><div>{view.orders.length?<><b>{view.orders[0].due}턴 납품 예정 · {view.orders[0].amount}만</b><small>{view.orders.length}건의 납품 일정 확인 →</small></>:<><b>진행 중인 납품 없음</b><small>감당할 수 있는 약속부터</small></>}</div></button>
     {procurementBlocked(view)&&<div className="compliance-banner"><b>공공 기회 제한 중</b><span>{view.banUntil}턴까지 · 기존 계약은 이행</span></div>}
     <div className={`goal-note ${d.id}`}><small>{d.label} · 이번 사업연도 목표</small><p>{goalLabel(s).replace('결산 목표: ','').replace('목표: ','')}</p><span>운영비 {operatingCost(view)}만/턴</span></div>
     <div className="aside-actions"><button disabled={!s.history.length} onClick={()=>setModal('journal')}>▤ 기록</button><button onClick={()=>setModal('sources')}>▱ 정책 노트</button><button onClick={()=>setModal('collection')}>▤ 컬렉션 북</button></div>
    </div>
   </aside>
   <section className={`dossier ${playing?s.stage:'welcome'} ${failed&&s.stage==='ending'?'failure':''}`} aria-label={s.stage==='result'?'선택 결과 보고서':'경영 업무일지'} aria-live="polite">
    {!playing?<>
      <div className="dossier-heading"><span>▤ 첫 사업연도의 기록</span><b>NEW GAME</b></div>
      <div className="welcome-reading"><span className="report-tag neutral">작은 회사의 큰 도전</span><h1>우리 회사의 내일은<br/>당신의 선택에.</h1><ReportArt scene="training"/><p>첫 주문, 직원 교육, 뜻밖의 위기까지.<br/>12번의 결정으로 회사의 한 해를 만들어보세요.</p><div className="welcome-points"><span>⚄ 주사위로 시작하는 회사</span><span>▤ 한 장씩 펼쳐지는 이야기</span><span>✦ 선택과 운이 만드는 결과</span></div></div>
      <div className="page-navigation"><small>가상 기업·수치로 구성한 경영 게임</small><button className="primary" onClick={openSetup}>새 회사 시작하기 <span>→</span></button></div>
    </>:s.stage==='event'?<>
      <div className="dossier-heading"><span>▤ 오늘의 경영 판단</span><b>{String(s.turn).padStart(2,'0')} / {MAX_TURNS}턴</b></div>
      <div className="decision-reading" key={anim}><div className="report-title"><span className="report-tag neutral">{event.tag}</span><h1>{event.title}</h1></div><ReportArt scene={eventIllustration(event.id)} compact/><p className="decision-speaker">{event.speaker}</p><p className="decision-text">{event.text}{event.context&&<strong className="venture-context">{event.context}</strong>}</p><div className="choice-heading"><b>어떻게 하시겠어요?</b><span>하나를 선택하면 보고서가 시작됩니다</span></div><div className="choices">{event.choices.map((c,i)=><button className={`choice ${c.illegal?'illegal-choice':''}`} key={i} onClick={()=>act(i)} disabled={!available(s,c)}><span className="choice-index">{String.fromCharCode(65+i)}</span><span><b>{c.label}</b><small>{available(s,c)?choiceDetail(event,i,d.id):procurementBlocked(s)&&(c.order||c.publicOpportunity)?'입찰 제한 중이라 새 공공 기회를 선택할 수 없어요':'자금이 부족해 선택할 수 없어요'}</small></span><span className="choice-arrow">↗</span></button>)}</div></div>
      <div className="decision-footer"><span>✦ 같은 선택도 준비와 운에 따라 달라집니다.</span>{event.source&&<button onClick={()=>setModal({source:event.source})}>정책 노트 ↗</button>}</div>
    </>:s.stage==='result'?<ReportView game={s} onNext={advance} onPrevious={previous} onSource={source=>setModal({source})}/>:<>
      <div className="dossier-heading"><span>▤ 사업연도 최종 결산</span><b>{failed?'RESULT · FAILURE':'RESULT · COMPLETE'}</b></div>
      <div className="ending-reading"><span className={`report-tag ${failed?'bad':'good'}`}>{failed?'실패':d.id==='easy'?'스토리 완주':'클리어'}</span><h1>{s.ending.title}</h1><ReportArt scene={failed?'ledger':s.ending.id==='global'?'delivery':'feedback'}/><p>{s.ending.sub}</p><div className={`end-stamp ${failed?'bad':'good'}`}>{failed?'실패':s.ending.stamp}</div><div className="outcome-metrics"><span>최종 자금 <b>{s.cash}만</b></span><span>신뢰도 <b>{s.trust}</b></span><span>성장도 <b>{s.growth}</b></span></div><div className="end-goal">{goalLabel(s)}</div>{endingRoute&&<div className="replay-unlock"><small>다음 회사에서 플레이 가능</small><strong>{endingRoute.title}</strong><p>{endingRoute.summary}</p></div>}<button className="source-link" onClick={()=>setModal('journal')}>이번 회사의 결정 기록 보기 →</button><button className="ending-book-button" onClick={()=>setModal({bookEnding:s.ending.id})}>이 엔딩의 정책·사례 펼치기 →</button></div>
      <div className="page-navigation"><small>{d.label} · {s.turn}턴 · {s.history.length}번의 결정</small><button className="primary" onClick={()=>setModal('restart')}>다시 도전하기 <span>↻</span></button></div>
    </>}
   </section>
  </main>
  <footer className="game-footer"><span>조달로 살아남기 · v0.6.1</span><span>{saveError?'자동 저장을 사용할 수 없습니다 · 현재 플레이는 계속할 수 있어요.':'자동 저장 · 실제 제도와 게임의 각색은 정책 노트에서 확인'}</span></footer>
 {modal&&<div className="modal-backdrop" onClick={()=>setModal(null)}><section className={`modal ${['guide','collection','sources'].includes(modal)||modal.source||modal.bookEnding?'notebook-modal':''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Tab'){const els=[...e.currentTarget.querySelectorAll('button:not(:disabled),a,input')];const first=els[0],last=els.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}}}><button className="modal-close" aria-label="닫기" onClick={()=>setModal(null)}><span className="close-icon" aria-hidden="true"/></button>
 {!(['guide','collection','sources'].includes(modal)||modal.source||modal.bookEnding)&&<div className="eyebrow">THE COMPANY NOTEBOOK</div>}
 {modal==='guide'?<GameGuide/>:modal==='setup'?<><h2 id="modal-title">새 회사의 운명을 굴려보세요</h2><p>출근하기 전까지 기존 진행은 보존됩니다.</p>{setup}</>:modal==='orders'?<><h2 id="modal-title">진행 중인 납품 일정</h2>{view.orders.length?view.orders.map((o,i)=><div className="source-entry" key={i}><h3>{o.due}턴 납품 예정 · {o.amount}만</h3><p>생산 규모 {o.size}. 납품 성공 여부에 따라 실제 회수액이 달라집니다.</p></div>):<p>진행 중인 계약이 없습니다.</p>}</>:modal==='settings'?<><h2 id="modal-title">사무실 설정</h2><label className="toggle">배경·페이지·도장 움직임<input type="checkbox" checked={motion} onChange={e=>setMotion(e.target.checked)}/></label><label className="toggle">배경음악<input type="checkbox" checked={audioSettings.music} onChange={e=>toggleAudio('music',e.target.checked)}/></label><label className="toggle">효과음<input type="checkbox" checked={audioSettings.effects} onChange={e=>toggleAudio('effects',e.target.checked)}/></label><p>소리는 첫 조작부터 재생됩니다. 소리 설정은 다음 실행에도 적용됩니다.</p><button className="danger" onClick={()=>setModal('restart')}>새 게임 시작하기</button></>:modal==='restart'?<><h2 id="modal-title">새로운 회사를 시작할까요?</h2><p>현재 진행은 새 게임으로 바뀝니다. 컬렉션 북의 사건·선택·엔딩은 남아 있어요.</p><label className="name-label" htmlFor="new-company">회사 이름</label><input id="new-company" maxLength={16} value={name} onChange={e=>setName(e.target.value)}/><button className="primary" onClick={openSetup}>난이도 · 주사위 설정으로 →</button><button className="source-link" onClick={()=>setModal(null)}>계속하기</button></>:modal==='journal'?<><h2 id="modal-title">우리 회사의 결정 기록</h2><div className="run-record"><b>{d.label} · {goalLabel(s)}</b>{s.startingRoll?<p>시작 주사위 [{s.startingRoll.faces.join(' · ')}]<br/>자금 {s.startingRoll.stats.cash}만 · 기술 {s.startingRoll.stats.tech} · 신뢰 {s.startingRoll.stats.trust} · 성장 {s.startingRoll.stats.growth}</p>:<p>구버전에서 이어온 회사 · 시작 주사위 기록 없음</p>}{d.id==='easy'&&<p>운영 연습 지원 {s.storySupport||0}회</p>}</div>{s.history.map(h=><div className="history-entry" key={h.turn}><small>TURN {h.turn} · {h.title}</small><h3>{h.choice}</h3><p>자금 {h.before.cash} → {h.after.cash}만 · 신뢰 {h.before.trust} → {h.after.trust}</p>{h.messages.filter(m=>m.kind!=='neutral').map((m,i)=><p key={i}>{m.title} — {m.text}</p>)}</div>)}</>:modal==='collection'||modal.bookEnding?<CollectionBook book={book} difficulty={d.id} initialEnding={modal.bookEnding}/>:modal==='sources'||modal.source?<PolicyNotes initialSource={modal.source}/ >:modal.staff?<><h2 id="modal-title">{modal.staff}의 근무 메모</h2><p className="staff-status">{({sleep:'“오늘은 눈이 자꾸 감기네요…”',phone:'“잠깐만 쉬었다 할게요.”',learn:'“설명서를 보면서 익히고 있어요.”',work:'“이 작업은 이제 익숙해요!”'})[employeeMode(view)]}</p><div className="staff-facts"><p>교육·숙련 <b>{view.training}/100</b></p><p>업무 피로 <b>{view.fatigue}/100</b></p><p>직원 만족 <b>{view.morale}/100</b></p><p>생산능력 <b>{view.capacity}</b></p><p>품질관리 <b>{view.quality}</b></p></div><p>교육은 작업 능력에, 피로와 만족은 근무 상태와 사건 확률에 영향을 줍니다. 이직 사건은 팀의 공백으로 반영하고, 현재 배경 인물은 팀을 상징합니다.</p></>:null}
 </section></div>}
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);
