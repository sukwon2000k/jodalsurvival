import {choice as c,event} from './eventFactory.js';
import {modern,secondYear} from './business.js';
import {pendingCount} from './progression.js';

const build=(id,title,tag,body,choices,opts={})=>event(id,title,tag,body,choices,{businessOnly:true,...opts});
const invest=(label,effect,extra={})=>c(label,effect,{strategy:'research',...extra});
const pressure=(label,effect)=>c(label,effect,{strategy:'pressure'});
const safety=(label,effect,extra={})=>c(label,effect,{strategy:'quality',...extra});
const loan=(label,effect)=>c(label,effect,{strategy:'shadow',illegal:true});
const contract=(amount,size,delay)=>({order:{amount,size,delay}});
const trial=(p,yes,no)=>({chance:{p,stat:'tech',yes,no,win:'공공 현장의 개선 시험을 통과했다.',lose:'시험은 실패했지만 원인 기록을 얻었다.',flag:'pilotSuccess'},publicOpportunity:true});

export const businessEvents=[
 build('startup-crossroads','통장은 얇고, 제안서는 두껍다','창업의 선택','첫 납품을 앞두고 영업팀이 견적서를 들고 들어왔다. “시험실을 빌리면 출고가 늦어져요. 오늘 밤 공장을 돌리면 물량은 맞출 수 있고요.” 책상 위에는 처음 보는 거래처의 제안서도 놓여 있다.',[
  invest('시험 장비를 먼저 빌린다',{cash:-85,tech:12},{set:{research:true,testData:true}}),
  pressure('밤새 돌려 내일 물량을 맞춘다',{cash:192,fatigue:18,morale:-9}),
  loan('수상한 거래를 받아 당장 현금을 받는다',{cash:215,growth:4}),
  safety('검사 기록부터 정리한다',{cash:64,trust:7,quality:1})
 ],{storyAnchor:true,riskOffer:true}),
 build('workshop-trial','다른 회사는 벌써 출고했다는데요','창업의 선택','작업대에 첫 시제품이 놓였다. 한 직원이 고장 난 센서를 들어 보인다. “이거 원인부터 잡을까요? 거래처에선 오늘 몇 개라도 보내달래요.”',[
  invest('실패 기록까지 남기는 시험을 한다',{cash:-54,tech:13,training:4},{set:{research:true,testData:true}}),
  pressure('오늘은 시험 대신 추가 물량을 받는다',{cash:155,fatigue:14,morale:-8}),
  safety('작업 절차를 정리하고 동료를 교육한다',{cash:88,training:12,morale:8},{set:{manual:true,successor:true}}),
  c('소량을 먼저 보내 신뢰를 쌓는다',{cash:-65},contract(270,1,1))
 ],{storyAnchor:true}),
 build('spec-retest','첫 시험 결과는 빨간 줄투성이','실증 재도전','개발자가 예전 시험 노트를 펼쳤다. “지난번에 물이 새던 위치를 찾았어요. 고친 제품으로 현장 시험을 다시 요청해 볼게요.”',[
  invest('개선안을 공공 현장에서 검증한다',{cash:-125},trial(.57,{cash:315,tech:12,trust:13,growth:11},{tech:7,trust:-3,fatigue:6})),
  invest('실험을 쪼개서 다음 시험 자료를 남긴다',{cash:87,tech:9,training:6},{set:{testData:true}}),
  c('기존 제품부터 납품한다',{cash:-105},contract(320,1,1))
 ],{when:s=>secondYear(s)&&(s.testData||s.research)&&s.tech>=35}),
 build('overtime-invoice','대표님, 이번 주만 야근이라면서요','야근 후폭풍','응급 생산이 이제 평소 일정이 됐습니다. 주문은 밀려 있고 새로 올 사람은 아직 없습니다.',[
  pressure('오늘치 수당으로 한 번 더 민다',{cash:195,fatigue:19,morale:-13}),
  safety('교대를 나누고 검사 후임을 붙인다',{cash:42,fatigue:-24,morale:12,training:8},{set:{successor:true,manual:true}}),
  c('빠듯한 물량을 거절하고 기존 주문을 정리한다',{cash:92,trust:5,fatigue:-17})
 ],{when:s=>modern(s)&&(s.strategy?.pressure>=2||s.fatigue>=55),minTurn:7}),
 build('quiet-resignation','대표님 빼고 다 알던 퇴사','인수인계','검사 담당이 떠난 자리에는 납품 목록과 반쯤 적은 인수인계 메모가 남았다. 다음 출고일 전까지 검사대를 채울 사람이 필요하다.',[
  safety('매뉴얼과 후임으로 검사 일정을 복구한다',{cash:-75,morale:9,training:8},{requires:{training:24},healGap:true}),
  c('외부 검사 도움을 받고 공백을 메운다',{cash:-125,trust:8,fatigue:-10},{healGap:true}),
  c('일감을 줄이고 팀이 숨을 돌리게 한다',{cash:100,fatigue:-15,trust:-4,morale:9})
 ],{followUp:true}),
 build('reorder-trail','조용히 들어온 세 번째 주문서','재계약','작은 주문을 제때 보낸 기록이 돌아왔습니다. 물량을 늘릴지, 같은 속도로 신뢰를 지킬지 고민합니다.',[
  c('소량 재계약을 받아 납기를 지킨다',{cash:-76},contract(365,1,1)),
  c('신뢰를 바탕으로 묶음 공급을 맡는다',{cash:-190}, {...contract(630,3,2),requires:{quality:2,capacity:3}}),
  c('다른 거래처에 줄 여력을 남긴다',{cash:144,trust:7,growth:4})
 ],{when:s=>secondYear(s)&&(s.history.filter(r=>r.messages?.some(m=>m.phase==='delivery'&&m.kind==='good')).length>=2||s.perkId==='address-book')}),
 build('shadow-return','받지 않은 전화가 세 통입니다','위험 거래','받지 않은 전화가 세 통. 상대가 마지막에 보낸 문자는 짧았다. “지난번 조건 그대로요. 이번에는 물량이 조금 더 됩니다.”',[
  loan('위험을 알면서도 두 번째 거래를 받는다',{cash:225,growth:5}),
  c('새 거래를 거절하고 정상 물량만 판다',{cash:124,trust:6}),
  safety('계약과 검수 기록부터 되짚는다',{cash:72,trust:8,quality:1})
 ],{riskOffer:true,when:s=>modern(s)&&s.turn>=7&&(pendingCount(s)>0||s.violations?.length>0)}),
 build('business-service-renewal','작년 명함, 올해 계약서','유지보수 계약','설치한 제품을 계속 쓰고 싶다는 고객이 두 곳입니다. 한 곳씩 맡을지, 묶어서 대응할지 정합니다.',[
  c('소량 유지보수를 두 번째 거래로 연결한다',{cash:-62,trust:5},contract(316,1,1)),
  safety('검수 기준을 맞춰 통합 유지보수를 맡는다',{cash:-165,quality:1},{...contract(665,3,2),requires:{quality:2,capacity:3}}),
  c('기존 교체 수요만 대응한다',{cash:154,trust:3})
 ],{when:s=>secondYear(s)&&(s.trust>=57||s.perkId==='address-book')}),
 build('second-field-test','이번엔 시제품도 우산을 썼습니다','실증 재도전','실험실에서 멀쩡하던 제품이 비 오는 현장에서는 말썽을 피웠습니다. 앞서 쌓은 자료로 다시 시험할 기회가 왔습니다.',[
  invest('개선한 방수 구조를 현장에서 검증한다',{cash:-108},trial(.61,{cash:345,tech:10,trust:12,growth:12},{cash:35,tech:5,trust:-3})),
  c('시험 자료를 활용해 소량 부품을 공급한다',{cash:-78},contract(320,1,1)),
  c('예비 부품을 정리해 시험 예산을 지킨다',{cash:124,fatigue:-8})
 ],{when:s=>secondYear(s)&&s.used.includes('spec-retest')&&!s.yearAchievements?.trial&&s.tech>=55}),
 build('rush-shipping','악덕사장님, 약속은 누가 지킵니까?','긴급 납품','속도에 자신 있다는 소문을 듣고 급행 주문이 왔습니다. 직원들이 조건부터 묻습니다.',[
  c('수당을 얹고 물량을 쪼개 납품한다',{cash:-104,fatigue:12,morale:5},{...contract(490,2,1),strategy:'pressure'}),
  pressure('급행 매출을 챙기고 야간 조를 편성한다',{cash:230,fatigue:22,morale:-15}),
  safety('급행을 거절하고 교대를 짠다',{cash:98,training:10,morale:12,fatigue:-20},{set:{manual:true,successor:true}})
 ],{when:s=>secondYear(s)&&(s.strategy?.pressure||0)>=2}),
 build('stress-interview','복지에 탁구대는 있는데 사람이 없다','퇴사 면담','채용 공고에 지원이 없습니다. 남아 있는 직원은 다른 회사 면접 시간을 잡았습니다.',[
  safety('교대와 인수인계를 정식 업무로 잡는다',{cash:-86,training:12,morale:17,fatigue:-24},{set:{manual:true,successor:true},healGap:true}),
  c('일정을 줄이고 급한 물량만 외부 판매한다',{cash:128,fatigue:-20,morale:7,growth:-2}),
  pressure('대표도 야근한다며 팀을 달랜다',{cash:167,morale:-14,fatigue:15})
 ],{when:s=>modern(s)&&s.turn>=7&&(s.fatigue>=54||s.morale<42)}),
 build('inspection-spotlight','안 하던 검사를 하니까 다 보입니다','품질 점검','검사 기록에 반복되는 작은 불량이 찍혔습니다. 출고 전에 무엇을 고칠까요?',[
  safety('문제 배치를 다시 검사하고 공정을 고친다',{cash:-70,quality:2,trust:10,tech:6}),
  c('이상 없는 제품만 소량 출고한다',{cash:-85},{...contract(305,1,1),requires:{quality:1}}),
  c('물량을 줄이고 다음 달까지 가용 시간을 확보한다',{cash:106,trust:4,fatigue:-12})
 ],{when:s=>modern(s)&&s.turn>=6&&(s.quality>=1||s.strategy?.quality>=2)}),
 build('owner-paycheck','대표님 월급부터 송금 취소합니다','현금 관리','손익표엔 이익이 났는데 통장엔 월급 보낼 돈이 빠듯하다. 회계 담당이 재고 목록을 내려놓으며 묻는다. “대표님, 창고 물건부터 좀 팔까요?”',[
  c('상자째 묵은 부품을 현금화한다',{cash:183,growth:-3,trust:3}),
  c('소량 주문에 집중해 결산 전에 회수한다',{cash:-57},contract(320,1,1)),
  invest('예산을 줄여 시험 기록만 남긴다',{cash:97,tech:7},{set:{testData:true}})
 ],{when:s=>secondYear(s)&&s.cash<900}),
 build('unanswered-invoice','이 회사에 대표만 모르던 전화가 옵니다','위험 거래','이전 제안을 받았던 사람이 마지막 주문이라며 찾아옵니다. 현금은 솔깃하고 위험은 이미 누적됐습니다.',[
  loan('당장 현금을 받고 위험 주문을 처리한다',{cash:265,growth:5}),
  safety('위험 주문을 거절하고 기존 고객을 지킨다',{cash:113,trust:7,fatigue:-8}),
  c('새 주문 없이 통장부터 정리한다',{cash:141})
 ],{riskOffer:true,when:s=>secondYear(s)&&s.violations?.length>0}),
 build('shared-workbench','견적서는 한 장, 밀린 계산서는 세 장','창업기 현금 점검','작업대를 더 들이기 전에 이번 분기 자금부터 맞춰야 합니다. 흩어진 일감 가운데 이번 달에 실제 처리할 일을 정합니다.',[
  c('버리지 않은 재고를 분류해 판매한다',{cash:184,tech:5,fatigue:-9}),
  safety('출장 점검을 받고 정비 시간을 확보한다',{cash:115,quality:1,morale:8,fatigue:-13}),
  c('규격이 익숙한 제품만 소량 납품한다',{cash:-72,trust:5,training:8},contract(305,1,1))
 ],{storyAnchor:true}),
 build('small-sample-route','센서는 열 개만 부탁드립니다','소량 계약','작년에 납품했던 유형과 비슷한 소량 주문입니다. 구색을 늘리거나 익숙한 규격으로 빠르게 납품할 수 있습니다.',[
  c('익숙한 규격으로 납기 짧은 물량만 받는다',{cash:-62,tech:6,training:6},contract(358,1,1)),
  safety('납품 전에 시험을 한 번 더 돌린다',{cash:-92,tech:9,quality:1,training:4},contract(385,1,2)),
  c('기존 계약을 정리하고 현금 흐름을 챙긴다',{cash:152,trust:5,fatigue:-10})
 ],{when:s=>secondYear(s)&&s.trust>=46}),
 build('returning-sensor','작년에 단 센서, 이번엔 옆 건물에도','반복 납품','지난 거래처의 추천으로 후속 설치 문의가 들어왔습니다. 팀은 제품을 익숙하게 다룰 수 있습니다.',[
  c('기존 규격으로 다음 달까지 설치한다',{cash:-78,tech:4,training:7,trust:4},contract(368,1,1)),
  c('추가 시험을 넣고 설치비를 받는다',{cash:-96,fatigue:-7,quality:1},contract(415,1,2)),
  c('설치 일정이 빠듯해 자문만 맡는다',{cash:158,trust:6,tech:4})
 ],{when:s=>secondYear(s)&&(s.yearAchievements?.small||s.strategy?.steady>=3)}),
 build('margin-check','매출이 늘었는데 왜 돈이 없죠?','하드 / 원가 점검','회사 규모에 비해 현금이 넉넉한지 점검할 때입니다.',[
  c('당장 정리 가능한 재고부터 판다',{cash:65,growth:-2}),
  safety('손해 나는 품목을 줄인다',{cash:-38,quality:1,trust:4,fatigue:-8})
 ],{storyAnchor:true,hardOnly:true,minTurn:13}),
 build('schedule-collision','같은 주에 납품이 두 건입니다','하드 / 겹친 납기','생산 담당이 납품표 두 장을 겹쳐 놓았다. “대표님, 둘 다 금요일이에요. 이 설비로는 밤까지 돌려도 빠듯합니다.”',[
  pressure('현금이 급하다. 빠른 물량까지 더 맡는다',{cash:115,fatigue:17,morale:-7}),
  c('다음 주문을 줄이고 기존 납기에 집중한다',{cash:-34,fatigue:-15,trust:4}),
  c('작업 가능한 물량만 선별해 출고한다',{cash:58,trust:2})
 ],{storyAnchor:true,hardOnly:true,minTurn:13}),
 build('team-pressure','대표님, 사람도 유지보수가 필요합니다','하드 / 팀의 한계','2년 차 매출에도 검사와 설치는 사람이 합니다. 직원들이 교대와 인수인계 개선을 요구합니다.',[
  safety('후임 교육과 교대를 함께 잡는다',{cash:-95,fatigue:-19,morale:15,training:9},{set:{manual:true,successor:true},healGap:true}),
  pressure('수당을 얹어 다음 물량까지 밀어붙인다',{cash:100,fatigue:16,morale:-11}),
  c('휴식 시간을 먼저 확보한다',{cash:34,morale:5,fatigue:-13})
 ],{storyAnchor:true,hardOnly:true,minTurn:13}),
 build('final-commitments','연말에 받아야 할 돈, 내일 내야 할 돈','하드 / 마지막 현금','미정산 금액과 지출이 결산 장부에 같이 보입니다. 이번 달을 무엇으로 넘길까요?',[
  c('남은 재고를 줄여 운영비를 확보한다',{cash:89,growth:-1}),
  safety('급한 물량을 줄이고 기존 고객을 지킨다',{cash:29,trust:6,fatigue:-8}),
  invest('검증 자료를 마무리해 내년 제안을 준비한다',{cash:48,tech:8,quality:1})
 ],{storyAnchor:true,hardOnly:true,minTurn:13})
];
