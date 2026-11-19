import React,{useEffect,useRef,useState} from 'react';
import {DIFFICULTIES,goalLabel} from './difficulty.js';
import {rollCompany} from './engine.js';
const DIE_LABELS=['자금','기술력','신뢰도','성장도'];
/** 난이도 선택과 4개 주사위를 한곳에서 표시합니다. 실제 출근은 결과 확인 뒤에만 가능합니다. */
export default function SetupPanel({name,onName,difficulty,onDifficulty,roll,onRoll,onStart,motion,replayRoutes,replayChoice,onReplayChoice}){
 const [rolling,setRolling]=useState(false);const timer=useRef(null);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 function throwDice(){
  if(rolling)return;
  // 애니메이션용 수치와 실제 판정을 분리합니다. 누를 때 난수를 한 번 정하고 결과를 표시합니다.
  const seed=window.crypto?.getRandomValues?window.crypto.getRandomValues(new Uint32Array(1))[0]:Date.now();
  const result=rollCompany(seed);setRolling(true);
  timer.current=setTimeout(()=>{onRoll(result);setRolling(false);},motion?650:0);
 }
 const d=DIFFICULTIES[difficulty];
 return <div className="setup-panel">
  <label className="name-label" htmlFor="setup-company">우리 회사 이름</label>
  <input id="setup-company" maxLength={16} value={name} onChange={e=>onName(e.target.value)} placeholder="회사 이름을 지어주세요"/>
  <fieldset className="difficulty-field"><legend>이번 회사의 난이도</legend><div className="difficulty-options" role="radiogroup" aria-label="게임 난이도">{Object.values(DIFFICULTIES).map(option=><button type="button" role="radio" aria-checked={difficulty===option.id} key={option.id} className={`difficulty-option ${difficulty===option.id?'selected':''}`} disabled={rolling} onClick={()=>onDifficulty(option.id)}><small>{option.english}</small><b>{option.label}</b><span>{option.id==='easy'?'스토리와 이해':option.id==='normal'?'생존과 성장':'위험과 도전'}</span></button>)}</div></fieldset>
  <div className={`difficulty-brief ${difficulty}`}><b>{d.description}</b><p>기본 운영비 {d.overhead}만/턴 · {difficulty==='easy'?'자금·신뢰 위기 시 연습 지원':`돌발 사건 ${Math.round(d.incidentRate*100)}% · 연습 지원 없음`}</p><small>{goalLabel({difficulty})}</small></div>
  {replayRoutes.length>0&&<div className="replay-unlock replay-setup">
   <label htmlFor="replay-route">다음 회사의 해금 사건</label>
   <select id="replay-route" value={replayChoice} onChange={e=>onReplayChoice(e.target.value)}>
    <option value="random">해금 사건 중 무작위</option>
    {replayRoutes.map(route=><option key={route.id} value={route.id}>{route.title}</option>)}
    <option value="none">기본 이야기</option>
   </select>
   <p>{replayChoice==='none'?'기본 사건으로만 플레이합니다.':replayRoutes.find(route=>route.id===replayChoice)?.summary||'지금까지 해금한 사건 중 하나가 등장합니다.'}</p>
  </div>}
  <div className="dice-heading"><b>회사 운명 주사위</b><span>능력치마다 1~6</span></div>
  <div className={`dice-tray ${rolling?'rolling':''}`} aria-label="시작 능력치 주사위" aria-busy={rolling}>{DIE_LABELS.map((label,i)=><div className="die-stat" key={label}><span className="die-label">{label}</span><span role="img" aria-label={`${label} 주사위 ${roll&&!rolling?roll.faces[i]:'미결정'}`} className={`die face-${roll?roll.faces[i]:1}`}>{roll?Array.from({length:9},(_,j)=><i key={j} className={`pip pip-${j}`}/>):<b>?</b>}</span><strong>{rolling?'…':roll?Object.values(roll.stats)[i]+(i===0?'만':''):'—'}</strong></div>)}</div>
  <button className="roll-button" type="button" onClick={throwDice} disabled={rolling}><span>⚄</span> {rolling?'회사의 운명을 굴리는 중…':roll?'주사위 다시 굴리기':'주사위 굴려 회사 만들기'}</button>
  <p className="roll-help" role="status">{rolling?'잠시 후 시작 능력치가 공개됩니다.':roll?'결과를 확인하고 출근하세요. 출근 전에는 다시 굴릴 수 있어요.':'자금 700~1,200만 · 기술 15~40 · 신뢰 40~65 · 성장 3~18'}</p>
  <button className="primary start" type="button" onClick={onStart} disabled={!roll||rolling}>이 회사로 출근하기 <span>→</span></button>
 </div>
}
