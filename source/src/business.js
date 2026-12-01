/** DAY는 판단 순번입니다. 날짜는 기기 시간대와 관계없이 게임 달력에서 결정합니다. */
const hardExtraMonths=[13,16,19,21];
const months=Array.from({length:24},(_,i)=>i);
const monthDate=(month,day=5)=>({year:2026+Math.floor(month/12),month:month%12+1,day});
const normalDates=months.map(month=>monthDate(month));
const hardDates=months.flatMap(month=>hardExtraMonths.includes(month)?[monthDate(month),monthDate(month,20)]:[monthDate(month)]);
const easyDates=Array.from({length:18},(_,i)=>monthDate(Math.round(i*23/17)));
const datesFor=s=>s.version<5?normalDates.slice(0,12):s.difficulty==='hard'?hardDates:s.difficulty==='easy'?easyDates:normalDates;

export const modern=s=>s.version>=7;
export const dayLabel=day=>'DAY '+String(Math.max(1,day)).padStart(2,'0');
export function businessDate(state,day=state.turn){
 const dates=datesFor(state);
 const {year,month,day:date}=dates[Math.min(dates.length,Math.max(1,day||1))-1];
 return {year,month,day:date,label:`${year}년 ${month}월 ${date}일`};
}
export const secondYear=s=>modern(s)&&businessDate(s).year===2027;
export function hardCheckpoint(s){
 if(!modern(s)||s.difficulty!=='hard')return null;
 const date=businessDate(s);
 return date.day===20?['margin-check','schedule-collision','team-pressure','final-commitments'][hardExtraMonths.indexOf(12+date.month-1)]:null;
}

export const STRATEGIES={
 research:'개발 중심',pressure:'야근 밀어붙이기',shadow:'위험 거래',quality:'품질과 신뢰',steady:'현금·소량 납품'
};
export function businessStrategy(s){
 const entries=Object.entries(s.strategy||{}).filter(([id,count])=>Object.hasOwn(STRATEGIES,id)&&count>0).sort((a,b)=>b[1]-a[1]);
 if(!entries.length)return '운영 방향을 찾는 중';
 const [id]=entries[0];
 return entries[1]&&entries[1][1]>=entries[0][1]*.75?'혼합 운영':STRATEGIES[id];
}

export function classifyChoice(event,choice){
 if(choice.illegal)return 'shadow';
 if(choice.strategy)return choice.strategy;
 const {cash=0,fatigue=0,morale=0,quality=0,tech=0}=choice.effect;
 if(fatigue>=12&&(cash>0||morale<0))return 'pressure';
 if(choice.chance?.stat==='tech'||choice.set?.research||tech>=8&&cash<0)return 'research';
 if(quality>0||choice.set?.maintained||choice.set?.manual)return 'quality';
 if(choice.order?.size===1||cash>=60&&fatigue<10)return 'steady';
 return null;
}

/** 2년 차의 거래 단위와 회사 규모를 금액에만 적용합니다. 계약 금액은 체결 때 고정됩니다. */
export function cashScale(s){
 if(!secondYear(s)||s.difficulty==='easy')return 1;
 return (s.difficulty==='hard'?1.43:1.32)+Math.min(.22,((s.staff||0)+Math.max(0,(s.capacity||1)-1))*.055);
}
export function actualChoice(s,c){
 const factor=cashScale(s);
 if(factor===1||c.invest||c.escape||c.fixedCash)return c;
 function adjust(change){
  return change.cash?{...change,cash:Math.sign(change.cash)*Math.round(Math.abs(change.cash)*factor)}:change;
 }
 return {...c,effect:adjust(c.effect),order:c.order&&{...c.order,amount:Math.round(c.order.amount*factor)},
  chance:c.chance&&{...c.chance,yes:adjust(c.chance.yes),no:adjust(c.chance.no)}};
}
export function concurrentLoad(s,due=s.turn){
 return (s.orders||[]).filter(order=>order.due<=due).reduce((sum,order)=>sum+order.size,0);
}
export function credentials(s){
 const y=s.yearAchievements||{};
 return [
  {id:'large',label:'대형 납품 완료',met:!!y.large},
  {id:'trial',label:'현장 실증 성공',met:!!y.trial},
  {id:'repeat',label:'소량 계약 3건 이행',met:(y.small||0)>=3},
  {id:'recovery',label:'위기 수습 후 납품',met:!!y.recovery},
  {id:'export',label:'해외 거래 후 후속 납품',met:!!(y.export&&y.fulfilled)}
 ];
}
/** 이미 쌓인 위험과 준비로 인수인계 피해를 계산합니다. 가상의 운영 사건입니다. */
export function resignationImpact(s){
 const late=secondYear(s);
 const prepared=s.manual&&(s.training>=32||s.successor);
 const assigned=(s.orders||[]).filter(o=>o.due>=s.turn&&o.due<=s.turn+2).length;
 const extra=late?Math.min(115,30+assigned*32+(s.staff||0)*10):0;
 const loss=Math.min(s.training,late?(prepared?8:s.manual?15:25):(s.manual?5:18));
 const cash=Math.round((35+extra)*(prepared?.55:1));
 return {prepared,assigned,loss,cash,days:late?(prepared?0:s.manual?1:2):0};
}
