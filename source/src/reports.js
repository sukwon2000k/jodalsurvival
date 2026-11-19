/** 보고서는 판정된 사실만 표현합니다. 페이지를 읽거나 되돌아가도 난수·자원은 변하지 않습니다. */
const LABELS={cash:['자금','만'],tech:['기술력',''],trust:['신뢰도',''],growth:['성장도',''],training:['숙련',''],morale:['만족',''],fatigue:['피로',''],capacity:['생산능력',''],quality:['품질관리','']};
export function changesBetween(before,after){return Object.entries(LABELS).flatMap(([key,[label,unit]])=>{const amount=(after[key]??before[key]??0)-(before[key]??0);return amount?[{key,label,amount,unit}]:[];});}
export function snapshot(s){return {...Object.fromEntries([...Object.keys(LABELS),'staff','maintained','protected','reserve','manual','banUntil','sanctioned','collusion'].filter(k=>s[k]!==undefined).map(k=>[k,structuredClone(s[k])])),orders:(s.orders||[]).map(o=>({...o}))};}
export function eventIllustration(id){if(['team','training2','hire','bonus'].includes(id))return 'training';if(['maintenance','supply','energy'].includes(id))return 'repair';if(['research','parts','testlab','pilot','replay-field'].includes(id))return 'invention';if(['first','bigorder','venture','venture-inquiry','venture-revisit','export','marketing','replay-scale','replay-export'].includes(id))return 'delivery';if(['quality','repair','feedback','community','replay-trust'].includes(id))return 'feedback';return 'ledger';}
export function incidentIllustration(title){return ({'갑작스러운 폭우':'flood','설비가 멈췄다':'repair','동료의 새로운 출발':'resignation','직원의 작은 발명':'invention','뜻밖의 소개 주문':'delivery','배송비가 올랐다':'shipping','현장에서 온 좋은 소식':'feedback'})[title]||'ledger';}
const STORY={team:'작업 시간을 나눠 교육과 생산 일정을 조정했습니다. 배운 내용은 이후 납품과 작업에 영향을 줍니다.',quality:'출고 전에 제품을 확인하는 방식을 정했습니다. 오늘 마련한 품질 체계는 다음 납품의 준비가 됩니다.',research:'새 기능을 위한 개발 계획을 실행했습니다. 연구 결과와 현장 적용에는 불확실성이 남아 있습니다.',maintenance:'설비를 어떻게 운영할지 결정했습니다. 정비와 방재 준비는 이후 사고의 피해를 바꿀 수 있습니다.',fair:'경쟁사의 가격 합의 제안에는 응하지 않았습니다. 이후 대응에 필요한 시간과 비용을 배분했습니다.',pilot:'현장 실증 과제에 어떻게 대응할지 정했습니다. 실제 지정·선정 절차와 구분한 가상의 경영 경험입니다.'};
/** 새 선택 결과에는 실제 각 시점의 상태를 넣고, 구버전에는 과거 메시지로 안전하게 구성합니다. */
export function buildReportPages(record){
 if(Array.isArray(record.pages)&&record.pages.length)return record.pages;
 const after=record.after,before=record.before,checkpoint=record.decisionAfter||after;
 // 기존 보고서 순서는 저장된 그대로 읽습니다. 새 턴부터 큰 사건만 별도 장으로 둡니다.
 const condensed=record.reportFormat===2;
 const routine=[];
 const consequential=new Set(['갑작스러운 폭우','설비가 멈췄다','동료의 새로운 출발']);

 const pages=[{id:'decision',category:'선택 결과',title:record.choice,art:eventIllustration(record.eventId),kind:record.illegal?'bad':'neutral',text:(record.illegal?'담합 제안을 수락했습니다. 단기 이익을 얻었지만 위법 행위의 책임과 이후 조사 위험이 남았습니다.':STORY[record.eventId])||'선택한 계획을 실행했습니다. 투자와 생산, 거래처 대응에 쓰인 자원은 이후 회사의 가능성을 바꿉니다.',...(record.context?{context:record.context}:{}),details:record.messages.filter(m=>['도전 성공','예상 밖의 난관','계약 일정 등록','불법 경로 진입'].includes(m.title)).map(m=>m.text),snapshot:checkpoint,changes:changesBetween(before,checkpoint),stamp:record.illegal?'위법 선택':'결정 완료'}];
 for(const [i,m] of record.messages.entries()){
  if(condensed&&((m.phase==='delivery'&&m.kind==='good')||
   (m.phase==='incident'&&m.kind!=='neutral'&&!consequential.has(m.title)))){
   routine.push(m);
   continue;
  }
  if(m.phase==='compliance')pages.push({id:`compliance-${i}`,category:'조사·제재',title:m.title,art:'ledger',kind:m.kind,text:m.text,details:[],source:'fair',snapshot:m.snapshot||after,changes:m.changes||[],context:m.context,stamp:m.kind==='bad'?'제재 확정':'조사 위험'});
  else if(m.phase==='delivery'||['납품 완료','납품 차질'].includes(m.title))pages.push({id:`delivery-${i}`,category:'납품 보고',title:m.title,art:m.kind==='bad'?'repair':'delivery',kind:m.kind,text:m.text,details:[],snapshot:m.snapshot||after,changes:m.changes||[],stamp:m.kind==='bad'?'납품 차질':'납품 완료'});
  else if(m.phase==='incident'&&m.kind!=='neutral'||Object.keys({'갑작스러운 폭우':1,'설비가 멈췄다':1,'동료의 새로운 출발':1,'직원의 작은 발명':1,'뜻밖의 소개 주문':1,'배송비가 올랐다':1,'현장에서 온 좋은 소식':1}).includes(m.title))pages.push({id:`incident-${i}`,category:'돌발 사건',title:m.title,art:incidentIllustration(m.title),kind:m.kind,text:m.text,details:[],snapshot:m.snapshot||after,changes:m.changes||[],context:m.context||'',stamp:m.kind==='bad'?'위기 발생':'뜻밖의 기회'});
 }
 const ledger=record.messages.filter(m=>['이번 턴 운영비','이지 · 운영 연습 지원','조용한 하루'].includes(m.title));
 if(condensed&&pages.length===1){
  const [decision]=pages;
  return [{...decision,id:'summary',category:'턴 결산',kind:'neutral',
   snapshot:after,changes:changesBetween(before,after),summary:true,stamp:'정산 완료',
   routine,ledgerText:ledger.map(m=>m.text).join(' ')}];
 }
 pages.push({id:'ledger',category:'턴 결산',title:'이번 턴, 회사에 남은 것',art:'ledger',kind:'neutral',text:ledger.map(m=>m.text).join(' '),details:[],routine,snapshot:after,changes:changesBetween(before,after),stamp:'정산 완료',summary:true});
 return pages;
}
export function reportPages(s){return s.result?buildReportPages(s.result):[];}
/** 저장된 인덱스가 잘못되더라도 존재하는 보고서 범위 안에서만 표시합니다. */
export function reportIndex(s){return Math.max(0,Math.min(Number.isInteger(s.reportIndex)?s.reportIndex:0,Math.max(0,reportPages(s).length-1)));}
export function previousReport(s){if(s.stage!=='result'||reportIndex(s)===0)return s;return {...s,reportIndex:reportIndex(s)-1};}
