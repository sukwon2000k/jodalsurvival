import React from 'react';
import {COVERUP_CHANCE,coverupRisk} from './auditScene.js';
import {actualChoice,businessDate} from './business.js';
import {difficultyOf,operatingCost,turnLimit} from './difficulty.js';
import {auditRisk,available,procurementBlocked} from './engine.js';
import {chanceForecast,deliveryForecast,requirementText,requirementsMet} from './operations.js';
import {perkDiscount,perkTrainingBonus} from './progression.js';
import {ForecastDetails} from './ForecastDetails.jsx';
import {StatDeltas} from './StatUI.jsx';

const preparations={
 manual:'업무 매뉴얼 확보',reserve:'예비재고 확보',protected:'방재 준비',research:'연구 경로 열림',
 efficient:'운영비 매 경영일 12만 절감',fair:'독자 대응 기록',maintained:'설비 정비',exportPrepared:'해외 준비 기록',
 venture:'공공판로 준비 기록',successor:'후임 교육',testData:'시험 기록'
};
const boundedStats=['training','morale','fatigue','tech'];

/** 화면의 전망은 선택의 즉시 효과까지만 반영합니다. 실제 정산은 엔진이 처리합니다. */
function projectChoice(state,choice,effects){
 const projected={...state};
 for(const key of boundedStats)projected[key]=Math.max(0,Math.min(100,state[key]+(effects[key]||0)));
 projected.capacity=Math.max(1,state.capacity+(effects.capacity||0));
 projected.quality=state.quality+(effects.quality||0);
 projected.staff=state.staff+(effects.staff||0);
 Object.assign(projected,choice.set);
 if(choice.healGap)projected.staffGapUntil=0;
 return projected;
}

export default function DecisionChoice({state,event,choice:original,index,open,onToggle,onSelect}){
 const enabled=available(state,original);
 const choice=actualChoice(state,original);
 const discount=perkDiscount(state,choice);
 const trainingBonus=perkTrainingBonus(state,event,choice);
 const effects={...choice.effect};
 if(discount)effects.cash+=discount;
 if(trainingBonus)effects.training+=trainingBonus;
 const knownEffects=choice.audit==='cooperate'&&state.auditOffer?state.auditOffer.penalty:effects;
 const changes=Object.entries(knownEffects).filter(([,value])=>value!==0);
 // 금액과 바로 비교할 수 있는 수치 최대 하나를 먼저 보여줍니다.
 const leading=changes.find(([key])=>key==='cash')??changes[0];
 const other=changes.find(([key])=>key!==leading?.[0]);
 const primaryEffects=Object.fromEntries([leading,other].filter(Boolean));
 const hiddenEffects=changes.length>2;
 const projected=projectChoice(state,choice,effects);
 const order=choice.order&&{...choice.order,due:Math.min(turnLimit(state),state.turn+choice.order.delay)};
 const difficulty=difficultyOf(state);
 const forecast=enabled&&state.version>=5&&(order?deliveryForecast(projected,order,difficulty):choice.chance?chanceForecast(state,choice,difficulty):null);
 const notes=choice.note||Object.keys(choice.set||{}).map(key=>preparations[key]).filter(Boolean).join(' · ');
 const risk=choice.audit==='cover'
  ?{short:'제재 보류 '+COVERUP_CHANCE+'%',full:'보류 성공 뒤 재조사 적발률 '+coverupRisk(auditRisk(state.violations.length))+'% (게임)'}
  :choice.escape?{short:'회사 운영 중단',full:'적발 여부에 따라 결말이 달라집니다.'}
  :choice.illegal?{short:'불법 거래',full:state.version>=8?'수락 후 조사 시 적발률 '+auditRisk((state.violations?.length||0)+1)+'% (게임)':'거래마다 조사 위험이 생깁니다.'}:null;
 const afterCost=operatingCost(projected);
 const balance=state.cash+(effects.cash||0)-afterCost;
 const cashWarning=enabled&&!choice.audit&&balance<=0&&((effects.cash||0)<0||afterCost>operatingCost(state));
 const hasDetails=enabled&&(forecast||hiddenEffects||choice.chance||order||discount||trainingBonus||notes||risk||cashWarning);
 const locked=procurementBlocked(state)&&(choice.order||choice.publicOpportunity)?'공공 기회 제한 중':!requirementsMet(state,choice)?requirementText(choice)+' 필요':'자금 부족';

 return <div className="choice-card">
  <button type="button" className={'choice'+(choice.illegal?' illegal-choice':'')} onClick={onSelect} disabled={!enabled}>
   <span className="choice-index">{String.fromCharCode(65+index)}</span>
   <span className="choice-label"><b>{choice.label}</b>{enabled?
    <span className="choice-effects choice-glance">
     {changes.length>0&&<StatDeltas effects={primaryEffects}/>}
     {risk&&<small className="negative">{risk.short}</small>}
     {cashWarning&&<small className="choice-cash-warning">{balance<0?'운영비 부족 예상':'잔액 0만 예상'}</small>}
    </span>:<small>{locked}</small>}
   </span>
   <span className="choice-arrow" aria-hidden="true">↗</span>
  </button>
  {hasDetails&&<ForecastDetails forecast={forecast} delivery={!!order} open={open} onToggle={onToggle} choiceLabel={choice.label}>
   {hiddenEffects&&<div className="choice-effect-line"><em>{choice.audit==='cooperate'?'확정':'즉시'}</em><StatDeltas effects={knownEffects}/></div>}
   {order&&<p>{businessDate(state,order.due).label} 정산 · 대금 {order.amount}만 · 물량 {order.size}</p>}
   {choice.chance&&<div className="choice-detail-outcomes">
    <div className="choice-effect-line"><em>성공</em>{Object.values(choice.chance.yes).some(Boolean)?<StatDeltas effects={choice.chance.yes}/>:'추가 변화 없음'}</div>
    <div className="choice-effect-line"><em>실패</em>{Object.values(choice.chance.no).some(Boolean)?<StatDeltas effects={choice.chance.no}/>:'추가 변화 없음'}</div>
   </div>}
   {notes&&<p>{notes}</p>}
   {trainingBonus>0&&<p className="positive">특전으로 교육 숙련 +{trainingBonus}</p>}
   {discount>0&&<p className="positive">특전으로 선택 비용 {discount}만 절약</p>}
   {risk&&<p className="negative">{risk.full}</p>}
   {cashWarning&&<p className="negative">이 선택의 예상 운영비 {afterCost.toLocaleString()}만 · 납품·돌발 사건 정산 전 {balance<0?Math.abs(balance).toLocaleString()+'만 부족':'잔액 0만'}</p>}
  </ForecastDetails>}
 </div>;
}
