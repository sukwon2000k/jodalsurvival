import {modern,secondYear,concurrentLoad} from './business.js';
import {overseas} from './progression.js';
/** 새 사업연도의 수치 효과와 화면 안내가 같은 계산을 사용합니다. */
export const STAT_GUIDE = {
 cash:{label:'자금',text:'단위는 만 원. 생산비와 운영비가 먼저 나가고 계약대금은 납품일에 들어옵니다. 노말·하드는 정산 후 0 이하면 운영 종료입니다.'},
 trust:{label:'신뢰도',text:'신뢰 기반 도전은 30을 기준으로 +10당 +5%p. 소개 주문에도 영향을 주고, 노말·하드에서 5 이하면 운영 종료입니다.'},
 growth:{label:'성장도',text:'사업 성과를 나타냅니다. 난이도별 결산 목표와 해외 진출 사건·엔딩의 조건으로 사용합니다.'},
 staff:{label:'추가 채용',text:'채용하면 이후 매 턴 고용 인당 운영비가 늘어납니다. 이지 10만, 노말 22만, 하드 26만입니다.'},
 capacity: {label:'생산설비', text:'계약 물량보다 설비가 한 단계 여유로우면 납품 성공률 +12%p. 한 단계 부족하면 -12%p. 설비 여유는 매 턴 쌓이는 피로도 줄입니다.'},
 morale: {label:'직원 만족도', text:'만족도 60을 기준으로 +10마다 납품 성공률 +3%p. 만족도가 낮으면 이직 위험도 커집니다.'},
 fatigue: {label:'직원 피로도', text:'피로가 10 오를 때마다 납품 성공률 -5%p. 65 이상이면 초과 대응비도 발생합니다.'},
 training: {label:'직원 숙련도', text:'숙련도 +10마다 납품 성공률 +3%p. 숙련과 만족도가 함께 높으면 운영비를 절약합니다.'},
 tech: {label:'기술력', text:'기술력 30을 기준으로 +10마다 기술 도전 성공률 +5%p. 일부 대형 계약의 조건이며, 여유 설비와 함께 공정 절약에도 기여합니다.'},
 quality: {label:'품질관리', text:'품질관리 +1마다 납품 성공률 +2.5%p. 일부 품질 사고의 피해도 줄어듭니다.'}
};

const clamp=(value,minimum,maximum)=>Math.min(maximum,Math.max(minimum,value));
const pct=value=>Math.round(value*100);
const visibleFactors=factors=>factors.map(([label,delta])=>({label,delta:Math.sign(delta)*Math.round(Math.abs(delta)*100)})).filter(item=>item.delta!==0);
const points=value=>`${value>=0?'+':''}${value}%p`;
export const percent=value=>`${pct(value)}%`;
export const requirementsMet=(state,choice)=>Object.entries(choice.requires||{}).every(([key,value])=>state[key]>=value);
export const requirementText=choice=>Object.entries(choice.requires||{}).map(([key,value])=>`${STAT_GUIDE[key]?.label||key} ${value} 이상`).join(' · ');

/** 납품 당일의 설비와 인력으로 성공률과 각 요인의 기여도(%p)를 구합니다. */
export function deliveryForecast(state,order,difficulty){
 const expanded=state.version>=5;
 const due=order.due||state.turn;
 const load=concurrentLoad(state,due)+(state.orders?.includes(order)?0:order.size);
 const overlap=secondYear(state)?Math.max(0,load-Math.max(order.size,state.capacity))*-.055:0;
 const gap=modern(state)&&state.staffGapUntil>=due?(state.difficulty==='hard'?-.20:-.14):0;
 const factors=[
  ['설비',(state.capacity-order.size)*(expanded?.12:.09)],
  ['숙련',state.training*(expanded?.003:.0015)],
  ['만족',expanded?(state.morale-60)*.003:0],
  ['품질',state.quality*.025],
  ['피로',-state.fatigue*(expanded?.005:.003)],
  ['난이도',difficulty.deliveryBonus],
  ['납기 겹침',overlap],['검사 공백',gap],
  ['고문이사',state.perkId==='advisor'&&order.size>=3?.10:0]
 ];
 const base=expanded?.76:.82;
 const probability=clamp(base+factors.reduce((sum,[,delta])=>sum+delta,0),expanded?.18:.25,.96);
 const shown=visibleFactors(factors);
 const breakdown=shown.map(({label,delta})=>`${label} ${points(delta)}`);
 return {probability,base,factors:shown,context:`납품 성공률 ${percent(probability)} · 기본 ${percent(base)}${breakdown.length?' · '+breakdown.join(' · '):''}`};
}

/** 도전 직전 적용되는 즉시 스탯 변화를 포함해 미리 보여 주는 확률입니다. */
export function chanceForecast(state,choice,difficulty){
 const {p,stat}=choice.chance;
 const score=clamp(state[stat]+(choice.effect[stat]||0),0,100);
 const boost=(score-30)/200;
 const perk=state.perkId==='expo'&&overseas(state.eventId)?.10:0;
 const probability=clamp(p+boost+difficulty.chanceBonus+perk,.05,.95);
 const label=STAT_GUIDE[stat]?.label||'신뢰도';
 return {probability,base:p,factors:visibleFactors([[`${label} ${score}`,boost],['난이도',difficulty.chanceBonus],['해외 전시회 배지',perk]]),context:`성공률 ${percent(probability)} · ${STAT_GUIDE[stat]?.label||'신뢰도'} ${score} (${points(pct(boost))})${perk?' · 해외 전시회 배지 +10%p':''}`};
}

/** 운영비에 반영되는 피로와 숙련 효과는 매 턴 결산에서도 안내합니다. */
export function teamCostImpact(state){
 if(!(state.version>=5))return {cost:0,text:''};
 const extra=Math.max(0,Math.ceil((state.fatigue-64)/6))*5;
 const savings=state.morale>=75&&state.training>=40?15:0;
 const efficiency=state.capacity>=2&&state.tech>=42&&state.fatigue<65?25:0;
 const reasons=[];
 if(extra)reasons.push(`피로 ${state.fatigue}로 초과 대응비 ${extra}만`);
 if(savings)reasons.push(`숙련 ${state.training}·만족 ${state.morale}로 운영비 ${savings}만 절약`);
 if(efficiency)reasons.push(`기술력 ${state.tech}·설비 ${state.capacity}로 공정비 ${efficiency}만 절약`);
 return {cost:extra-savings-efficiency,text:reasons.join(' · ')};
}
