import React,{useId} from 'react';
import {percent} from './operations.js';

const pointLabel=delta=>(delta>0?'+':'')+delta+'%p';

/** 상세 버튼은 선택과 분리되어 있어 정보를 읽어도 선택이 확정되지 않습니다. */
export function ForecastDetails({forecast,delivery,open,onToggle,choiceLabel,children}){
 const id=useId();
 const label=delivery?'납품 성공':'도전 성공';
 return <div className="forecast-detail">
  <div className="forecast-summary">
   {forecast&&<span>{label} <b>{percent(forecast.probability)}</b></span>}
   <button type="button" className="forecast-toggle" aria-expanded={open} aria-controls={id} aria-label={choiceLabel+' 상세 '+(open?'접기':'보기')} onClick={onToggle}>
    {open?'접기 −':'상세 +'}
   </button>
  </div>
  <section className="forecast-breakdown" id={id} hidden={!open} aria-label="선택 효과와 확률">
   {children}
   {forecast&&<div className="forecast-factors">
    <dl><div><dt>기본 확률</dt><dd>{percent(forecast.base)}</dd></div>{forecast.factors.map(({label,delta})=><div key={label} className={delta<0?'negative':'positive'}><dt>{label}</dt><dd>{pointLabel(delta)}</dd></div>)}</dl>
    {delivery&&<p>납품일에 회사 상태를 다시 반영해요.</p>}
   </div>}
  </section>
 </div>;
}
