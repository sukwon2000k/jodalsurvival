import {AUDIT_RESPONSE,COVERUP_CHANCE,auditFine,coverupRisk} from './auditScene.js';
import {modern,secondYear,hardCheckpoint,businessDate,classifyChoice,cashScale,actualChoice,resignationImpact} from './business.js';
import {unlockedPerks,perkDiscount,perkTrainingBonus,logPerk,caughtCount,pendingCount,companyProfiles,overseas,supplyIncidents} from './progression.js';
import {events} from './events.js';
import {replayRouteById,unlockedReplayRoutes} from './replay.js';
import {snapshot,changesBetween,buildReportPages,reportPages,reportIndex} from './reports.js';
import {DIFFICULTIES,difficultyOf,operatingCost,clearGoals,turnLimit,hardOptionsEnabled} from './difficulty.js';
import {chanceForecast,deliveryForecast,requirementsMet,teamCostImpact} from './operations.js';
import {expansionIncidents,hardRecoveryIncidents,pickHardIncident,resignationStory} from './incidents.js';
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
 const state={version:replayOptions.legacyCalendar?6:9,strategy:{},yearAchievements:{},perkId:'bare',perkLog:[],violations:[],reportIndex:0,difficulty:DIFFICULTIES[difficulty]?difficulty:'normal',name:name.trim().slice(0,16)||'새봄 센서',seed:(rolled.nextSeed??seed)>>>0,startingRoll:{seed:rolled.seed,faces:[...rolled.faces],stats:{...stats}},storySupport:0,turn:1,...stats,training:5,morale:65,fatigue:20,capacity:1,quality:0,staff:0,used:[],orders:[],collusion:null,banUntil:0,sanctioned:false,history:[],stage:'event',eventId:'first',ending:null};
 // 해금 선택과 등장 턴을 새 게임에 고정하여 이어하기에서 다시 추첨하지 않습니다.
 const routes=unlockedReplayRoutes(replayOptions.endings||[]);
 // 이전 호출자의 수동 선택은 저장 호환용으로 두고, 현재 UI는 미발견을 자동 우선합니다.
 const unseen=routes.filter(item=>!replayOptions.seenEvents?.includes(item.id));
 const eligible=unseen.length?unseen:routes;
 const autoPool=eligible.length>1?eligible.filter(r=>r.id!==replayOptions.previousRouteId):eligible;
 const book={...replayOptions.book,endings:replayOptions.endings||replayOptions.book?.endings||[]};
 const perk=unlockedPerks(book).find(item=>item.id===replayOptions.perkId&&(modern(state)||!['lab-pass','weekend-order','address-book'].includes(item.id)));
 if(perk)state.perkId=perk.id;
 if(state.perkId==='prize'){
  const delta=Math.min(100-state.tech,5);
  apply(state,{cash:100,tech:delta});
  logPerk(state,[],'시작 자금 +100만, 기술 +'+delta,{cash:100,tech:delta});
 }
 if(modern(state)&&state.perkId==='lab-pass'){apply(state,{tech:5});state.testData=true;logPerk(state,[],'시험실 자료와 기술 +5를 가지고 시작했습니다.',{tech:5});}
 if(modern(state)&&state.perkId==='weekend-order'){apply(state,{cash:95,fatigue:10});logPerk(state,[],'급행 계약으로 자금 +95만, 피로 +10.',{cash:95,fatigue:10});}
 if(state.perkId==='manual'){state.manual=true;logPerk(state,[],'업무 매뉴얼을 가지고 출근했습니다.');}
 // 두 가지 이상 열렸다면 무작위에서 직전 회사의 사건을 건너뜁니다.
 const randomPool=routes.length>1?routes.filter(item=>item.id!==replayOptions.previousRouteId):routes;
 const route=replayOptions.autoReplay
  ?autoPool.length&&autoPool[Math.floor(rng(state)*autoPool.length)]
  :replayOptions.routeId==='random'
  ?randomPool.length&&randomPool[Math.floor(rng(state)*randomPool.length)]
  :routes.find(item=>item.id===replayOptions.routeId);
 if(route)state.replay={id:route.id,turn:state.difficulty==='easy'?11:(modern(state)?Math.max(6,route.turn):route.turn)+Math.floor(rng(state)*3)};
 return state;
}
const bounded=['tech','trust','growth','training','morale','fatigue'];
/** 변화량을 일괄 적용하고 비율형 상태가 0~100 범위를 벗어나지 않게 합니다. */
function apply(s,e={}){for(const [key,value] of Object.entries(e))s[key]=(s[key]||0)+value;for(const k of bounded)s[k]=Math.min(100,Math.max(0,s[k]));s.capacity=Math.max(1,s.capacity);}
/** 제재 중에는 새 공공 납품·선정 기회를 막고, 기존 납품과 민간 판매는 유지합니다. */
export function procurementBlocked(s){return (s.banUntil||0)>=s.turn;}
export function choiceVisible(s,c){
 return (!c.hardOnly||hardOptionsEnabled(s))&&(!c.perkRequired||s.version>=6&&s.perkId===c.perkRequired&&s.investorOffer&&s.turn<=turnLimit(s)-6)
  &&(!c.escape||s.version>=6&&s.turn===turnLimit(s)&&pendingCount(s)>=2&&caughtCount(s)===0&&!s.auditOfferUsed);
}
export function available(s,c){return choiceVisible(s,c)&&(c.audit==='cooperate'||s.cash+(actualChoice(s,c).effect.cash||0)+perkDiscount(s,actualChoice(s,c))>=0)&&requirementsMet(s,c)&&!(procurementBlocked(s)&&(c.order||c.publicOpportunity));}
const AUDIT_INTERVAL=3;
const violationsOf=s=>s.violations?.length?s.violations:s.collusion?[s.collusion]:[];

/** 조사 한 번에 적용하는 게임 내 적발률입니다. 거래 이력만 누적되고 미적발 횟수는 반영하지 않습니다. */
export function auditRisk(total){
 return total>0?Math.min(44,12+(total-1)*8):0;
}

/** 예정 경영일에 회사 단위로 한 번만 판정합니다. 기존 저장은 이전 방식으로도 처리할 수 있습니다. */
export function resolveCompliance(s){
 const active=violationsOf(s);
 const pending=active.filter(item=>item.status==='pending'||(s.version>=9&&item.status==='covered'));
 const covered=s.version>=9?pending.find(item=>item.status==='covered'):null;
 if(!pending.length)return null;

 const usesCalendar=s.version>=8;
 let reportContext='손실·조사 확률·제한 기간과 체포 분기는 가상의 게임 규칙입니다.';
 let due;
 if(usesCalendar){
  // 여러 건이 있어도 회사 조사 일정은 한 개이며, 가장 오래된 미해결 건부터 확인합니다.
  const oldest=covered||pending.reduce((first,item)=>item.turn<first.turn?item:first);
  const auditDay=s.nextAuditTurn??oldest.turn+AUDIT_INTERVAL;
  if(s.turn<auditDay)return null;
  s.nextAuditTurn=s.turn+AUDIT_INTERVAL;
  due=[oldest];
  reportContext=`누적 불법 거래 ${active.length}건 · 이번 조사 적발률 ${auditRisk(active.length)}% (게임 규칙)`;
  if(covered)reportContext="보류된 거래 재조사 · 적발률 "+coverupRisk(auditRisk(active.length))+"% (게임 규칙)";
 }else{
  due=pending.filter(item=>s.turn>=(item.auditAt||item.turn+1));
  if(!due.length)return null;
 }

 const detected=due.filter(item=>{
  item.checks=(item.checks||0)+1;
  const probability=usesCalendar?(item===covered?coverupRisk(auditRisk(active.length)):auditRisk(active.length))/100:modern(s)?Math.min(.77,.24+(item.checks-1)*.11+(secondYear(s)?.13:0)):item.checks===1?.65:item.checks===2?.8:.9;
  if(rng(s)>=probability)return false;
  item.status='sanctioned';
  return true;
 });
 if(usesCalendar&&!active.some(item=>item.status==='pending'||item.status==='covered'))delete s.nextAuditTurn;
 if(!detected.length)return {
  title:usesCalendar?'조사 통보 · 이번에는 미적발':'아직 끝나지 않은 위험',
  text:covered?'이번 재조사는 별다른 소식 없이 끝났다. 보류된 거래는 여전히 미해결 상태다.':usesCalendar?'조사팀은 이번에 별다른 사실을 확인하지 못했다. 세 번의 경영 판단이 지나면 미해결 거래를 다시 확인한다.':'이번 턴에는 조사 통보가 오지 않았다. 다음 경영일에도 조사 위험이 남는다.',
  kind:'neutral',context:usesCalendar?reportContext:modern(s)?'시간이 지날수록 조사 가능성이 높아집니다.':'건별 첫 조사 65%, 다음 80%, 이후 90%는 게임 규칙입니다.'
 };
 if(s.version>=9&&!covered&&!s.auditOfferUsed&&caughtCount(s)===1){
  const item=detected[0];
  item.status='flagged';
  s.auditOfferUsed=true;
  s.auditOffer={index:active.indexOf(item),penalty:auditFine(cashScale(s),secondYear(s))};
  s.violations=active;
  return {title:'지나간 거래가 돌아왔다',text:'조사팀이 지난 거래 한 건의 문제를 확인했다. 제재를 앞두고 직원들이 대표의 답을 기다린다.',kind:'bad',art:'audit-room',context:reportContext};
 }
 if(covered){
  const penalty=covered.penalty||auditFine(cashScale(s),secondYear(s));
  apply(s,{...penalty,trust:penalty.trust-10});
  s.sanctioned=true;
  s.banUntil=s.turn+2;
  s.arrested=true;
  return {title:'덮어 둔 장부가 다시 열렸다',text:'보류됐던 거래와 비리 시도가 재조사에서 드러났다. 대표가 체포되면서 회사의 업무가 멈췄다.',kind:'bad',art:'audit-room',context:reportContext};
 }
 const fine=modern(s)?Math.round(320*cashScale(s)):450;
 const trustLoss=modern(s)?(secondYear(s)?34:28):45;
 const count=detected.length;
 apply(s,{cash:-fine*count,trust:-trustLoss*count,growth:-12*count});
 s.sanctioned=true;
 s.banUntil=s.turn+2;
 if(s.version>=6&&caughtCount(s)>=2)s.arrested=true;
 return {title:s.arrested?'반복 적발 · 대표 체포':detected[0].eventId&&detected[0].eventId!=='fair'?'부당 거래 적발 · 공공입찰 제한':'담합 적발 · 공공입찰 제한',
  text:`${count}건 적발. 경영 손실 ${fine*count}만·신뢰 -${trustLoss*count}·성장 -${12*count}. 이번 경영일 포함 세 번의 판단 동안 새 공공 기회가 제한된다.${s.arrested?' 반복 위반으로 대표 체포 결말에 도달했다.':''}`,
  kind:'bad',context:reportContext};
}
/** 생존과 클리어를 구분합니다. 노말·하드는 완주 후에도 결산 목표를 충족해야 합니다. */
export function ending(s){
 if(s.arrested)return {id:'arrest',cleared:false,title:'닫힌 조사실의 문',sub:s.violations?.some(item=>item.penalty&&item.status==='sanctioned')?'보류됐던 거래와 비리 시도가 드러났다. 직원들이 문을 닫고 사무실을 나섰다.':'두 건 이상의 위반이 확인되어 대표가 체포됐다. 결국 회사도 문을 닫았다.',stamp:'체포'};
 if(s.endingAction==='escape'&&s.turn===turnLimit(s)&&pendingCount(s)>=2&&!caughtCount(s)&&!s.auditOfferUsed)return {id:'escape',cleared:false,title:'동남아로…',sub:'대표는 회사를 떠났습니다. 직원과 거래처에는 마무리되지 않은 약속이 남았습니다.',stamp:'미해결'};
 if(s.cash<=0)return {id:'closed',cleared:false,title:'잠시, 문을 닫습니다',sub:'통장은 비었지만, 이번 도전의 경험은 남았습니다.',stamp:'운영 종료'};
 if(s.trust<=5)return {id:'trust',cleared:false,title:'다시 쌓아야 할 신뢰',sub:'성장보다 먼저 지켜야 할 약속이 있었습니다.',stamp:'재정비 필요'};
 if(procurementBlocked(s)&&s.sanctioned)return {id:'sanction',cleared:false,title:'닫힌 공공조달의 문',sub:'단기 이익보다 큰 손실과 입찰 제한이 남았습니다. 제재 중인 채로 사업연도를 마쳤습니다.',stamp:'입찰 제한'};
 if(!clearGoals(s))return {id:'goals',cleared:false,title:'실패 — 결산 목표 미달',sub:'정해진 결산 목표를 달성하지 못했습니다. 이번 결정 기록을 살펴보고 다시 도전해보세요.',stamp:'실패'};
 if(pendingCount(s)||s.violations?.some(item=>item.status==='covered'))return {id:'shadow',cleared:true,title:'장부에 남은 그림자',sub:s.violations?.some(item=>item.status==='covered')?'결산 장부는 닫혔고, 보류된 제재 서류는 남았다. 내년에도 대표실 전화가 울릴지 모른다.':'결산 목표는 채웠다. 마지막으로 서랍을 닫을 때, 아직 조사에 걸리지 않은 거래 기록이 눈에 들어왔다.',stamp:'위험 미해결'};
 const recovered=s.history.some(h=>h.eventId==='repair-crisis'||h.messages?.some(m=>m.title==='공장 한 구역이 물에 잠겼다'||m.title==='설비가 멈췄다'));
 if(s.version>=6&&s.difficulty==='hard'&&s.turn>=28&&recovered&&s.lateLargeDelivery&&s.capacity>=3&&s.trust>=60)
  return {id:'hard-delivery',cleared:true,title:'벼랑 끝에서 지킨 납기',sub:'생산실 위기를 넘어 마지막 대형 납품을 해냈습니다.',stamp:'납기 사수'};
 if(modern(s)&&s.blackCompany)return {id:'black-firm',cleared:true,title:'대표님은 살아남았습니다',sub:'회사도 살아남았습니다. 내년에도 같이 일할지는 직원들에게 물어보세요.',stamp:'블랙기업'};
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
 {title:'갑작스러운 폭우',bad:true,w:10,run:()=>{const loss=Math.round((s.protected?35:100+Math.floor(rng(s)*100))*d.badLoss);apply(s,{cash:-loss,fatigue:s.protected?3:12});return {title:'갑작스러운 폭우',text:`${s.protected?'방재 준비 덕분에 피해를 줄였다.':'생산설비 일부가 침수됐다. 긴급 복구를 진행했다.'} 복구비 ${loss}만 지출.`,kind:'bad'};}},
 {title:'설비가 멈췄다',bad:true,w:s.maintained?3:12,run:()=>{const loss=Math.round((s.maintained?30:65+Math.floor(rng(s)*70))*d.badLoss);apply(s,{cash:-loss,fatigue:8});return {title:'설비가 멈췄다',text:`${s.maintained?'정비해 둔 덕분에 빠르게 복구했다.':'마모된 부품을 교체했다.'} 수리비 ${loss}만 지출.`,kind:'bad',context:s.version>=8?(s.maintained?'정비 이력이 있어 교체할 부품을 바로 찾았습니다.':'설비 정비 기록이 없어 고장 위치를 찾고 부품을 구하는 데 시간이 더 들었습니다.'):undefined};}},
 {title:'동료의 새로운 출발',bad:true,w:4+s.fatigue/7+Math.max(0,55-s.morale)/3+(secondYear(s)?Math.min(14,(s.strategy?.pressure||0)*2):0),run:()=>{const loss=Math.min(s.training,s.manual?5:18),fee=Math.round(35*d.badLoss);apply(s,{training:-loss,cash:-fee,morale:-5});return {title:'동료의 새로운 출발',text:`직원 한 명이 이직했다. ${s.manual?'남겨둔 매뉴얼이 업무 공백을 줄였다.':'숙련된 동료의 빈자리가 크다.'} 숙련 -${loss}, 인수인계 비용 ${fee}만.`,kind:'bad'};}},
 {title:'직원의 작은 발명',w:5+s.training/5,run:()=>{const gain=Math.round((55+Math.floor(rng(s)*85))*d.goodGain);apply(s,{cash:gain,tech:5,morale:4});return {title:'직원의 작은 발명',text:`작업 순서를 바꿨더니 생산 효율이 좋아졌다. 비용 ${gain}만 절약, 기술 +5.`,kind:'good'};}},
 {title:'뜻밖의 소개 주문',w:7+s.trust/10,run:()=>{const gain=Math.round((65+Math.floor(rng(s)*100))*d.goodGain);apply(s,{cash:gain,growth:5});return {title:'뜻밖의 소개 주문',text:`거래처 소개로 작은 민간 주문을 처리했다. 현금 +${gain}만, 성장 +5.`,kind:'good'};}},
 {title:'배송비가 올랐다',bad:true,w:8,run:()=>{const loss=Math.round(45*d.badLoss);apply(s,{cash:-loss});return {title:'배송비가 올랐다',text:`예상치 못한 물류비 ${loss}만이 추가로 들었다.`,kind:'bad',context:s.version>=8?'운송 요금이 오른 외부 변수입니다. 갑작스러운 비용 상승에 대비할 현금이 필요합니다.':undefined};}},
 {title:'현장에서 온 좋은 소식',w:6+s.quality*2,run:()=>{apply(s,{trust:6,morale:7});return {title:'현장에서 온 좋은 소식',text:'사용자가 제품의 꼼꼼한 마감에 만족했다. 신뢰 +6, 만족 +7.',kind:'good'};}}
 ];
 if(s.version>=8&&d.id==='hard'){
  pool.push(...expansionIncidents(s,d,apply),...hardRecoveryIncidents(s,d,apply));
  return pickHardIncident(s,pool,()=>rng(s)).run();
 }
 for(const item of pool)if(item.bad)item.w*=d.badWeight;
 if(s.version>=5){
  const newIncidents=expansionIncidents(s,d,apply);
  const previous=new Set(s.history.slice(-2).flatMap(record=>(record.messages||[]).filter(m=>m.phase==='incident').map(m=>m.title)));
  // 최근 사건을 다시 뽑더라도 재굴림은 한 번만 합니다. 난수 소비는 저장에 반영됩니다.
  for(const item of newIncidents)if(item.bad)item.w*=d.badWeight;
  pool.push(...newIncidents);
  const draw=()=>{
   let value=rng(s)*pool.reduce((sum,item)=>sum+item.w,0);
   return pool.find(item=>item.w>0&&(value-=item.w)<0)||pool[0];
  };
  let entry=draw();
  if(previous.has(entry.title))entry=draw();
  return entry.run();
 }
 let n=rng(s)*pool.reduce((a,x)=>a+x.w,0);for(const x of pool){n-=x.w;if(n<=0)return x.run();}return pool.at(-1).run();
}
/** 순서: 즉시 비용 → 개발 결과 → 계약 정산 → 돌발 사건 → 운영비 → 종료 판정.
 * 부족한 자금의 선택은 거절하고, 입력 상태는 직접 변경하지 않습니다. */
export function choose(state,index){
 const event=events.find(e=>e.id===state.eventId);const original=event?.choices[index];
 if(state.stage!=='event'||!original||!available(state,original))return state;
 if(event.id===AUDIT_RESPONSE)return chooseAuditResponse(state,event,index);
 const choice=actualChoice(state,original);
 const s=structuredClone(state),d=difficultyOf(state),before=snapshot(s);const messages=[];
 const discount=perkDiscount(state,choice);
 const effects={...choice.effect};
 if(discount){effects.cash+=discount;s.perkUsed=true;logPerk(s,messages,`선택 비용 ${discount}만 절약`,{cash:discount});}
 const trainingBonus=perkTrainingBonus(s,event,choice);
 if(trainingBonus){
  effects.training+=trainingBonus;
  logPerk(s,messages,`교육으로 숙련 +${trainingBonus} 추가`,{training:trainingBonus});
 }
 apply(s,effects);Object.assign(s,choice.set||{});
 if(modern(s)){
  const strategy=classifyChoice(event,original);
  s.strategy??={};
  s.yearAchievements??={};
  if(strategy)s.strategy[strategy]=(s.strategy[strategy]||0)+1;
  if(choice.healGap){s.staffGapUntil=0;s.recoveredTeam=true;}
 }
 if(choice.invest){
  s.investment={due:s.turn+6,growth:s.growth};
  logPerk(s,messages,'투자금 200만 확보. 6턴 뒤 성장 증가 12가 목표입니다.',{cash:200});
 }
 if(event.id==='investment-call')s.investorOffer=false;
 if(choice.escape)s.endingAction='escape';

 if(choice.illegal){
  const violations=violationsOf(s);
  s.collusion={turn:s.turn,status:'pending',checks:0,...(s.version>=6?{eventId:event.id}:{}),...(s.version===7?{auditAt:s.turn+2}:{})};
  if(s.version>=6)s.violations=[...violations,s.collusion];
  if(s.version>=8)s.nextAuditTurn??=s.turn+AUDIT_INTERVAL;
  if(s.perkId==='ledger'&&event.riskOffer)logPerk(s,messages,'수상한 거래를 수락해 불법 거래 이력이 한 건 늘었습니다.');
  const ledgerNote=s.version>=8
   ?`대표님은 통장을 확인했습니다. 상대는 거래 기록을 확인했습니다. 누적 ${s.violations.length}건 · 조사 시 적발률 ${auditRisk(s.violations.length)}%. 조사는 세 번의 경영 판단마다 한 번입니다.`
   :modern(s)?'대표님은 통장을 확인했습니다. 상대는 거래 기록을 확인했습니다. 이번 거래의 조사 이력이 별도로 남습니다.'
   :'부당한 거래 제안을 수락해 단기 이익을 얻었다. 다음 턴부터 건별 조사가 발생할 수 있다. 적발 시 450만 손실·신뢰 -45·성장 -12 및 3턴 공공 기회 제한. 이지의 연습 지원도 제재 기록을 지우지 않는다.';
  messages.push({title:'불법 경로 진입',text:ledgerNote,kind:'bad'});
 }
 if(choice.chance&&s.perkId==='expo'&&overseas(event.id))logPerk(s,messages,'해외 도전 보정 +10%p',{chance:10});
 if(choice.chance){const x=choice.chance,forecast=chanceForecast(state,choice,d);const ok=rng(s)<forecast.probability;apply(s,ok?x.yes:x.no);if(ok&&x.flag){s[x.flag]=true;if(secondYear(s)&&x.flag==='pilotSuccess')s.yearAchievements.trial=true;if(secondYear(s)&&x.flag==='exportSuccess')s.yearAchievements.export=true;}messages.push({title:ok?'도전 성공':'예상 밖의 난관',text:`${ok?x.win:x.lose}${s.version>=5?' '+forecast.context:''}`,kind:ok?'good':'bad'});}
 if(event.riskOffer&&s.perkId==='ledger'&&!choice.illegal)logPerk(s,messages,'장부와 얽힌 거래 제안을 거절했습니다.');
 if(choice.order){s.orders.push({...choice.order,due:Math.min(turnLimit(s),s.turn+choice.order.delay)});messages.push({title:'계약 일정 등록',text:`${modern(s)?businessDate(s,Math.min(turnLimit(s),s.turn+choice.order.delay)).label+'에':Math.min(turnLimit(s),s.turn+choice.order.delay)+'턴에'} 납품 결과와 대금 ${choice.order.amount}만을 정산한다.`,kind:'neutral'});}
 const decisionAfter=snapshot(s);
 // 같은 날 정산하는 모든 계약에 정산 직전의 공통 생산 부담을 적용합니다.
 const deliveryWindow=s.orders;
 for(const order of deliveryWindow.filter(o=>o.due===s.turn)){
  const deliveryBefore=snapshot(s);
  const {probability:p,context,factors}=deliveryForecast({...s,orders:deliveryWindow},order,d);
  const success=rng(s)<p;const received=success?order.amount:Math.round(order.amount*d.recovery);apply(s,{cash:received,trust:success?8:-16,growth:success?12:3});
  if(s.perkId==='advisor'&&order.size>=3)logPerk(s,messages,'대형 납품 성공률 보정 +10%p',{chance:10});
  if(s.perkId==='logistics'){
   const delta=success?25:-15;apply(s,{cash:delta});
   logPerk(s,messages,success?'물류비 25만 환급':'추가 배송비 15만 지출',{cash:delta});
  }
  if(success&&s.version>=6){
   if(s.perkId==='investor'&&!s.investorOffered){s.investorOffer=true;s.investorOffered=true;}
   if(order.size>=3&&s.turn>=20)s.lateLargeDelivery=true;
   if(secondYear(s)){
    const score=s.yearAchievements;
    score.fulfilled=true;
    if(order.size>=3)score.large=true;
    if(order.size===1)score.small=(score.small||0)+1;
    if(s.recoveredTeam)score.recovery=true;
    if(s.exportSuccess)score.export=true;
   }
  }
  s.orders=s.orders.filter(o=>o!==order);
  const risks=factors.filter(f=>f.delta<0&&f.label!=='난이도').sort((a,b)=>a.delta-b.delta).slice(0,2).map(f=>f.label+' '+f.delta+'%p');
  const failedContext=risks.length?`주요 감점은 ${risks.join(' · ')}였습니다.`:'준비를 갖췄지만 남아 있는 납품 실패 가능성이 이번에 현실이 됐습니다.';
  messages.push({title:success?'납품 완료':'납품 차질',text:success?`약속한 물량을 납품했다. 대금 ${received}만 입금, 신뢰 +8.`:`재작업과 일정 차질로 이익이 줄었다. 순회수액 ${received}만, 신뢰 -16. ${s.version>=8?failedContext:'생산 여력·숙련·품질과 피로가 결과 확률에 반영됐다.'}`,kind:success?'good':'bad',context,phase:'delivery',snapshot:snapshot(s),changes:changesBetween(deliveryBefore,snapshot(s))});
 }
 s.orders=s.orders.filter(o=>o.due>s.turn);
 const complianceBefore=snapshot(s),compliance=resolveCompliance(s);
 if(compliance)messages.push({...compliance,phase:'compliance',source:'fair',snapshot:snapshot(s),changes:changesBetween(complianceBefore,snapshot(s))});
 // 각 보고서의 스냅샷을 기록합니다. 이후 페이지 이동은 이 상태를 읽기만 합니다.
 const incidentBefore=snapshot(s),unexpected=incident(s);
 if(modern(s)&&s.difficulty!=='easy'&&unexpected.title==='동료의 새로운 출발'){
  const impact=resignationImpact({...s,training:incidentBefore.training});
  if(secondYear(s)){
   s.departures=(s.departures||0)+1;
   s.training=incidentBefore.training;
   s.cash=incidentBefore.cash;
   apply(s,{training:-impact.loss,cash:-impact.cash,fatigue:impact.prepared?3:9});
   if(impact.days)s.staffGapUntil=Math.max(s.staffGapUntil||0,s.turn+impact.days);
   unexpected.title='대표님 빼고 다 알던 퇴사';
   unexpected.text=`인수인계 ${impact.cash}만·숙련 -${impact.loss}. ${impact.prepared?'후임이 검사 일정을 이어받았습니다.':`검사 공백 ${impact.days}회 · 가까운 납품 ${impact.assigned}건. 공백 중에는 납품 성공률에 감점이 붙습니다.`}`;
   unexpected.context=impact.prepared?'업무 매뉴얼과 후임 준비로 검사 공백을 막았습니다.':s.manual?'업무 매뉴얼로 공백을 줄였습니다. 바로 교대할 후임이 있으면 검사를 이어갈 수 있습니다.':'검사 절차를 이어받을 매뉴얼과 후임을 미리 준비하면 다음 퇴사의 피해를 줄일 수 있습니다.';
   unexpected.followUp='quiet-resignation';unexpected.art='resignation';unexpected.major=true;
  }
  if(s.version>=8){
   const story=resignationStory(incidentBefore,s.strategy?.pressure||0);
   unexpected.text=story.text+' '+unexpected.text.replace(/^직원 한 명이 이직했다\. /,'');
   unexpected.context=[story.context,unexpected.context].filter(Boolean).join(' ');
   unexpected.incidentKey='동료의 새로운 출발';
  }
 }else if(secondYear(s)&&s.difficulty!=='easy'){
  const base=s.cash-incidentBefore.cash;
  const delta=Math.sign(base)*Math.round(Math.abs(base)*(unexpected.kind==='bad'?cashScale(s)-.95:(cashScale(s)-1)*.65));
  if(delta){apply(s,{cash:delta});unexpected.text+=` 2년 차 규모 반영까지 순자금 ${base+delta>0?'+':''}${base+delta}만.`;}
 }
 const loss=Math.max(0,incidentBefore.cash-s.cash);
 if(supplyIncidents.includes(unexpected.title)){
  s.supplyCount=(s.supplyCount||0)+1;
  if(s.perkId==='supplier'&&loss)refund(Math.min(loss,40));
 }
 if(s.perkId==='lab'&&s.quality>=2&&unexpected.title==='출고 직전에 발견한 불량군'&&loss)refund(Math.round(loss*.25));
 if(s.perkId==='tools'&&unexpected.title==='설비가 멈췄다'&&loss&&rng(s)<.30)refund(Math.min(loss,30));
 function refund(amount){
  apply(s,{cash:amount});logPerk(s,messages,`실제 대응비 ${amount}만 절약`,{cash:amount});
  unexpected.text+=` 특전으로 ${amount}만을 절감했다.`;
 }
 unexpected.phase='incident';unexpected.snapshot=snapshot(s);unexpected.changes=changesBetween(incidentBefore,unexpected.snapshot);
 if(unexpected.usesReserve)s.reserve=false;
 if(unexpected.followUp){
  if(s.turn<turnLimit(s)-1&&!s.used.includes(unexpected.followUp)&&!s.pendingEvent)s.pendingEvent=unexpected.followUp;
  else delete unexpected.followUp;
 }
 unexpected.context=unexpected.context||(unexpected.title==='갑작스러운 폭우'?(s.protected?'이전 준비: 방재 준비 완료':'방재 준비가 없어 피해가 커졌습니다.'):unexpected.title==='설비가 멈췄다'?(s.maintained?'이전 준비: 설비 정비 완료':'설비 정비를 미뤄 복구 부담이 커졌습니다.'):unexpected.title==='동료의 새로운 출발'?(s.manual?'이전 준비: 업무 매뉴얼 보존':'높은 피로·낮은 만족도는 이직 사건의 가중치를 높입니다.'):'좋은 준비는 사건의 확률이나 피해에 영향을 줍니다.');
 messages.push(unexpected);
 const teamImpact=teamCostImpact(s),overhead=operatingCost(s);
 let fatigueAdded=s.version>=5?Math.max(1,d.fatiguePerTurn-Math.max(0,s.capacity-1)):d.fatiguePerTurn;
 if(s.perkId==='labor'&&s.morale>=70&&fatigueAdded){
  const saved=Math.min(fatigueAdded,2);fatigueAdded-=saved;
  logPerk(s,messages,`만족도 조건 충족 · 기본 피로 -${saved}`,{fatigue:-saved});
 }
 apply(s,{cash:-overhead,fatigue:fatigueAdded});
 if(s.turn%4===0&&s.perkId==='shifts'&&s.fatigue){
  const relief=Math.min(5,s.fatigue);apply(s,{fatigue:-relief});logPerk(s,messages,`교대 조정 · 피로 -${relief}`,{fatigue:-relief});
 }
 if(s.turn%4===0&&s.perkId==='advisor'){
  apply(s,{cash:-40});logPerk(s,messages,'고문료 40만 지출',{cash:-40});
 }
 if(s.investment&&s.turn>=s.investment.due){
  const short=s.growth-s.investment.growth<12;
  if(short)apply(s,{cash:-80});
  logPerk(s,messages,short?'투자 조건 미달 · 후속 대응비 80만':'투자 성장 조건 달성',{cash:short?-80:0});
  delete s.investment;
 }
 if(s.perkId==='reserve-account'&&!s.perkUsed&&s.cash<=0){
  s.perkUsed=true;apply(s,{cash:80});logPerk(s,messages,'비상 운영비 80만 투입',{cash:80});
 }
 messages.push({title:modern(s)?'이번 운영비':'이번 턴 운영비',text:`임대료와 인건비 등 ${overhead}만이 나갔다.${s.version>=5?` 피로 +${fatigueAdded}${s.capacity>1?' (설비 여유 반영)':''}.`:''}${teamImpact.text?' '+teamImpact.text+'.':''}`,kind:'neutral'});
 // 이지는 학습 완주를 우선합니다. 파산·신뢰 상실을 연습 지원으로 복구하고 이력에 남깁니다.
 // 실제 조달청의 자금 지원 정책이 아니라 게임 내 스토리 보조 장치입니다.
 if(d.id==='easy'&&(s.cash<=0||s.trust<=5)){
  const aid=s.cash<=0?220-s.cash:0;const trust=s.trust<=5?20-s.trust:0;
  apply(s,{cash:aid,trust});s.storySupport=(s.storySupport||0)+1;
  messages.push({title:'이지 · 운영 연습 지원',text:`${aid?`자금 ${aid}만을 보충했다. `:''}${trust?'신뢰를 20으로 복구했다. ':''}실제 지원 제도가 아닌 게임 내 완주 보조다. 다음 선택을 계속해보자.`,kind:'neutral'});
 }
 if(modern(s))s.blackCompany=(s.strategy?.pressure||0)>=4&&(s.departures>0||s.morale<=30);
 return recordDecision(s,event,index,{before,decisionAfter,messages});
}

/** 대응은 예정 경영일 안에서 끝냅니다. 운영비, 돌발 사건과 납품은 앞선 선택에서 이미 처리했습니다. */
function chooseAuditResponse(state,event,index){
 const s=structuredClone(state),offer=s.auditOffer;
 const item=offer&&s.violations[offer.index];
 if(item?.status!=='flagged')return state;
 const before=snapshot(s);
 const choice=actualChoice(s,event.choices[index]);
 const attempt=choice.audit==='cover';
 if(attempt){s.strategy??={};s.strategy.shadow=(s.strategy.shadow||0)+1;}
 const succeeded=attempt&&rng(s)<COVERUP_CHANCE/100;
 apply(s,choice.effect);
 delete s.auditOffer;
 if(succeeded){
  item.status='covered';
  item.penalty=offer.penalty;
  s.nextAuditTurn=s.turn+AUDIT_INTERVAL;
 }else{
  item.status='sanctioned';
  s.sanctioned=true;
  s.banUntil=s.turn+2;
  apply(s,{...offer.penalty,trust:offer.penalty.trust-(attempt?9:0)});
  if(pendingCount(s))s.nextAuditTurn=s.turn+AUDIT_INTERVAL;
  else delete s.nextAuditTurn;
 }
 const result=succeeded
  ?{title:'잠시 닫힌 서류철',text:'퇴근할 때까지 제재 통보는 오지 않았다. 사무실은 조용해졌지만 장부에는 원래 거래와 이번 비리 시도가 함께 남았다.',context:'세 번의 경영 판단 뒤 재조사 대상이 됩니다. 현재 재적발률 '+coverupRisk(auditRisk(s.violations.length))+'% (게임).',art:'after-hours'}
  :attempt
   ?{title:'제안을 잘못 골랐다',text:'일을 덮으려던 시도가 실패했다. 기존 제재가 그대로 적용됐다. 비리 시도까지 알려지며 신뢰는 더 떨어졌다.',art:'after-hours'}
   :{title:'대표가 먼저 회의실 문을 열었다',text:'대표는 조사에 협조하기로 했다. 제재가 확정된 뒤 직원들은 납품 일정부터 다시 정리했다.',art:'audit-room'};
 const messages=[{...result,kind:succeeded?'uneasy':'bad',phase:'compliance',snapshot:snapshot(s),changes:changesBetween(before,snapshot(s))}];
 return recordDecision(s,event,index,{before,decisionAfter:before,messages,response:true});
}

function recordDecision(s,event,index,{before,decisionAfter,messages,response=false}){
 const choice=event.choices[index];
 const record={calendar:modern(s),turn:s.turn,eventId:event.id,title:event.title,choice:choice.label,choiceIndex:index,
  illegal:!!choice.illegal,messages,before,decisionAfter,after:snapshot(s),source:event.source,context:event.context,reportFormat:2,
  ...(s.version>=9?{storyArt:true,response}: {})};
 record.pages=buildReportPages(record);
 s.reportIndex=0;
 s.history.push(record);
 s.used.push(event.id);
 s.result=record;
 s.stage='result';
 if(!s.auditOffer&&(s.arrested||s.cash<=0||s.trust<=5||s.turn>=turnLimit(s))){
  s.ending=ending(s);
  s.companyProfiles=companyProfiles(s).map(p=>p.id);
 }
 return s;
}
export function next(state){if(state.stage!=='result')return state;const s=structuredClone(state);
 // 마지막 장을 읽기 전에는 턴·이력·난수·자원을 변경하지 않습니다.
 if(reportIndex(s)<reportPages(s).length-1){s.reportIndex=reportIndex(s)+1;return s;}
 s.reportIndex=0;
 if(s.ending){s.stage='ending';return s;}
 s.stage='event';
 if(s.auditOffer){s.eventId=AUDIT_RESPONSE;return s;}
 s.turn++;
 // 초반에 학습·품질 선택을 소개하고, 이후는 조건에 맞는 미등장 사건을 무작위 선정합니다.
 // 첫 납품의 상태와 구분해 3턴 벤처나라 사건에서 실제로 고른 준비만 인정합니다.
 const ventureChoice=s.history.find(record=>record.turn===3&&record.eventId==='venture');
 const prepared=ventureChoice?.choiceIndex===0||
  (ventureChoice?.choiceIndex==null&&ventureChoice?.choice==='제품 자료와 품질 증빙을 준비한다');
 const story={2:'team',3:'venture',4:'quality',5:prepared?'venture-inquiry':'venture-revisit',6:'research',7:'pilot',8:'fair',9:'maintenance',10:'export',11:'community',12:'last'};
 if(s.version>=5)delete story[12];
 const anchor=difficultyOf(s).id==='easy'?story:{2:'team',3:'quality',...(modern(s)?{4:'startup-crossroads',5:'workshop-trial',9:'shared-workbench'}:{})};
 const newBusiness=modern(s)&&s.difficulty!=='easy';
 const replayDay=s.replay&&(newBusiness?s.replay.turn<=s.turn:s.replay.turn===s.turn)&&!s.used.includes(s.replay.id);
 // 새 회사의 첫 두 선택과 하드 점검일을 보존하고, 해금 사건은 다음 빈 날에 연결합니다.
 let scheduled=hardCheckpoint(s)||(replayDay?s.replay.id:anchor[s.turn]);
 if(newBusiness&&anchor[s.turn])scheduled=anchor[s.turn];
 if(s.turn===turnLimit(s))scheduled='last';
 let e=events.find(e=>e.id===scheduled);
 if(!e&&s.pendingEvent){
  e=events.find(event=>event.id===s.pendingEvent&&!s.used.includes(event.id));
  delete s.pendingEvent;
 }
 if(!e&&s.investorOffer&&!s.used.includes('investment-call')&&s.turn<=turnLimit(s)-6)e=events.find(item=>item.id==='investment-call');
 if(!e&&newBusiness&&secondYear(s)){
  const {month}=businessDate(s);
  // 2년 차 홀수·짝수 달을 섞어 기존 운영과 연결되는 기회와 무작위 사건이 번갈아 등장합니다.
  const opportunities={
   2:['spec-retest','reorder-trail','rush-shipping','small-sample-route'],
   4:['reorder-trail','rush-shipping','business-service-renewal','small-sample-route'],
   6:['second-field-test','small-sample-route','business-service-renewal','spec-retest'],
   8:['returning-sensor','owner-paycheck','rush-shipping','business-service-renewal'],
   10:['second-field-test','returning-sensor','unanswered-invoice','business-service-renewal']
  };
  e=(opportunities[month]||[]).map(id=>events.find(item=>item.id===id))
   .find(item=>!s.used.includes(item.id)&&item.when(s)&&item.choices.some(c=>available(s,c)));
 }
 if(!e){
  const fixed=['first','team','quality','last','venture-inquiry','venture-revisit'];
  const pool=events.filter(event=>!event.replayOnly&&!event.followUp&&!fixed.includes(event.id)
   &&(!event.businessOnly||modern(s)&&s.difficulty!=='easy'&&!event.storyAnchor)
   &&(!event.yearTwo||s.version>=6&&s.difficulty!=='easy'&&(!modern(s)||secondYear(s)))
   &&(event.id!=='investment-call'||s.perkId!=='investor'||s.investorOffer&&s.turn<=turnLimit(s)-6)
   &&(!event.expanded||s.version>=5)&&(!event.hardOnly||hardOptionsEnabled(s))&&!s.used.includes(event.id)
   &&s.turn>=(event.minTurn||1)&&(!event.when||event.when(s))
   &&(s.version<5||event.choices.some(choice=>available(s,choice))));
  // 하드 전용과 장부 제안만 상대 가중치를 높입니다. 사용한 사건은 위에서 제외합니다.
  const weight=item=>{
   const bonus=s.perkId==='ledger'&&item.riskOffer;
   const base=item.businessOnly?3:item.hardOnly?(s.version>=6?5:2.4):item.after?.some(id=>s.used.includes(id))?2:1;
   if(s.version>=8)return bonus?base*2:base;
   return bonus&&!item.businessOnly&&!item.hardOnly?3:base;
  };
  const draw=rng(s)*pool.reduce((sum,item)=>sum+weight(item),0);
  let value=draw;
  e=pool.find(item=>(value-=weight(item))<0);
 }
 // 저자금 상태에서 모든 버튼이 잠기는 대신 현금 확보 사건을 제공해 진행을 보장합니다.
 if(e&&!e.choices.some(c=>available(s,c)))e=events.find(x=>x.id==='cashflow');
 s.eventId=e?.id||(s.version>=5?'cashflow':'last');return s;
}
export function validSave(s){return !!s&&[1,2,3,4,5,6,7,8,9].includes(s.version)&&(s.version===1||Object.hasOwn(DIFFICULTIES,s.difficulty))&&['event','result','ending'].includes(s.stage)&&Number.isInteger(s.turn)&&s.turn>=1&&s.turn<=turnLimit(s)&&events.some(e=>e.id===s.eventId)&&['cash','tech','trust','growth','training','morale','fatigue','capacity','quality','staff','seed'].every(k=>Number.isFinite(s[k]))&&Array.isArray(s.history)&&Array.isArray(s.orders)&&Array.isArray(s.used);}

/** v0.1 저장은 진행·난수·자원을 그대로 보존하고 난이도만 노말로 이관합니다. */
export function restoreGame(saved){if(!validSave(saved))return null;const s={...saved,version:Math.max(saved.version,4),collusion:saved.collusion||null,banUntil:saved.banUntil||0,sanctioned:!!saved.sanctioned,difficulty:saved.version===1?'normal':saved.difficulty,storySupport:saved.storySupport||0};
 if(!replayRouteById(s.replay?.id)||!Number.isInteger(s.replay.turn)||s.replay.turn<4||s.replay.turn>=turnLimit(s))delete s.replay;
 if(!events.some(e=>e.followUp&&e.id===s.pendingEvent))delete s.pendingEvent;
 if(s.version>=6){
  s.violations=Array.isArray(saved.violations)?structuredClone(saved.violations):[];
  if(s.violations.length)s.collusion=s.violations.at(-1);
  s.perkLog=Array.isArray(saved.perkLog)?saved.perkLog:[];
 }
 // v0.9.0의 조사 이력과 완료된 보고서를 보존합니다. 이후 첫 미판정 경영일부터 새 일정을 적용합니다.
 if(saved.version===7){
  s.version=9;
  if(s.stage!=='ending'&&!(s.stage==='result'&&s.ending)){
   const pendingTurns=violationsOf(s).filter(item=>item.status==='pending').map(item=>item.turn);
   if(pendingTurns.length)s.nextAuditTurn=Math.max(s.turn+(s.stage==='result'?1:0),Math.min(...pendingTurns)+AUDIT_INTERVAL);
  }
 }
 if(saved.version===8)s.version=9;
 s.reportIndex=reportIndex(s);
 if(['steady','goals'].includes(s.ending?.id)&&s.ending.cleared===false)s.ending=ending(s);
 return s;
}
