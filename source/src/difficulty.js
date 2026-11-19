/** 난이도는 게임 경제와 사건 확률만 바꿉니다. 실제 정책 조건에는 적용하지 않습니다. */
export const DIFFICULTIES = {
 easy: {id:'easy',label:'이지',english:'STORY',description:'조달정책을 배우는 이야기 모드',overhead:28,staffCost:10,incidentRate:.48,badWeight:.55,badLoss:.4,goodGain:1.1,chanceBonus:.18,deliveryBonus:.15,recovery:.65,fatiguePerTurn:1,goal:{cash:0,trust:0,growth:0}},
 normal: {id:'normal',label:'노말',english:'SURVIVAL',description:'현금과 약속을 지키는 생존 모드',overhead:70,staffCost:15,incidentRate:.76,badWeight:1.1,badLoss:1,goodGain:1,chanceBonus:0,deliveryBonus:0,recovery:.45,fatiguePerTurn:4,goal:{cash:180,trust:40,growth:30}},
 hard: {id:'hard',label:'하드',english:'CHALLENGE',description:'큰 비용과 연속 악재에 맞서는 도전',overhead:85,staffCost:22,incidentRate:.90,badWeight:1.35,badLoss:1.2,goodGain:.85,chanceBonus:-.10,deliveryBonus:-.08,recovery:.35,fatiguePerTurn:6,goal:{cash:220,trust:45,growth:40}}
};
/** 알 수 없는 난이도나 구버전 저장은 노말로 취급합니다. */
export function difficultyOf(state){return DIFFICULTIES[state?.difficulty]||DIFFICULTIES.normal;}
export function operatingCost(state){const d=difficultyOf(state);return Math.max(0,d.overhead+(state.staff||0)*d.staffCost-(state.efficient?12:0));}
export function clearGoals(state){const d=difficultyOf(state),g=d.goal;return d.id==='easy'||state.cash>=g.cash&&state.trust>=g.trust&&state.growth>=g.growth;}
export function goalLabel(state){const d=difficultyOf(state);return d.id==='easy'?'목표: 12턴 이야기 완주 · 제재 중 결산은 실패':`결산 목표: 자금 ${d.goal.cash}만 · 신뢰 ${d.goal.trust} · 성장 ${d.goal.growth}`;}

/** 선택 화면과 컬렉션에서 같은 문구와 난이도별 인건비를 사용합니다. */
export function choiceDetail(event,index,difficulty){
 const detail=event.choices[index].detail;
 return event.id==='hire'&&index===0
  ?detail.replace('15만/턴',`${difficultyOf({difficulty}).staffCost}만/턴`)
  :detail;
}
