import React,{useState} from 'react';
import {DIFFICULTIES,goalLabel} from './difficulty.js';
import {PixelIcon,StatGuide} from './StatUI.jsx';
import bird from './assets/bird.webp';

export function StartBriefing({onContinue}){
 const [tab,setTab]=useState('goals');
 return <>
  <h2 id="modal-title">첫 출근 전 안내</h2>
  <p className="brief-intro">난이도별 결산 목표와 회사 스탯을 확인하세요.</p>
  <nav className="notebook-tabs" aria-label="시작 안내">
   <button aria-pressed={tab==='goals'} onClick={()=>setTab('goals')}>결산 목표</button>
   <button aria-pressed={tab==='stats'} onClick={()=>setTab('stats')}>스탯 설명</button>
  </nav>
  {tab==='goals'?<><div className="brief-goals">{Object.values(DIFFICULTIES).map(d=><article key={d.id}>
   <h3>{d.label}<span>경영 판단 {d.turns}회</span></h3><p>{goalLabel({difficulty:d.id,version:7}).replace(/^(결산 )?목표: /,'')}</p>
  </article>)}</div><p>주사위로 시작 능력치를 정하고 특전 하나를 골라요. 경영일은 2026년 1월부터 2027년 12월까지 이어져요. 생산비는 먼저 내고 납품 대금은 정산일에 들어옵니다.</p><p>하드는 2년 차 사업 성과가 1개 필요해요. 대형 납품, 현장 실증, 소량 납품 3건, 위기 수습 후 납품, 해외 거래 후 납품 중 하나를 달성하세요.</p></>:<StatGuide/>}
  <button type="button" className="primary briefing-next" onClick={onContinue}>회사 설정으로 →</button>
 </>;
}

export function UnlockPopup({items,onContinue}){
 return <div className="unlock-popup">
  <div className="unlock-hero">
   <img src={bird} alt="서류를 든 뱁새 마스코트" width="112" height="112"/>
   <span className="pixel-icon unlock-sparkle sparkle-a" aria-hidden="true">✦</span>
   <span className="pixel-icon unlock-sparkle sparkle-b" aria-hidden="true">✦</span>
   <span className="pixel-icon unlock-sparkle sparkle-c" aria-hidden="true">✦</span>
   <span className="pixel-icon unlock-sparkle sparkle-d" aria-hidden="true">✦</span>
  </div>
  <h2 id="modal-title">새 기록 해금!</h2>
  <ul className="unlock-items">{items.map(([type,title])=><li key={type+title}><PixelIcon name={type==='시작 특전'?'트로피':'quality'}/><div><small>{type}</small><strong>{title}</strong></div></li>)}</ul>
  <button className="primary" type="button" onClick={onContinue}>결산으로 돌아가기</button>
 </div>;
}
