/** 가상 경영 사건의 선택지와 수치를 한곳에서 관리합니다. */
const LABEL={cash:'자금',tech:'기술력',trust:'신뢰',growth:'성장',training:'숙련',morale:'만족',fatigue:'피로',capacity:'설비',quality:'품질관리'};
export function choice(label,effect,extra={}){
 const changes=Object.entries(effect).map(([key,value])=>`${LABEL[key]} ${value>0?'+':''}${value}${key==='cash'?'만':''}`);
 if(extra.order)changes.push(`${extra.order.delay}턴 뒤 대금 ${extra.order.amount}만 예정`);
 if(extra.chance)changes.push('성공 시 '+Object.entries(extra.chance.yes).map(([key,value])=>`${LABEL[key]} ${value>0?'+':''}${value}${key==='cash'?'만':''}`).join('·'));
 if(extra.note)changes.push(extra.note);
 return {label,effect,detail:changes.join(' · '),...extra};
}
export const event=(id,title,tag,text,choices,extra={})=>({id,title,tag,text,choices,speaker:'대표의 경영 노트',expanded:true,...extra});
export const order=(amount,size,delay,requires)=>({order:{amount,size,delay},requires});
export const trial=(p,stat,yes,no,win,lose)=>({chance:{p,stat,yes,no,win,lose}});

