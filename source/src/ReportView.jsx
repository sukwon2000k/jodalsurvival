import {businessDate} from './business.js';
import React from 'react';
import {StatDelta,tone,PixelIcon} from './StatUI.jsx';
import ReportArt from './ReportArt.jsx';
import {reportPages,reportIndex} from './reports.js';
import {sources} from './events.js';
/** 이 컴포넌트는 계산을 하지 않고 이미 확정된 보고서만 표시합니다. */
function Sparkles(){
 return <span className="news-sparkles" aria-hidden="true"><i/><i/><i/><i/><i/></span>;
}

export default function ReportView({game,onNext,onPrevious,onSource}){const pages=reportPages(game),index=reportIndex(game),page=pages[index],last=index===pages.length-1;
 const hasResponse=!!game.auditOffer;
 const mood=page.kind==='good'?' news-bright':page.kind==='bad'||page.kind==='uneasy'?' news-dark':'';
 const categories=[...new Set(pages.map(p=>p.category))];
 return <>
 <div className="dossier-heading"><span>▤ 경영 업무일지</span><div className="report-date"><time>{businessDate(game).label}</time><b>{index+1} / {pages.length}쪽</b></div></div>
 {pages.length>1&&<div className="report-tabs" aria-label="보고서 구성">{categories.map(c=><span key={c} className={c===page.category?'active':''}>{c}</span>)}</div>}
 <div className={`report-reading ${page.summary?'summary-page':''}${mood}`} key={`${game.turn}-${page.id}`}>
  <div className="report-title"><span className={`report-tag ${page.kind}`}>{page.category}</span><h1>{page.title}</h1></div>
  <div className="report-image-wrap"><ReportArt scene={page.art} compact={page.summary}/>{mood===' news-bright'&&<Sparkles/>}</div>
  <div className="report-copy"><p>{page.text}</p>{page.details.map((text,i)=><p key={i}>{text}</p>)}</div>
  {page.routine?.length>0&&<ul className="routine-results">{page.routine.map((item,i)=><li key={i} className={item.kind}>{item.art&&<div className="routine-illustration"><ReportArt scene={item.art} compact/>{item.kind==='good'&&<Sparkles/>}</div>}<strong>{item.title}</strong> {item.text}{item.context&&<small>{item.context}</small>}{item.changes?.length>0&&<span className="delta-row">{item.changes.map(change=><StatDelta key={change.key} change={change}/>)}</span>}</li>)}</ul>}
  {page.ledgerText&&<p className="routine-ledger">{page.ledgerText}</p>}
  {page.summary?<div className="ledger-totals">{[['cash','자금','만'],['tech','기술력',''],['trust','신뢰도',''],['growth','성장도','']].map(([key,label,unit])=><div key={key}><span><PixelIcon name={key}/>{label}</span><b>{game.result.before[key]}{unit}<i>→</i>{game.result.after[key]}{unit}</b><small className={tone(key,game.result.after[key]-game.result.before[key])}>{game.result.after[key]-game.result.before[key]>0?'+':''}{game.result.after[key]-game.result.before[key]}</small></div>)}</div>:<div className="change-chips">{page.changes.length?page.changes.map(c=><StatDelta key={c.key} change={c}/>):<span className="neutral">{page.category==='조사·제재'?'추가 수치 변화 없음 · 조사 위험은 계속됩니다':'즉시 수치 변화 없음 · 이후 사건에 준비가 반영됩니다'}</span>}</div>}
  {page.summary&&page.changes.some(c=>['training','morale','fatigue','capacity','quality'].includes(c.key))&&<div className="operations-deltas" aria-label="직원과 설비 변화">
   {page.changes.filter(c=>['training','morale','fatigue','capacity','quality'].includes(c.key)).map(c=><StatDelta key={c.key} change={c}/>)}
  </div>}
  {page.context&&<div className={`report-context ${page.kind}`}><b>{page.category==='돌발 사건'?'사건 배경':page.category==='조사·제재'?'조사 기록':'참고 메모'}</b><p>{page.context}</p></div>}
  {(page.source||(page.summary&&game.result.source))&&<button className="policy-note-button" onClick={()=>onSource(page.source||game.result.source)}><b>오늘의 정책 · {sources[page.source||game.result.source].name}</b><span>{game.difficulty==='easy'?sources[page.source||game.result.source].text:'실제 제도와 게임의 각색 확인하기 ↗'}</span></button>}
  <span className={`small-stamp ${page.kind}`} aria-hidden="true">{page.stamp}</span>
 </div>
 <div className="page-navigation"><button className="back-page" hidden={pages.length===1} onClick={onPrevious} disabled={index===0}>← 이전 페이지</button><div className="page-dots" hidden={pages.length===1} aria-label={`${pages.length}장 중 ${index+1}번째`}><span className="mobile-page-count" aria-hidden="true">{index+1} / {pages.length}</span>{pages.map((p,i)=><i key={p.id} className={i===index?'current':''}/>)}</div><button className="primary" onClick={onNext}>{!last?'다음 페이지':game.ending?'최종 결산 보기':hasResponse?'조사 대응 선택':'다음 사건으로'} <span>→</span></button></div>
 </>;
}
