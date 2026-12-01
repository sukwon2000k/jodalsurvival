import {companyProfiles,achievedMissions,PROFILE_TYPES,MISSIONS,PERKS,unlockedPerks} from './progression.js';
import {events,sources} from './events.js';
/** 회사 저장과 분리해 새 회사에서도 사건·선택·결말을 보존합니다. */
export const ENDINGS=[
 {id:'closed',title:'잠시, 문을 닫습니다',text:'운영 자금이 고갈된 결말입니다. 기대 수익과 당장 쓸 현금은 다릅니다.'},
 {id:'trust',title:'다시 쌓아야 할 신뢰',text:'신뢰가 무너진 결말입니다. 게임의 신뢰 점수는 실제 입찰 자격 기준이 아닙니다.'},
 {id:'black-firm',title:'대표님은 살아남았습니다',text:'반복 야근과 이탈 또는 낮은 만족에 시달린 회사가 공통 결산 조건을 통과했습니다.'},
 {id:'goals',title:'결산 목표 미달',text:'자금·신뢰·성장 목표를 채우지 못했습니다. 목표 수치는 게임 규칙입니다.'},
 {id:'steady',title:'작지만 단단한 회사',text:'결산 목표를 달성하거나 이지 이야기를 완주했습니다. 제도를 순서대로 거치는 것이 실제 기업의 필수 성장 경로는 아닙니다.',source:'venture'},
 {id:'innovator',title:'현장을 바꾸는 기술기업',text:'게임에서 기술 투자와 실증 경험이 결실을 맺었습니다. 실제 지정이나 구매를 보장하는 수치는 아닙니다.',source:'innovation'},
 {id:'global',title:'작은 사무실, 넓은 세계',text:'해외 거래를 이뤘습니다. G-PASS 지원이 실제 수주를 보장하지는 않습니다.',source:'export'},
 {id:'sanction',title:'닫힌 공공조달의 문',text:'담합 적발로 제한 중인 채 결산했습니다. 철근 담합 사례에서도 입찰참가 제한이 발표됐습니다.',source:'fair'},
 {id:'hard-delivery',title:'벼랑 끝에서 지킨 납기',text:'하드에서 설비 위기를 겪고 20턴 이후 대형 납품에 성공한 뒤, 설비와 신뢰 목표까지 지킨 결말입니다.',condition:'하드 완주 · 복구 경험 · 후반 대형 납품 · 설비 3·신뢰 60 이상'},
 {id:'arrest',title:'닫힌 조사실의 문',text:'불법 거래가 반복 적발되거나 비리 시도가 재조사에서 드러나 대표가 체포된 가상 결말입니다.',condition:'불법 거래 두 건 이상 적발 또는 비리 시도 재적발'},
 {id:'escape',title:'동남아로…',text:'아직 적발되지 않은 불법 거래를 두고 대표가 회사를 떠난 가상 결말입니다.',condition:'미적발 불법 거래 2건 이상 · 결산의 출국 선택 · 결산까지 미적발',hidden:true},
 {id:'shadow',title:'장부에 남은 그림자',text:'목표는 채웠지만 담합의 책임은 남았습니다. 적발되지 않은 거래가 장부에 남은 채 결산하는 이야기입니다.',source:'fair'}
];
export const POLICY_DETAILS={
 venture:{eyebrow:'PUBLIC MARKET',title:'작은 기업의 공공판로',summary:'제품을 알릴 기회와 실제 구매는 별개예요.',facts:['벤처나라는 창업·벤처기업 제품의 공공판로를 지원하는 제도입니다.','지정·등록 절차와 수요기관의 실제 구매는 구분됩니다.'],game:['이지에서 3턴에 제품 자료와 품질 증빙을 준비하면 5턴에 가상의 공공기관 구매 문의가 열립니다.','비용·신뢰 점수·계약 금액은 창작입니다.'],date:'제도 안내 · 기존 대조 2026.11.12'},
 innovation:{eyebrow:'INNOVATION',title:'기술을 현장으로',summary:'좋은 아이디어를 실제 사용 환경에서 검증해요.',facts:['혁신제품 지정은 공공성·혁신성 평가 등을 거칩니다.','시범구매는 실제 사용 환경에서 테스트와 피드백을 받는 사업입니다. 지정이 구매를 보장하지 않습니다.'],game:['연구개발과 현장 실증을 경영 사건으로 체험합니다.','기술 점수·성공 확률은 실제 심사 기준이 아닙니다.'],date:'제도 안내 · 기존 대조 2026.11.12'},
 export:{eyebrow:'GLOBAL PROCUREMENT',title:'해외조달시장으로',summary:'진출 준비를 지원하지만 계약은 별도의 일이에요.',facts:['G-PASS는 해외조달시장 진출 유망기업을 선정해 해외 진출을 지원하는 제도입니다.','지정이 해외 수주나 수출 계약을 보장하지 않습니다.'],game:['번역·인증 검토·상담에 자원을 배분합니다.','계약 확률·성과·비용은 창작입니다.'],date:'제도 안내 · 기존 대조 2026.11.12'},
 fair:{eyebrow:'FAIR COMPETITION',title:'담합이 남기는 대가',summary:'잠깐의 이익이 시장에서의 기회를 잃게 할 수 있어요.',facts:['사건 발생 기간: 2012~2018년 철근 공공입찰 담합.','조달청 발표: 2023.01.26. 11개사에 대한 입찰참가 제한을 발표했습니다.','해당 사례는 2개사 24개월, 9개사 6개월 제한입니다. 모든 담합 사건에 동일 기간을 적용하지 않습니다.','2025.04.15 조달청은 공정위가 통보한 자진신고·조사협조자에 대한 조달청 고발요청 면제 등의 지침 개정을 발표했습니다. 모든 책임의 자동 면제는 아닙니다.'],game:['부당 거래를 수락하면 즉시 자금이 늘지만 거래마다 조사 위험이 남습니다.','적발 시 비용과 신뢰 손실이 발생하고 일정 기간 공공 기회가 제한됩니다. 최신 버전은 2년 차 사업 규모를 손실에 반영합니다.','손실액은 조사·배상 대응 등을 합친 창작 경영 손실이며 법정 과징금·벌금이 아닙니다. 확률·턴 수도 실제 적발률·처분 기간이 아닙니다. 기존 계약은 자동 취소하지 않습니다.'],date:'사례 원문 재확인 2026.11.18',extra:{name:'2025년 고발요청 운영지침 개정',url:'https://www.pps.go.kr/kor/bbs/view.do?bbsSn=2504150036&key=00634'}}
};
const MANAGEMENT={'audit-response':'첫 적발 뒤 대응을 고르는 창작 장면입니다. 비리 제안으로 제재가 보류돼도 장부와 재조사 위험이 남습니다.',team:'교육에 쓰는 비용과 시간은 이후 생산 준비를 돕습니다.',quality:'검사 범위와 출고 일정 사이에서 품질 대응 자원을 배분합니다.',parts:'재고와 대체 부품 개발 선택입니다. 법정 계약금액 조정 절차를 구현한 사건은 아닙니다.',maintenance:'정비·방재 준비가 사고 피해에 영향을 주는 게임 규칙입니다.',overtime:'피로·만족과 현금 흐름의 균형입니다. 실제 근로시간 법규를 재현하지 않습니다.',bonus:'성과 배분과 업무 지식 보존을 비교합니다.',feedback:'사용자의 불편을 개선하는 비용과 시간을 다룹니다.',supply:'부품 지연에 대비해 공급처와 재고를 검토합니다.',training2:'노하우를 기록하면 이직 후 업무 공백을 줄입니다.',marketing:'판로에 투자해도 실제 주문은 불확실합니다.',energy:'효율 투자로 장기 비용을 절약합니다. 실제 지원금 제도가 아닙니다.',cashflow:'받을 돈과 지금 쓸 돈은 다릅니다. 회수 시점·금액은 게임 수치입니다.',testlab:'시험 장비·인력·외부 시험 사이의 자원 배분입니다.',hire:'채용은 생산 여력과 매 턴 비용을 함께 늘립니다.',repair:'하자 대응 자원을 배분합니다. 실제 계약상 책임 전체를 설명하지 않습니다.',community:'공공시설 이용자의 경험을 개선과 직원 동기로 연결합니다.',last:'재투자·신뢰·현금 중 마지막 자원을 배분합니다.',bigorder:'생산비 선지출과 미래 회수 사이의 위험입니다. 실제 선금·대금 지급 절차 전체를 재현하지 않습니다.'};
/** 출처 없는 사건은 정부 정책 사례와 구분합니다. */
export function eventNote(e){return e.source?{type:'정책·사례',text:POLICY_DETAILS[e.source].summary,source:e.source}:{type:'경영 메모',text:MANAGEMENT[e.id]||'자원을 배분하는 가상의 경영 사건입니다.',source:null};}
export function blankBook(){return {version:2,events:[],choices:[],endings:[],profiles:[],missions:[],usedPerks:[]};}
export function normalizeBook(value){
 const x=value||{};
 const take=(key,valid)=>[...new Set((Array.isArray(x[key])?x[key]:[]).filter(valid))];
 return {version:2,events:take('events',id=>events.some(e=>e.id===id)),
  choices:take('choices',id=>events.some(e=>e.choices.some((_,i)=>`${e.id}:${i}`===id))),
  endings:take('endings',id=>ENDINGS.some(e=>e.id===id)),
  profiles:take('profiles',id=>PROFILE_TYPES.some(p=>p.id===id)),
  missions:take('missions',id=>MISSIONS.some(m=>m.id===id)),
  usedPerks:take('usedPerks',id=>PERKS.some(p=>p.id===id))};
}

/** 기존 기록을 보존하고, 최종 결산을 확인한 시점에만 분류와 미션을 해금합니다. */
export function discoverBook(previous,game,legacyEndings=[]){
 const b=normalizeBook(previous);
 const add=(key,id)=>{if(id&&!b[key].includes(id))b[key].push(id);};
 for(const id of legacyEndings)if(ENDINGS.some(e=>e.id===id))add('endings',id);
 if(!game)return b;
 if(game.perkId&&game.version>=6)add('usedPerks',game.perkId);
 if(game.stage==='event')add('events',game.eventId);
 for(const h of game.history||[]){
  const e=events.find(e=>e.id===h.eventId)||events.find(e=>e.title===h.title);
  if(!e)continue;
  add('events',e.id);
  const i=Number.isInteger(h.choiceIndex)?h.choiceIndex:e.choices.findIndex(c=>c.label===h.choice);
  if(i>=0&&e.choices[i])add('choices',`${e.id}:${i}`);
 }
 if(game.stage==='ending'&&game.ending){
  const e=game.ending;
  add('endings',e.id==='steady'&&e.cleared===false?'goals':e.id);
  if(game.version>=5){
   for(const profile of companyProfiles(game))add('profiles',profile.id);
   for(const mission of achievedMissions(game))add('missions',mission.id);
  }
 }
 return b;
}

/** 바뀐 항목만 반환해 재열람·이어하기에서 같은 도장을 다시 찍지 않습니다. */
export function newlyEarned(before,after){
 const added=(key,items)=>items.filter(item=>after[key].includes(item.id)&&!before[key].includes(item.id)).map(item=>item.title);
 const previousPerks=unlockedPerks(before);
 return [
  ...added('endings',ENDINGS).map(title=>['엔딩',title]),
  ...added('profiles',PROFILE_TYPES).map(title=>['회사 분류',title]),
  ...added('missions',MISSIONS).map(title=>['칭호',title]),
  ...unlockedPerks(after).filter(item=>!previousPerks.some(p=>p.id===item.id)).map(item=>['시작 특전',item.title])
 ];
}
export function policyFor(id){return {id,...sources[id],...POLICY_DETAILS[id]};}
