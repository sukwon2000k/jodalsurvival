import {businessEvents} from './businessEvents.js';
import {moreEvents} from './moreEvents.js';
import {hardEvents} from './hardEvents.js';
import {expansionEvents} from './expansion.js';
/** 보고서는 판정된 사실만 표현합니다. 페이지를 읽거나 되돌아가도 난수·자원은 변하지 않습니다. */
const LABELS={cash:['자금','만'],tech:['기술력',''],trust:['신뢰도',''],growth:['성장도',''],training:['숙련',''],morale:['만족',''],fatigue:['피로',''],capacity:['생산능력',''],quality:['품질관리','']};
export function changesBetween(before,after){return Object.entries(LABELS).flatMap(([key,[label,unit]])=>{const amount=(after[key]??before[key]??0)-(before[key]??0);return amount?[{key,label,amount,unit}]:[];});}
export function snapshot(s){return {...Object.fromEntries([...Object.keys(LABELS),'staff','maintained','protected','reserve','manual','staffGapUntil','banUntil','sanctioned','collusion'].filter(k=>s[k]!==undefined).map(k=>[k,structuredClone(s[k])])),orders:(s.orders||[]).map(o=>({...o}))};}
const expansionArt=Object.fromEntries([...expansionEvents,...hardEvents,...moreEvents,...businessEvents].map(e=>[e.id,
 /납품|계약|판로|시장|기회|승부|납기/.test(e.tag)?'delivery':
 /직원|숙련|조직|팀/.test(e.tag)?'training':
 /설비|공급망|위기|인력/.test(e.tag)?'repair':
 /품질|고객/.test(e.tag)?'feedback':'invention'
]));
const SCENE={
 'audit-response':'after-hours','inspection-spotlight':'sensor-lab','second-field-test':'field-success','spec-retest':'sensor-lab',
 'rush-shipping':'packing-order','workshop-trial':'sensor-lab','business-service-renewal':'packing-order','returning-sensor':'packing-order',
 'small-sample-route':'packing-order','stress-interview':'break-room','schedule-collision':'damaged-order',
 'shadow-return':'after-hours','unanswered-invoice':'after-hours','owner-paycheck':'audit-room'
};
const INCIDENT_SCENE={
 '금요일에 들어온 정산 문자':'good-news','멈춰 둔 기계가 돈을 벌었다':'sensor-lab','직원의 작은 발명':'sensor-lab',
 '설비가 멈췄다':'line-trouble','창고의 재고가 한꺼번에 나갔다':'packing-order','배송비가 올랐다':'damaged-order',
 '동료들이 만든 교대 계획':'break-room','교육한 팀의 조립시간 단축':'sensor-lab','뜻밖의 소개 주문':'good-news',
 '출고 직전에 발견한 불량군':'sensor-lab','막차를 놓친 부품 상자':'damaged-order','지역 뉴스에 소개된 센서':'good-news'
};
export function eventIllustration(id){if(SCENE[id])return SCENE[id];if(expansionArt[id])return expansionArt[id];if(['team','training2','hire','bonus'].includes(id))return 'training';if(['maintenance','supply','energy'].includes(id))return 'repair';if(['research','parts','testlab','pilot','replay-field'].includes(id))return 'invention';if(['first','bigorder','venture','venture-inquiry','venture-revisit','export','marketing','replay-scale','replay-export'].includes(id))return 'delivery';if(['quality','repair','feedback','community','replay-trust'].includes(id))return 'feedback';return 'ledger';}
export function incidentIllustration(title){return ({'갑작스러운 폭우':'flood','설비가 멈췄다':'repair','동료의 새로운 출발':'resignation','직원의 작은 발명':'invention','뜻밖의 소개 주문':'delivery','배송비가 올랐다':'shipping','현장에서 온 좋은 소식':'feedback'})[title]||'ledger';}
const STORY={
 'startup-crossroads':'창업 초기에 쌓은 시험 자료와 검사 기록은 2년 차 일감을 바꿉니다. 야근과 수상한 거래도 기록에 남았습니다.',
 'workshop-trial':'오늘 남긴 실험 자료, 작업 매뉴얼, 소량 거래 실적이 이후 기회를 바꿉니다.',
 'quiet-resignation':'검사 인수인계를 다시 편성했습니다. 실제 검사 공백과 자금은 아래 수치에 반영됩니다.',
 'rush-shipping':'급행 매출과 직원의 피로가 함께 장부에 남습니다. 후임 준비는 향후 퇴사 충격을 덜어줍니다.',
 'business-service-renewal':'앞서 설치한 제품이 새 계약을 만들었습니다. 소량 계약을 세 번 이행해도 하드 사업 성과에 포함됩니다.',
 team:'작업 시간을 나눠 교육과 생산 일정을 조정했습니다. 배운 내용은 이후 납품과 작업에 영향을 줍니다.',quality:'출고 전에 제품을 확인하는 방식을 정했습니다. 오늘 마련한 품질 체계는 다음 납품의 준비가 됩니다.',research:'새 기능을 위한 개발 계획을 실행했습니다. 연구 결과와 현장 적용에는 불확실성이 남아 있습니다.',maintenance:'설비를 어떻게 운영할지 결정했습니다. 정비와 방재 준비는 이후 사고의 피해를 바꿀 수 있습니다.',fair:'경쟁사의 가격 합의 제안에는 응하지 않았습니다. 이후 대응에 필요한 시간과 비용을 배분했습니다.',pilot:'현장 실증 과제에 어떻게 대응할지 정했습니다. 실제 지정·선정 절차와 구분한 가상의 경영 경험입니다.'};
/** 새 선택 결과에는 실제 각 시점의 상태를 넣고, 구버전에는 과거 메시지로 안전하게 구성합니다. */
export function buildReportPages(record){
 if(Array.isArray(record.pages)&&record.pages.length)return record.pages;
 const after=record.after,before=record.before,checkpoint=record.decisionAfter||after;
 // 기존 보고서 순서는 저장된 그대로 읽습니다. 새 턴부터 큰 사건만 별도 장으로 둡니다.
 const condensed=record.reportFormat===2;
 const routine=[];
 const resultType=record.messages.find(m=>m.title==='도전 성공'||m.title==='예상 밖의 난관');
 const response=record.response;
 const decisionText=record.illegal
  ?record.storyArt?'제안을 수락했다. 당장 쓸 현금은 늘었고, 조사 대상 거래도 하나 늘었다.':'부당한 거래 제안을 수락했다. 이후 조사 위험이 남았다.'
  :STORY[record.eventId]||'결정을 내리고 팀에 알렸다. 바뀐 자금과 회사 상태를 아래에 정리했다.';
 const resultArt=record.storyArt&&resultType?.kind==='good'?'field-success':eventIllustration(record.eventId);
 const consequential=new Set(['갑작스러운 폭우','설비가 멈췄다','동료의 새로운 출발']);

 const pages=[{id:'decision',category:'선택 결과',title:record.choice,art:resultArt,kind:record.illegal?'bad':record.storyArt?resultType?.kind||'neutral':'neutral',text:decisionText,...(record.context?{context:record.context}:{}),details:record.messages.filter(m=>['도전 성공','예상 밖의 난관','계약 일정 등록','불법 경로 진입'].includes(m.title)).map(m=>m.text),snapshot:checkpoint,changes:changesBetween(before,checkpoint),stamp:record.illegal?'위법 선택':record.storyArt&&resultType?(resultType.kind==='good'?'도전 성공':'도전 실패'):'결정 완료'}];
 for(const [i,m] of record.messages.entries()){
  if(condensed&&((m.phase==='delivery'&&m.kind==='good')||
   (m.phase==='incident'&&m.kind!=='neutral'&&!m.major&&!consequential.has(m.title)))){
   routine.push(record.storyArt?{...m,art:m.phase==='delivery'?'packing-order':INCIDENT_SCENE[m.title]||m.art||incidentIllustration(m.title)}:m);
   continue;
  }
  if(m.phase==='compliance')pages.push({id:`compliance-${i}`,category:'조사·제재',title:m.title,art:m.art||(record.storyArt?'audit-room':'ledger'),kind:m.kind,text:m.text,details:[],source:response?null:'fair',snapshot:m.snapshot||after,changes:m.changes||[],context:m.context,stamp:m.kind==='uneasy'?'제재 보류':m.title==='지나간 거래가 돌아왔다'?'적발 통보':m.kind==='bad'?'제재 확정':'조사 위험'});
  else if(m.phase==='delivery'||['납품 완료','납품 차질'].includes(m.title))pages.push({id:`delivery-${i}`,category:'납품 보고',title:m.title,art:m.kind==='bad'?(record.storyArt?'damaged-order':'repair'):'delivery',kind:m.kind,text:m.text,details:[],snapshot:m.snapshot||after,changes:m.changes||[],context:m.context,stamp:m.kind==='bad'?'납품 차질':'납품 완료'});
  else if(m.phase==='incident'&&m.kind!=='neutral'||Object.keys({'갑작스러운 폭우':1,'설비가 멈췄다':1,'동료의 새로운 출발':1,'직원의 작은 발명':1,'뜻밖의 소개 주문':1,'배송비가 올랐다':1,'현장에서 온 좋은 소식':1}).includes(m.title))pages.push({id:`incident-${i}`,category:'돌발 사건',title:m.title,art:(record.storyArt&&INCIDENT_SCENE[m.title])||m.art||incidentIllustration(m.title),kind:m.kind,text:m.text,details:[],snapshot:m.snapshot||after,changes:m.changes||[],context:[m.context,m.followUp?'후속 경영 판단에서 대응할 수 있습니다.':''].filter(Boolean).join(' '),stamp:m.kind==='bad'?'위기 발생':'뜻밖의 기회'});
 }
 const ledger=record.messages.filter(m=>m.phase==='perk'||['이번 턴 운영비','이번 운영비','이지 · 운영 연습 지원','조용한 하루'].includes(m.title));
 if(response)return pages.filter(page=>page.category==='조사·제재');
 if(condensed&&pages.length===1){
  const [decision]=pages;
  return [{...decision,id:'summary',category:record.calendar?'사건 결산':'턴 결산',kind:record.storyArt?decision.kind:'neutral',
   snapshot:after,changes:changesBetween(before,after),summary:true,stamp:'정산 완료',
   routine,ledgerText:ledger.map(m=>m.phase==='perk'?m.title+' · '+m.text:m.text).join(' ')}];
 }
 pages.push({id:'ledger',category:record.calendar?'사건 결산':'턴 결산',title:record.calendar?'오늘, 회사에 남은 것':'이번 턴, 회사에 남은 것',art:'ledger',kind:'neutral',text:ledger.map(m=>m.phase==='perk'?m.title+' · '+m.text:m.text).join(' '),details:[],routine,snapshot:after,changes:changesBetween(before,after),stamp:'정산 완료',summary:true});
 return pages;
}
export function reportPages(s){return s.result?buildReportPages(s.result):[];}
/** 저장된 인덱스가 잘못되더라도 존재하는 보고서 범위 안에서만 표시합니다. */
export function reportIndex(s){return Math.max(0,Math.min(Number.isInteger(s.reportIndex)?s.reportIndex:0,Math.max(0,reportPages(s).length-1)));}
export function previousReport(s){if(s.stage!=='result'||reportIndex(s)===0)return s;return {...s,reportIndex:reportIndex(s)-1};}
