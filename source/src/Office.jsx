import React from 'react';
import {employeeMode} from './engine.js';
import office from './assets/office.webp';
import staff from './assets/staff.webp';
const FRAMES={work:['0% 0%','33.333333% 0%'],learn:['66.666667% 0%','100% 0%'],sleep:['0% 100%','33.333333% 100%'],phone:['66.666667% 100%','100% 100%']};
const STATUS={work:'집중 근무',learn:'설명서 확인',sleep:'피로로 졸음',phone:'휴대폰 확인'};
/** 같은 인물의 2프레임만 교차하여 작은 반복 동작을 표현합니다. */
function Worker({name,mode,index,onClick}){const [a,b]=FRAMES[mode];return <button className={`office-worker person-${index} mode-${mode}`} onClick={onClick} aria-label={`${name} 직원 상태 보기 · ${STATUS[mode]}`} style={{backgroundImage:`url(${staff})`,'--frame-a':a,'--frame-b':b,'--staff-delay':index?'.7s':'0s'}}>{mode==='sleep'&&<span className="office-zzz">z z</span>}</button>;}
/** 사무실은 보고서보다 작은 보조 영역이며 직원 동작은 실제 현재 표시 상태를 반영합니다. */
export default function Office({state,onStaff,motion=true}){const mode=employeeMode(state);return <div className={`illustrated-office ${motion?'':'no-motion'}`}>
 <div className="office-scene">
 <img src={office} alt="두 개의 책상과 컴퓨터가 있는 따뜻한 도트 사무실"/>
 {/* 유리창 안에서만 빗줄기를 반복합니다. 창틀과 실내 소품은 그대로 보입니다. */}
 <div className="office-rain" aria-hidden="true">
  {Array.from({length:6},(_,index)=><span className={`rain-pane rain-pane-${index}`} key={index}/>)}
 </div>
 <Worker name="민수" mode={mode} index={0} onClick={()=>onStaff('민수')}/><Worker name="서진" mode={mode} index={1} onClick={()=>onStaff('서진')}/>
 </div>
 <span className="office-live"><i/> {STATUS[mode]}</span>
 {state.growth>=35&&<span className="office-parcels" title="성장에 따라 늘어난 출고 물량">▣ ▣{state.growth>=60?' ▣':''}</span>}
 </div>;}
