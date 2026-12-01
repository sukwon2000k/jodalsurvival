import React,{useEffect,useRef,useState} from 'react';
import {events,sources} from './events.js';
import {ENDINGS,eventNote,policyFor} from './collection.js';
import {PERKS,PROFILE_TYPES,MISSIONS,unlockedPerks} from './progression.js';
import {PixelIcon,StatGuide} from './StatUI.jsx';
import {replayRouteById,unlockedReplayRoutes,routeForEnding} from './replay.js';
import ReportArt from './ReportArt.jsx';
import {eventIllustration} from './reports.js';
import {choiceDetail,hardOptionsEnabled} from './difficulty.js';
/** 실제 제도·사례와 게임용 각색을 분리해 보여 주는 공통 본문입니다. */
function PolicyArticle({id}){const p=policyFor(id);return <article className="policy-article"><span className="notebook-kicker">{p.eyebrow}</span><h3>{p.title}</h3><p className="article-lead">{p.summary}</p><section className="fact-block"><h4><span>01</span> 실제 정책·사례</h4><ul>{p.facts.map(t=><li key={t}>{t}</li>)}</ul></section><section className="adapt-block"><h4><span>02</span> 게임에서는 이렇게</h4><ul>{p.game.map(t=><li key={t}>{t}</li>)}</ul></section><div className="source-citation"><small>{p.date}</small><a href={p.url} target="_blank" rel="noreferrer">{p.name} · 공식 자료 ↗</a>{p.extra&&<a href={p.extra.url} target="_blank" rel="noreferrer">{p.extra.name} ↗</a>}</div></article>;}
export function PolicyNotes({initialSource}){const [selected,setSelected]=useState(sources[initialSource]?initialSource:'venture');return <><header className="notebook-heading"><span className="notebook-kicker">POLICY FIELD NOTES</span><h2 id="modal-title">정책 노트</h2><p>한 번에 하나씩, 실제 제도와 우리 회사의 이야기를 읽어요.</p></header><nav className="notebook-tabs" aria-label="정책 분류">{Object.entries(sources).map(([id,p])=><button key={id} aria-pressed={selected===id} onClick={()=>setSelected(id)}>{id==='fair'?'공정경쟁':p.name}</button>)}</nav><PolicyArticle key={selected} id={selected}/><p className="notebook-disclaimer">회사·사건·수치는 창작입니다. 실제 신청과 계약에는 해당 공고·법령·계약조건이 적용됩니다.</p></>;}
/** 미발견 카드는 해금 방법을, 발견 카드는 선택 기록과 정책을 표시합니다. */
export function CollectionBook({book,initialEnding,difficulty}){
 const [chapter,setChapter]=useState(initialEnding?'endings':'events');
 const [filter,setFilter]=useState('all');
 const [query,setQuery]=useState('');
 const [onlyReadable,setOnlyReadable]=useState(false);
 const [selected,setSelected]=useState(initialEnding?'ending:'+initialEnding:null);
 const detailRef=useRef(null);
 const other=chapter==='perks'?PERKS:chapter==='profiles'?PROFILE_TYPES:chapter==='missions'?MISSIONS:null;
 const unlocked=unlockedPerks(book);
 const replayUnlocked=unlockedReplayRoutes(book.endings);
 const titleOf=entry=>entry.hidden&&!entry.unlocked?'숨겨진 기록':entry.title;

 // 검색은 화면에 표시되는 제목만 사용해 아직 열리지 않은 비밀 제목을 노출하지 않습니다.
 const chapterEntries=other?other.map(item=>({...item,key:chapter+':'+item.id,
  unlocked:chapter==='perks'?unlocked.some(p=>p.id===item.id):book[chapter].includes(item.id),
  seen:chapter==='perks'&&book.usedPerks.includes(item.id)}))
  :chapter==='endings'?ENDINGS.map(e=>({...e,key:'ending:'+e.id,unlocked:book.endings.includes(e.id),type:'엔딩'}))
  :events.map(e=>({...e,key:'event:'+e.id,unlocked:book.events.includes(e.id),type:eventNote(e).type}));
 const keyword=query.trim().normalize('NFC').toLowerCase();
 const entries=chapterEntries.filter(entry=>{
  const categoryMatches=chapter!=='events'||filter==='all'||(filter==='replay'?entry.replayOnly:filter==='policy'?!!entry.source:!entry.source);
  return categoryMatches&&(!onlyReadable||entry.unlocked)&&titleOf(entry).normalize('NFC').toLowerCase().includes(keyword);
 });
 const active=entries.find(entry=>entry.key===selected)||entries.find(entry=>entry.unlocked)||entries[0];
 const count=chapterEntries.filter(entry=>entry.unlocked).length,total=chapterEntries.length;
 const route=chapter==='endings'&&active?.unlocked?routeForEnding(active.id):chapter==='events'&&active?.replayOnly?replayRouteById(active.id):null;
 useEffect(()=>{
  if(detailRef.current)detailRef.current.scrollTop=0;
 },[active?.key]);
 function openCard(key){
  setSelected(key);
  // 좁은 화면에서는 카드 설명이 목록 아래에 있으므로 누른 뒤 설명으로 바로 이동합니다.
  if(window.matchMedia?.('(max-width: 760px), (max-width: 960px) and (pointer: coarse)').matches){
   window.requestAnimationFrame(()=>{
    detailRef.current?.focus({preventScroll:true});
    detailRef.current?.scrollIntoView?.({block:'nearest'});
   });
  }
 }
 const statusOf=entry=>{
  if(entry.unlocked)return entry.seen?'사용해 봄':other?'해금됨':'발견함';
  return replayUnlocked.some(r=>r.id===entry.id)?'해금됨 · 등장 대기':'잠김';
 };
 const routeCondition=route?.endings.map(id=>ENDINGS.find(item=>item.id===id)).filter(Boolean).map(e=>e.hidden&&!book.endings.includes(e.id)?'숨겨진 엔딩':e.title).join(' / ');
 return <><header className="notebook-heading"><span className="notebook-kicker">THE COMPANY COLLECTION</span><h2 id="modal-title" className="collection-title"><PixelIcon name="collection"/> 대표님의 컬렉션 북</h2><p>만난 사건은 책갈피가 되고, 선택은 회사의 기록으로 남아요.</p><div className="collection-progress"><b>{count}<small> / {total}</small></b><span>{other?'해금한 기록':chapter==='endings'?'발견한 결말':'만난 이야기'}</span><progress max={total} value={count}/></div></header><nav className="notebook-tabs" aria-label="컬렉션 장">{[['events','사건과 선택'],['endings','엔딩'],['profiles','회사 분류'],['missions','칭호'],['perks','시작 특전']].map(([id,label])=><button key={id} aria-pressed={chapter===id} onClick={()=>{setChapter(id);setSelected(null);setQuery('');}}>{label}</button>)}</nav>{chapter==='events'&&<nav className="book-filters" aria-label="사건 종류">{[['all','전체'],['policy','정책·사례'],['management','경영 메모'],['replay','해금 사건']].map(([id,label])=><button key={id} aria-pressed={filter===id} onClick={()=>{setFilter(id);setSelected(null);}}>{label}</button>)}</nav>}
 <div className="collection-tools">
  <label className="collection-search"><span className="sr-only">컬렉션 제목 검색</span><input type="search" value={query} onChange={e=>{setQuery(e.target.value);setSelected(null);}} placeholder="기록 제목 검색"/></label>
  <label className="collection-readable"><input type="checkbox" checked={onlyReadable} onChange={e=>{setOnlyReadable(e.target.checked);setSelected(null);}}/> 읽을 수 있는 기록만</label>
  <small role="status">{entries.length}개 표시</small>
 </div>
 {!active?<div className="collection-empty"><p>조건에 맞는 기록이 없어요.</p><button type="button" className="source-link" onClick={()=>{setQuery('');setOnlyReadable(false);setFilter('all');}}>전체 기록 보기</button></div>:
 <div className="collection-layout"><div className="collection-list" aria-label="수집 카드 목록" tabIndex={0}>{entries.map((e,i)=><button key={e.key} className={`book-card ${e.unlocked?'unlocked':'locked'} ${e.key===active.key?'selected':''}`} aria-pressed={e.key===active.key} onClick={()=>openCard(e.key)}><span className="card-number">{e.unlocked?'▤':'▧'} {String(i+1).padStart(2,'0')}</span><b>{e.icon&&<PixelIcon name={e.icon}/>} {titleOf(e)}</b><small>{statusOf(e)}</small></button>)}</div><section className="book-detail" aria-label="수집 카드 설명" tabIndex={0} ref={detailRef}>{other?<article className="collection-reward"><small>{statusOf(active)}</small><h3>{active.icon&&<PixelIcon name={active.icon}/>} {titleOf(active)}</h3><p>{active.hidden&&!active.unlocked?'장부에 남은 선택이 한 회사의 결말을 바꿉니다.':active.condition||active.description}</p>{active.text&&<p>{active.text}</p>}</article>:!active.unlocked?<div className="locked-detail"><span>▧</span><h3>{titleOf(active)}</h3><p>{statusOf(active)}</p><p>{active.hardOnly?'하드에서만 등장합니다. ':''}{active.hidden?'결산 직전, 조사되지 않은 장부에 마지막 선택이 남아 있습니다.':chapter==='endings'?(active.condition||'이 엔딩을 확인하면 관련 설명이 열립니다.'):active.replayOnly?`해금 조건 · ${routeCondition} 중 하나를 확인. 해금 후에는 새 회사에 자동으로 등장할 수 있습니다.`:'선택 화면을 만나면 설명이 열리고, 실제 고른 선택에는 도장이 남습니다.'}</p></div>:<><span className="notebook-kicker">{chapter==='endings'?'ENDING MEMO':active.type==='경영 메모'?'MANAGEMENT MEMO':'POLICY STORY'}</span><h3>{active.title}</h3><ReportArt scene={chapter==='endings'?(['closed','trust','goals','sanction','shadow'].includes(active.id)?'ledger':'feedback'):eventIllustration(active.id)} compact/>{chapter==='endings'?<><p className="article-lead">{active.text}</p>{route&&chapter==='endings'&&<div className="replay-unlock"><small>해금 사건</small><strong>{route.title}</strong><p>{route.summary}</p></div>}</>:<><section className="book-scenario"><h4>당시 상황</h4><p>{active.text}</p></section><div className="choice-memories"><h4>당시 선택지</h4>{active.choices.map((c,i)=>(!c.escape&&!c.perkRequired||book.choices.includes(`${active.id}:${i}`))&&(!c.hardOnly||hardOptionsEnabled(difficulty)||book.choices.includes(`${active.id}:${i}`))&&<div key={i} className={`${book.choices.includes(`${active.id}:${i}`)?'chosen':''} ${c.illegal?'illegal-memory':''}`}><span>{String.fromCharCode(65+i)}</span><p><b>{c.label}</b><span className="choice-original-detail">{choiceDetail(active,i,difficulty)}</span><small>{book.choices.includes(`${active.id}:${i}`)?'선택 기록 있음':'아직 고르지 않은 선택'}</small></p>{book.choices.includes(`${active.id}:${i}`)&&<em>경험</em>}</div>)}</div></>}{active.source?<PolicyArticle id={active.source}/>:<div className="fact-block"><h4>{chapter==='endings'?'경영 메모':eventNote(active).type}</h4><p>{chapter==='endings'?'회사의 선택과 자원 상태에 따라 정해지는 게임 결말입니다.':eventNote(active).text}</p></div>}</>}</section></div>}<p className="notebook-disclaimer">새 회사에서도 수집 기록은 유지됩니다. 구버전 선택 기록과 발견한 엔딩도 가능한 범위에서 이어집니다.</p></>;}
const GUIDE={
 stats:{label:'스탯 설명',title:'수치가 회사에 미치는 영향',intro:'납품, 비용, 직원 상태와 결산에서 각 스탯이 하는 일을 확인하세요.',cards:[]},
 start:{label:'시작과 진행',title:'대표님, 첫 출근인가요?',intro:'한 번 고르고, 결과를 읽고, 다음 결정을 준비하세요.',cards:[['01','회사의 출발을 굴려요','난이도를 고르고 주사위로 자금·기술·신뢰·성장을 정합니다. 출근 전에는 다시 굴릴 수 있어요.'],['02','2년 동안 18~28번의 경영 판단','평소에는 결정과 결과를 한 장에서 읽어요. 납품 차질, 조사·제재, 큰 돌발 사건이 생기면 별도 보고서를 넘겨 확인하세요.'],['03','마지막 장에서 다음 턴으로','이전 장이나 새로고침으로 결과를 다시 굴리지 않습니다. 상태도 해당 페이지 시점을 보여줘요.'],['04','경험을 모으는 컬렉션 북','만난 사건·실제 선택·확인한 엔딩을 모아요. 정책 사건에는 실제 사례·출처와 각색 내용을 함께 담았습니다.']]},
 manage:{label:'회사 운영',title:'통장과 직원, 약속을 살펴봐요',intro:'큰 계약도 오늘의 운영비를 대신 내주지는 않아요.',cards:[['₩','대금은 나중에 들어와요','생산비를 먼저 쓰고 납품 시점에 회수합니다. 기본 운영비는 이지 28만이고, 노말·하드의 실제 비용은 화면에서 확인할 수 있어요. 채용은 인건비를 늘려요. 노말·하드 2년 차에는 거래 대금, 사고 대응비와 운영비가 함께 커집니다.'],['◇','좋은 준비는 미래를 바꿔요','설비·숙련·만족·품질은 납품 확률을 높이고 피로는 낮춥니다. 기술력은 연구와 큰 계약에 영향을 줍니다. 정비·방재·매뉴얼은 사고 가능성이나 피해를 줄여요.'],['♧','직원도 회사의 일부예요','피로가 높으면 졸고, 만족이 낮으면 휴대폰을 보고, 숙련이 부족하면 설명서를 확인해요. 높은 피로와 낮은 만족도는 퇴사 가능성을 높여요. 매뉴얼과 후임 교육은 퇴사 때 납품에 필요한 검사 업무를 이어가는 데 도움이 됩니다.'],['✦','시장과 사건은 매번 달라요','정비 기록, 예비재고, 직원 컨디션에 따라 사건이 달라져요. 하드에서는 돌발 악재가 두 번 연속 나왔으면 다음 경영일의 돌발 사건은 호재나 평온한 날로 이어져요.']]},
 risk:{label:'위기와 결산',title:'당장의 이익, 나중의 대가',intro:'노말·하드는 살아남는 것만으로 클리어되지 않아요.',cards:[['!','불법 수락은 고위험·중간 보상','첫 거래에서 세 번의 경영 판단이 지나면 조사가 시작돼요. 이후 세 번마다 회사 단위로 한 번 판정합니다. 누적 한 건이면 적발률 12%, 한 건마다 8%p 올라 최대 44%예요. 모두 게임 속 수치입니다.'],['▧','제재도 후속 결과예요','적발되면 경영 손실과 공공 기회 제한이 발생하고, 2년 차에는 규모에 따라 피해가 커져요. 기존 계약 이행과 민간 판매는 계속됩니다. 첫 적발에는 조사에 협조하거나 제재 보류를 노리는 비리 제안을 고를 수 있어요. 비리로 보류하면 재조사와 체포 위험이 생깁니다.'],['✓','난이도마다 목표가 달라요','이지는 연습 지원으로 이야기를 이어가요. 최신 노말은 신뢰 55·성장 49, 하드는 신뢰 66·성장 64·기술 60 이상을 요구해요. 현금 기준은 규모에 따라 높아지고 하드는 2년 차 사업 성과가 필요해요.'],['▤','실패도 책에 남는 경험','자금 고갈·신뢰 붕괴·목표 미달·결산 시 입찰 제한은 실패예요. 이지 지원도 제재 기록을 지우지 않으며 미해결 거래는 조사에서 적발되지 않아도 계속 기록에 남아요.']]}
};
export function GameGuide(){const [tab,setTab]=useState('start'),g=GUIDE[tab];return <><header className="notebook-heading"><span className="notebook-kicker">A SMALL GUIDE FOR THE CEO</span><h2 id="modal-title">플레이 안내</h2><p>필요한 부분만 펼쳐보는 대표님의 작은 설명서.</p></header><nav className="notebook-tabs" aria-label="안내 분류">{Object.entries(GUIDE).map(([id,x])=><button key={id} aria-pressed={tab===id} onClick={()=>setTab(id)}>{x.label}</button>)}</nav><section className="guide-chapter"><h3>{g.title}</h3><p>{g.intro}</p>{tab==='stats'&&<StatGuide/>}<div className="guide-cards">{g.cards.map(([n,title,text])=><article key={title}><span>{n}</span><h4>{title}</h4><p>{text}</p></article>)}</div></section><p className="notebook-disclaimer">게임 수치는 창작입니다. 실제 조건은 정책 노트의 공식 자료에서 확인하세요.</p></>;}
