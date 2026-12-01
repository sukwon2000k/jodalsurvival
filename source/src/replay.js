/** 엔딩 기록으로 열리는 다음 회사의 경영 과제입니다. 실제 지원 사업은 게임에서 보장하지 않습니다. */
export const replayRoutes = [
 {id:'replay-restart', endings:['closed','goals'], title:'작게 다시 시작', turn:4,
  summary:'일괄 주문을 받을지, 현금을 나눠 회수할지 결정합니다.',
  text:'지난 결산을 떠올리던 중 기존 거래처가 재주문을 제안했다. 한 번에 제작하면 마진이 높지만 대금이 늦고, 소량은 바로 판매할 수 있다.',
  choices:[
   {label:'민간 일괄 주문을 맡는다',detail:'생산비 110만 · 성사 시 현금 +260만, 성장 +9',effect:{cash:-110},chance:{p:.55,stat:'trust',yes:{cash:260,growth:9},no:{cash:45,fatigue:8},win:'일괄 주문에 맞춰 출고를 마쳤다.',lose:'주문 규모가 줄어 일부 비용만 회수했다.'}},
   {label:'재고를 소량씩 나눠 판매한다',detail:'현금 +85만 · 성장 +4',effect:{cash:85,growth:4}}
  ]},
 {id:'replay-trust', endings:['trust','sanction','shadow','arrest','escape'], title:'다시 얻는 신뢰', turn:4,
  summary:'검사 과정 공개와 기존 고객 대응 사이에서 자원을 배분합니다.',
  text:'민간 거래처가 센서의 검사 기준과 기록을 보여달라고 한다. 검사 과정을 더 투명하게 공개할지, 기존 고객의 문의부터 처리할지 정해야 한다.',
  choices:[
   {label:'외부 검사를 받고 결과를 공유한다',detail:'90만 지출 · 신뢰 +12 · 품질관리 +1',effect:{cash:-90,trust:12,quality:1}},
   {label:'기존 고객의 문의부터 해결한다',detail:'현금 +50만 · 신뢰 +3 · 피로 +8',effect:{cash:50,trust:3,fatigue:8}}
  ]},
 {id:'replay-scale', endings:['steady','hard-delivery','black-firm'], title:'두 번째 납품처', turn:5,
  summary:'소량으로 검증한 생산 계획을 두 현장에 적용해 봅니다.',
  text:'공공시설 두 곳에서 같은 주에 설치가 가능한지 문의했다. 일정을 맞추면 성장의 기회지만, 겹치는 납품을 감당할 생산 여력이 필요하다.',
  choices:[
   {label:'두 현장 납품에 도전한다',detail:'생산비 180만 · 2턴 뒤 대금 480만 예정',effect:{cash:-180},order:{amount:480,size:3,delay:2}},
   {label:'한 현장부터 순서대로 협의한다',detail:'생산비 85만 · 1턴 뒤 대금 215만 예정',effect:{cash:-85},order:{amount:215,size:1,delay:1}},
   {label:'민간 주문을 먼저 마무리한다',detail:'현금 +85만 · 성장 +3',effect:{cash:85,growth:3}}
  ]},
 {id:'replay-field', endings:['innovator'], title:'실증 그다음 날', turn:6, source:'innovation',
  summary:'공공현장에서 쓸 다음 기능을 공동 검증할지 결정합니다.',
  text:'현장 담당자가 센서의 오경보를 줄이는 실험을 제안했다. 가상의 후속 연구이며 공공기관의 구매 약정은 없다.',
  choices:[
   {label:'현장 조건에서 개선안을 검증한다',detail:'140만 지출 · 성공 시 기술 +20, 신뢰 +9, 성장 +9',effect:{cash:-140},chance:{p:.52,stat:'tech',yes:{tech:20,trust:9,growth:9},no:{tech:8,fatigue:10},win:'개선 기능이 현장 기준을 충족했다.',lose:'오경보가 줄었지만 추가 시험이 필요하다.'},publicOpportunity:true},
   {label:'실내 재현 시험을 먼저 진행한다',detail:'55만 지출 · 기술 +9 · 품질관리 +1',effect:{cash:-55,tech:9,quality:1}},
   {label:'현재 제품의 주문부터 소화한다',detail:'현금 +90만 · 피로 +8',effect:{cash:90,fatigue:8}}
  ]},
 {id:'replay-export', endings:['global'], title:'바다 건너 두 번째 주문', turn:7, source:'export',
  summary:'해외 주문에 맞춰 현지화할지 샘플부터 보낼지 고릅니다.',
  text:'해외 바이어가 다른 설치 규격을 제시했다. 규격에 맞춰 개발하면 계약 규모를 키울 수 있지만, 준비 비용은 먼저 지불해야 한다.',
  choices:[
   {label:'현지 규격에 맞춰 정식 제안한다',detail:'155만 지출 · 계약 성사 시 현금 +340만, 성장 +14',effect:{cash:-155},chance:{p:.48,stat:'trust',yes:{cash:340,growth:14},no:{tech:7,fatigue:8},win:'현지 규격을 충족해 해외 주문을 따냈다.',lose:'현지 시험이 길어져 이번 계약은 미뤄졌다.'}},
   {label:'검증용 샘플부터 보낸다',detail:'45만 지출 · 기술 +5 · 성장 +6',effect:{cash:-45,tech:5,growth:6}},
   {label:'국내 물량을 먼저 납품한다',detail:'현금 +100만 · 성장 +3',effect:{cash:100,growth:3}}
  ]}
];

export function routeForEnding(endingId) {
 return replayRoutes.find(route => route.endings.includes(endingId));
}

/** 이미 본 엔딩만 후보에 포함합니다. 여러 엔딩이 같은 과제를 열면 한 번만 표시합니다. */
export function unlockedReplayRoutes(endingIds) {
 return replayRoutes.filter(route => route.endings.some(id => endingIds.includes(id)));
}

export function replayRouteById(id) {
 return replayRoutes.find(route => route.id === id);
}
