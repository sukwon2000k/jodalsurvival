import {modern,secondYear,credentials} from './business.js';
/** 난이도는 게임 경제와 사건 확률만 바꿉니다. 실제 정책 조건에는 적용하지 않습니다. */
import {teamCostImpact} from './operations.js';

const STORY={id:'easy',label:'이지',english:'STORY',description:'조달정책을 배우는 이야기 모드',overhead:28,staffCost:10,incidentRate:.48,badWeight:.55,badLoss:.4,goodGain:1.1,chanceBonus:.18,deliveryBonus:.15,recovery:.65,fatiguePerTurn:1,goal:{cash:0,trust:0,growth:0}};
const OLD_NORMAL={id:'normal',label:'노말',english:'SURVIVAL',description:'현금과 약속을 지키는 생존 모드',overhead:70,staffCost:15,incidentRate:.76,badWeight:1.1,badLoss:1,goodGain:1,chanceBonus:0,deliveryBonus:0,recovery:.45,fatiguePerTurn:4,goal:{cash:180,trust:40,growth:30}};
const OLD_HARD={id:'hard',label:'하드',english:'CHALLENGE',description:'큰 비용과 연속 악재에 맞서는 도전',overhead:85,staffCost:22,incidentRate:.90,badWeight:1.35,badLoss:1.2,goodGain:.85,chanceBonus:-.10,deliveryBonus:-.08,recovery:.35,fatiguePerTurn:6,goal:{cash:220,trust:45,growth:40}};

export const DIFFICULTIES = {
 easy:{...STORY,turns:18},
 normal:{...OLD_HARD,id:'normal',label:'노말',english:'SURVIVAL',description:'결산까지 자금과 신뢰를 지켜야 하는 생존 모드',turns:24},
 hard:{...OLD_HARD,description:'빠르게 쌓이는 피로와 손실을 버티는 도전',turns:28,overhead:94,staffCost:26,incidentRate:.95,badWeight:1.50,badLoss:1.29,goodGain:.82,chanceBonus:-.15,deliveryBonus:-.13,recovery:.30,fatiguePerTurn:7,goal:{cash:350,trust:55,growth:55,tech:55}}
};

const BALANCED_HARD={...DIFFICULTIES.hard,incidentRate:.90,goodGain:.90};

// 진행 중인 예전 회사의 결산 길이와 난이도는 저장 당시 기준을 유지합니다.
const LEGACY = {easy:{...STORY,turns:12},normal:{...OLD_NORMAL,turns:12},hard:{...OLD_HARD,turns:12}};
export function difficultyOf(state){
 if(state?.version>=8&&state.difficulty==='hard')return BALANCED_HARD;
 const modes=state?.version<5?LEGACY:DIFFICULTIES;
 return modes[state?.difficulty]||modes.normal;
}
export function hardOptionsEnabled(state){return state?.version>=5&&state.difficulty==='hard';}
export function turnLimit(state){return difficultyOf(state).turns;}
export function operatingCost(state){
 const d=difficultyOf(state);
 // 첫해에는 점검·교육에 투자할 여유를 남기고, 확장기에는 회사 규모만큼 고정비가 올라갑니다.
 const launchAllowance=modern(state)&&!secondYear(state)&&d.id!=='easy'?(d.id==='hard'?12:9):0;
 const extra=secondYear(state)&&d.id!=='easy'?Math.round(d.overhead*.30)+Math.max(0,(state.capacity||1)-1)*6:0;
 return Math.max(0,d.overhead-launchAllowance+extra+(state.staff||0)*d.staffCost-(state.efficient?12:0)+teamCostImpact(state).cost);
}
export function clearGoals(state){
 const d=difficultyOf(state);
 if(d.id==='easy')return true;
 return Object.entries(finalGoals(state)).every(([key,value])=>state[key]>=value)
  &&(!modern(state)||d.id!=='hard'||credentials(state).some(item=>item.met));
}
export function finalGoals(state){
 const d=difficultyOf(state);
 if(!modern(state)||d.id==='easy')return d.goal;
 // 비상 현금의 기준에 최종 회사 규모를 반영합니다. 일회성 초과 피로 비용은 제외합니다.
 const monthly=d.overhead+Math.round(d.overhead*.30)+(state.staff||0)*d.staffCost+Math.max(0,(state.capacity||1)-1)*6-(state.efficient?12:0);
 return d.id==='hard'
  ?{cash:Math.max(650,monthly*3),trust:66,growth:64,tech:60}
  :{cash:Math.max(420,monthly*2),trust:55,growth:49};
}
export function goalLabel(state){
 const d=difficultyOf(state),g=finalGoals(state);
 return d.id==='easy'?`목표: 이야기 완주 · 제재 중 결산은 실패`:
  `결산 목표: 자금 ${g.cash}만 · 신뢰 ${g.trust} · 성장 ${g.growth}`+(g.tech?` · 기술 ${g.tech}`:'')+(modern(state)&&d.id==='hard'?' · 2년 차 사업 성과 1개':'');
}

/** 선택 화면과 컬렉션에서 같은 문구와 난이도별 인건비를 사용합니다. */
export function choiceDetail(event,index,difficulty){
 const detail=event.choices[index].detail;
 return event.id==='hire'&&index===0
  ?detail.replace('15만/턴',`${difficultyOf(typeof difficulty==='string'?{difficulty}:difficulty).staffCost}만/턴`)
  :detail;
}
