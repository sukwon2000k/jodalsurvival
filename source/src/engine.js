import {events} from './events.js';
import {replayRouteById,unlockedReplayRoutes} from './replay.js';
import {snapshot,changesBetween,buildReportPages,reportPages,reportIndex} from './reports.js';
import {DIFFICULTIES,difficultyOf,operatingCost,clearGoals} from './difficulty.js';
export const MAX_TURNS=12;
/** 시드를 보관해 같은 플레이를 재현할 수 있는 의사난수 생성기입니다. */
export function rng(s){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296;}
/** 4개의 육면체 주사위로 회사를 만듭니다. 난이도와 별개로 같은 범위를 사용합니다.
 * 반환값의 seed와 faces를 저장해 시작 능력치와 이후 사건을 재현할 수 있습니다. */
export function rollCompany(seed=Date.now()){
 const generator={seed:seed>>>0};
 const faces=Array.from({length:4},()=>1+Math.floor(rng(generator)*6));
 return {seed:seed>>>0,nextSeed:generator.seed,faces,stats:statsFromFaces(faces)};
}
function statsFromFaces([cash,tech,trust,growth]){return {cash:600+cash*100,tech:10+tech*5,trust:35+trust*5,growth:growth*3};}
/** 회사 이름·난이도·주사위 결과로 새 게임을 생성합니다. 기존 저장을 변경하지 않습니다. */
export function initial(name='새봄 센서',seed=Date.now(),difficulty='normal',roll=null,replayOptions={}){
 const rolled=roll&&Array.isArray(roll.faces)&&roll.faces.length===4&&roll.faces.every(v=>Number.isInteger(v)&&v>=1&&v<=6)?roll:rollCompany(seed);
 const stats=statsFromFaces(rolled.faces);
 const state={version:4,reportIndex:0,difficulty:DIFFICULTIES[difficulty]?difficulty:'normal',name:name.trim().slice(0,16)||'새봄 센서',seed:(rolled.nextSeed??seed)>>>0,startingRoll:{seed:rolled.seed,faces:[...rolled.faces],stats:{...stats}},storySupport:0,turn:1,...stats,training:5,morale:65,fatigue:20,capacity:1,quality:0,staff:0,used:[],orders:[],collusion:null,banUntil:0,sanctioned:false,history:[],stage:'event',eventId:'first',ending:null};
 // 해금 선택과 등장 턴을 새 게임에 고정하여 이어하기에서 다시 추첨하지 않습니다.
 const routes=unlockedReplayRoutes(replayOptions.endings||[]);
 // 두 가지 이상 열렸다면 무작위에서 직전 회사의 사건을 건너뜁니다.
 const randomPool=routes.length>1?routes.filter(item=>item.id!==replayOptions.previousRouteId):routes;
 const route=replayOptions.routeId==='random'
  ?randomPool.length&&randomPool[Math.floor(rng(state)*randomPool.length)]
  :routes.find(item=>item.id===replayOptions.routeId);
 if(route)state.replay={id:route.id,turn:state.difficulty==='easy'?11:route.turn+Math.floor(rng(state)*3)};
 return state;
}
const bounded=['tech','trust','growth','training','morale','fatigue'];
/** 변화량을 일괄 적용하고 비율형 상태가 0~100 범위를 벗어나지 않게 합니다. */
function apply(s,e={}){for(const [key,value] of Object.entries(e))s[key]=(s[key]||0)+value;for(const k of bounded)s[k]=Math.min(100,Math.max(0,s[k]));s.capacity=Math.max(1,s.capacity);}
/** 제재 중에는 새 공공 납품·선정 기회를 막고, 기존 납품과 민간 판매는 유지합니다. */
export function procurementBlocked(s){return (s.banUntil||0)>=s.turn;}
export function available(s,c){return s.cash+(c.effect.cash||0)>=0&&!(procurementBlocked(s)&&(c.order||c.publicOpportunity));}
/** 조사 시점만 무작위입니다. 적발 후 손실과 제재는 난이도·운으로 바꾸지 않습니다.
 * 실제 확률·처분액·개월 수가 아니라 12턴 게임에 맞춘 고정 추상화입니다. */
export function resolveCompliance(s){
 if(!s.collusion||s.collusion.status!=='pending'||s.turn<=s.collusion.turn)return null;
 s.collusion.checks++;const probability=s.collusion.checks===1?.65:s.collusion.checks===2?.8:.9;
 if(rng(s)>=probability)return {title:'아직 끝나지 않은 위험',text:'이번 턴에는 조사 통보가 오지 않았다. 가격 합의의 위법성이 사라진 것은 아니며 다음 턴에도 조사 위험이 남는다.',kind:'neutral',context:'조사 발생률은 게임용 65% → 80% → 90%. 실제 적발률이 아닙니다.'};
 apply(s,{cash:-450,trust:-45,growth:-12});s.collusion.status='sanctioned';s.sanctioned=true;s.banUntil=s.turn+2;
 return {title:'담합 적발 · 공공입찰 제한',text:'가격 합의가 확인됐다. 조사·배상 대응 등의 경영 손실 450만, 신뢰 -45, 성장 -12. 이번 턴을 포함한 3턴 동안 새 공공 납품 제안과 게임 내 공공선정 기회가 제한된다. 기존 계약 이행은 계속된다.',kind:'bad',context:'실제 제재에는 입찰참가 제한 등이 있습니다. 450만 손실·3턴 제한은 법정 처분액·기간이 아닌 게임 규칙입니다.'};
}
/** 생존과 클리어를 구분합니다. 노말·하드는 완주 후에도 결산 목표를 충족해야 합니다. */
export function ending(s){
 if(s.cash<=0)return {id:'closed',cleared:false,title:'잠시, 문을 닫습니다',sub:'통장은 비었지만, 이번 도전의 경험은 남았습니다.',stamp:'운영 종료'};
 if(s.trust<=5)return {id:'trust',cleared:false,title:'다시 쌓아야 할 신뢰',sub:'성장보다 먼저 지켜야 할 약속이 있었습니다.',stamp:'재정비 필요'};
 if(procurementBlocked(s)&&s.sanctioned)return {id:'sanction',cleared:false,title:'닫힌 공공조달의 문',sub:'단기 이익보다 큰 손실과 입찰 제한이 남았습니다. 제재 중인 채로 사업연도를 마쳤습니다.',stamp:'입찰 제한'};
 if(!clearGoals(s))return {id:'goals',cleared:false,title:'실패 — 결산 목표 미달',sub:'정해진 결산 목표를 달성하지 못했습니다. 이번 결정 기록을 살펴보고 다시 도전해보세요.',stamp:'실패'};
 if(s.collusion?.status==='pending')return {id:'shadow',cleared:true,title:'장부에 남은 그림자',sub:'이번 결산 목표는 채웠지만 담합의 책임은 사라지지 않았습니다. 조사가 아직 발생하지 않은 결산입니다.',stamp:'위험 미해결'};
 if(s.exportSuccess&&s.growth>=45)return {id:'global',cleared:true,title:'작은 사무실, 넓은 세계',sub:'첫 해외 거래가 새로운 시장의 문을 열었습니다.',stamp:'해외 진출'};
 if(s.pilotSuccess&&s.tech>=65)return {id:'innovator',cleared:true,title:'현장을 바꾸는 기술기업',sub:'연구와 현장 경험이 우리만의 경쟁력이 되었습니다.',stamp:'혁신 성장'};
 return {id:'steady',cleared:true,title:difficultyOf(s).id==='easy'?'조달과 함께한 첫 사업연도':'작지만 단단한 회사',sub:difficultyOf(s).id==='easy'?'공공판로부터 현장 실증까지, 작은 회사의 이야기를 완주했습니다.':'사람과 약속을 지키며 결산 목표를 달성했습니다.',stamp:difficultyOf(s).id==='easy'?'스토리 완주':'클리어'};
}
/** 직원의 동작은 숙련도보다 피로·만족도를 우선해 결정합니다. */
export function employeeMode(s){return s.fatigue>=65?'sleep':s.morale<40?'phone':s.training<20?'learn':'work';}
function incident(s){
 const d=difficultyOf(s);const roll=rng(s);if(roll>=d.incidentRate)return {title:'조용한 하루',text:'오늘은 큰 돌발 상황 없이 업무를 마쳤다.',kind:'neutral'};
 // 재난의 발생은 외부 변수, 피해는 회사의 방재 준비에 따라 결정됩니다.
 const pool=[
 {w:10,run:()=>{const loss=Math.round((s.protected?35:100+Math.floor(rng(s)*100))*d.badLoss);apply(s,{cash:-loss,fatigue:s.protected?3:12});return {title:'갑작스러운 폭우',text:`${s.protected?'방재 준비 덕분에 피해를 줄였다.':'생산설비 일부가 침수됐다. 긴급 복구를 진행했다.'} 복구비 ${loss}만 지출.`,kind:'bad'};}},
 {w:s.maintained?3:12,run:()=>{const loss=Math.round((s.maintained?30:65+Math.floor(rng(s)*70))*d.badLoss);apply(s,{cash:-loss,fatigue:8});return {title:'설비가 멈췄다',text:`${s.maintained?'정비해 둔 덕분에 빠르게 복구했다.':'마모된 부품을 교체했다.'} 수리비 ${loss}만 지출.`,kind:'bad'};}},
 {w:4+s.fatigue/7+Math.max(0,55-s.morale)/3,run:()=>{const loss=Math.min(s.training,s.manual?5:18),fee=Math.round(35*d.badLoss);apply(s,{training:-loss,cash:-fee,morale:-5});return {title:'동료의 새로운 출발',text:`직원 한 명이 이직했다. ${s.manual?'남겨둔 매뉴얼이 업무 공백을 줄였다.':'숙련된 동료의 빈자리가 크다.'} 숙련 -${loss}, 인수인계 비용 ${fee}만.`,kind:'bad'};}},
 {w:5+s.training/5,run:()=>{const gain=Math.round((55+Math.floor(rng(s)*85))*d.goodGain);apply(s,{cash:gain,tech:5,morale:4});return {title:'직원의 작은 발명',text:`작업 순서를 바꿨더니 생산 효율이 좋아졌다. 비용 ${gain}만 절약, 기술 +5.`,kind:'good'};}},
 {w:7+s.trust/10,run:()=>{const gain=Math.round((65+Math.floor(rng(s)*100))*d.goodGain);apply(s,{cash:gain,growth:5});return {title:'뜻밖의 소개 주문',text:`거래처 소개로 작은 민간 주문을 처리했다. 현금 +${gain}만, 성장 +5.`,kind:'good'};}},
 {w:8,run:()=>{const loss=Math.round(45*d.badLoss);apply(s,{cash:-loss});return {title:'배송비가 올랐다',text:`예상치 못한 물류비 ${loss}만이 추가로 들었다.`,kind:'bad'};}},
 {w:6+s.quality*2,run:()=>{apply(s,{trust:6,morale:7});return {title:'현장에서 온 좋은 소식',text:'사용자가 제품의 꼼꼼한 마감에 만족했다. 신뢰 +6, 만족 +7.',kind:'good'};}}
 ];
 // 앞의 세 사건(재난·고장·이직)과 물류비 사건의 선택 가중치만 난이도로 조절합니다.
 pool.forEach((x,i)=>{if(i<3||i===5)x.w*=d.badWeight;});
 let n=rng(s)*pool.reduce((a,x)=>a+x.w,0);for(const x of pool){n-=x.w;if(n<=0)return x.run();}return pool.at(-1).run();
}
/** 순서: 즉시 비용 → 개발 결과 → 계약 정산 → 돌발 사건 → 운영비 → 종료 판정.
 * 부족한 자금의 선택은 거절하고, 입력 상태는 직접 변경하지 않습니다. */
export function choose(state,index){
 const event=events.find(e=>e.id===state.eventId);const choice=event?.choices[index];
 if(state.stage!=='event'||!choice||!available(state,choice))return state;
 const s=structuredClone(state),d=difficultyOf(state),before=snapshot(s);const messages=[];
 apply(s,choice.effect);Object.assign(s,choice.set||{});
 if(choice.illegal){s.collusion={turn:s.turn,status:'pending',checks:0};messages.push({title:'불법 경로 진입',text:'담합 제안을 수락해 단기 이익을 얻었다. 다음 턴부터 조사가 발생할 수 있다. 적발 시 450만 손실·신뢰 -45·성장 -12 및 3턴 공공 기회 제한. 이지의 연습 지원도 제재 기록을 지우지 않는다.',kind:'bad'});}
 if(choice.chance){const x=choice.chance,p=Math.max(.05,Math.min(.95,x.p+(s[x.stat]-30)/200+d.chanceBonus));const ok=rng(s)<p;apply(s,ok?x.yes:x.no);if(ok&&x.flag)s[x.flag]=true;messages.push({title:ok?'도전 성공':'예상 밖의 난관',text:ok?x.win:x.lose,kind:ok?'good':'bad'});}
 if(choice.order){s.orders.push({...choice.order,due:Math.min(MAX_TURNS,s.turn+choice.order.delay)});messages.push({title:'계약 일정 등록',text:`${Math.min(MAX_TURNS,s.turn+choice.order.delay)}턴에 납품 결과와 대금 ${choice.order.amount}만을 정산한다.`,kind:'neutral'});}
 const decisionAfter=snapshot(s);
 for(const order of s.orders.filter(o=>o.due===s.turn)){
  const deliveryBefore=snapshot(s);
  const p=Math.min(.96,Math.max(.25,.82+(s.capacity-order.size)*.09+s.training*.0015+s.quality*.025-s.fatigue*.003+d.deliveryBonus));
  const success=rng(s)<p;const received=success?order.amount:Math.round(order.amount*d.recovery);apply(s,{cash:received,trust:success?8:-16,growth:success?12:3});
  s.orders=s.orders.filter(o=>o!==order);
  messages.push({title:success?'납품 완료':'납품 차질',text:success?`약속한 물량을 납품했다. 대금 ${received}만 입금, 신뢰 +8.`:`재작업과 일정 차질로 이익이 줄었다. 순회수액 ${received}만, 신뢰 -16. 생산 여력·숙련·품질과 피로가 결과 확률에 반영됐다.`,kind:success?'good':'bad',phase:'delivery',snapshot:snapshot(s),changes:changesBetween(deliveryBefore,snapshot(s))});
 }
 s.orders=s.orders.filter(o=>o.due>s.turn);
 const complianceBefore=snapshot(s),compliance=resolveCompliance(s);
 if(compliance)messages.push({...compliance,phase:'compliance',source:'fair',snapshot:snapshot(s),changes:changesBetween(complianceBefore,snapshot(s))});
 // 각 보고서의 스냅샷을 기록합니다. 이후 페이지 이동은 이 상태를 읽기만 합니다.
 const incidentBefore=snapshot(s),unexpected=incident(s);
 unexpected.phase='incident';unexpected.snapshot=snapshot(s);unexpected.changes=changesBetween(incidentBefore,unexpected.snapshot);
 unexpected.context=unexpected.title==='갑작스러운 폭우'?(s.protected?'이전 준비: 방재 준비 완료':'방재 준비가 없어 피해가 커졌습니다.'):unexpected.title==='설비가 멈췄다'?(s.maintained?'이전 준비: 설비 정비 완료':'설비 정비를 미뤄 복구 부담이 커졌습니다.'):unexpected.title==='동료의 새로운 출발'?(s.manual?'이전 준비: 업무 매뉴얼 보존':'높은 피로·낮은 만족도는 이직 사건의 가중치를 높입니다.'):'좋은 준비는 사건의 확률이나 피해에 영향을 줍니다.';
 messages.push(unexpected);
 const overhead=operatingCost(s);apply(s,{cash:-overhead,fatigue:d.fatiguePerTurn});messages.push({title:'이번 턴 운영비',text:`임대료·인건비 등 ${overhead}만을 지출했다.`,kind:'neutral'});
 // 이지는 학습 완주를 우선합니다. 파산·신뢰 상실을 연습 지원으로 복구하고 이력에 남깁니다.
 // 실제 조달청의 자금 지원 정책이 아니라 게임 내 스토리 보조 장치입니다.
 if(d.id==='easy'&&(s.cash<=0||s.trust<=5)){
  const aid=s.cash<=0?220-s.cash:0;const trust=s.trust<=5?20-s.trust:0;
  apply(s,{cash:aid,trust});s.storySupport=(s.storySupport||0)+1;
  messages.push({title:'이지 · 운영 연습 지원',text:`${aid?`자금 ${aid}만을 보충했다. `:''}${trust?'신뢰를 20으로 복구했다. ':''}실제 지원 제도가 아닌 게임 내 완주 보조다. 다음 선택을 계속해보자.`,kind:'neutral'});
 }
 const record={turn:s.turn,eventId:event.id,title:event.title,choice:choice.label,choiceIndex:index,illegal:!!choice.illegal,messages,before,decisionAfter,after:snapshot(s),source:event.source,context:event.context,reportFormat:2};record.pages=buildReportPages(record);s.reportIndex=0;s.history.push(record);s.used.push(event.id);s.result=record;s.stage='result';
 if(s.cash<=0||s.trust<=5||s.turn>=MAX_TURNS)s.ending=ending(s);
 return s;
}
export function next(state){if(state.stage!=='result')return state;const s=structuredClone(state);
 // 마지막 장을 읽기 전에는 턴·이력·난수·자원을 변경하지 않습니다.
 if(reportIndex(s)<reportPages(s).length-1){s.reportIndex=reportIndex(s)+1;return s;}
 s.reportIndex=0;if(s.ending){s.stage='ending';return s;}s.turn++;s.stage='event';
 // 초반에 학습·품질 선택을 소개하고, 이후는 조건에 맞는 미등장 사건을 무작위 선정합니다.
 // 첫 납품의 상태와 구분해 3턴 벤처나라 사건에서 실제로 고른 준비만 인정합니다.
 const ventureChoice=s.history.find(record=>record.turn===3&&record.eventId==='venture');
 const prepared=ventureChoice?.choiceIndex===0||
  (ventureChoice?.choiceIndex==null&&ventureChoice?.choice==='제품 자료와 품질 증빙을 준비한다');
 const story={2:'team',3:'venture',4:'quality',5:prepared?'venture-inquiry':'venture-revisit',6:'research',7:'pilot',8:'fair',9:'maintenance',10:'export',11:'community',12:'last'};
 const anchor=difficultyOf(s).id==='easy'?story:{2:'team',3:'quality',12:'last'};const scheduled=s.replay?.turn===s.turn?s.replay.id:anchor[s.turn];let e=events.find(e=>e.id===scheduled);
 if(!e){const pool=events.filter(e=>!e.replayOnly&&!['first','team','quality','last','venture-inquiry','venture-revisit'].includes(e.id)&&!s.used.includes(e.id)&&(!e.when||e.when(s)));e=pool[Math.floor(rng(s)*pool.length)];}
 // 저자금 상태에서 모든 버튼이 잠기는 대신 현금 확보 사건을 제공해 진행을 보장합니다.
 if(e&&!e.choices.some(c=>available(s,c)))e=events.find(x=>x.id==='cashflow');
 s.eventId=e?.id||'last';return s;
}
export function validSave(s){return !!s&&[1,2,3,4].includes(s.version)&&(s.version===1||Object.hasOwn(DIFFICULTIES,s.difficulty))&&['event','result','ending'].includes(s.stage)&&Number.isInteger(s.turn)&&s.turn>=1&&s.turn<=12&&events.some(e=>e.id===s.eventId)&&['cash','tech','trust','growth','training','morale','fatigue','capacity','quality','staff','seed'].every(k=>Number.isFinite(s[k]))&&Array.isArray(s.history)&&Array.isArray(s.orders)&&Array.isArray(s.used);}

/** v0.1 저장은 진행·난수·자원을 그대로 보존하고 난이도만 노말로 이관합니다. */
export function restoreGame(saved){if(!validSave(saved))return null;const s={...saved,version:4,collusion:saved.collusion||null,banUntil:saved.banUntil||0,sanctioned:!!saved.sanctioned,difficulty:saved.version===1?'normal':saved.difficulty,storySupport:saved.storySupport||0};
 if(!replayRouteById(s.replay?.id)||!Number.isInteger(s.replay.turn)||s.replay.turn<4||s.replay.turn>11)delete s.replay;
 s.reportIndex=reportIndex(s);
 if(['steady','goals'].includes(s.ending?.id)&&s.ending.cleared===false)s.ending=ending(s);
 return s;
}
