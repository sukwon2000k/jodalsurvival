import {choice as c,event,order,trial} from './eventFactory.js';

// 각 사건은 고유한 갈등과 선택을 갖고, 준비 기록과 능력치는 등장 및 선택 조건에 쓰입니다.
const e=(id,title,tag,text,minTurn,choices,when)=>event(id,title,tag,text,choices,{minTurn,when,yearTwo:true});
const test=(p,stat,yes,no)=>trial(p,stat,yes,no,'시험 결과가 조건을 충족했다.','목표에는 못 미쳤지만 개선 자료를 얻었다.');
const risk=(label,cash)=>c(label,{cash,growth:5},{illegal:true});
const trade=(id,title,text,minTurn,cash,lawful,independent)=>({
 ...e(id,title,'공정 거래',text,minTurn,[lawful,independent,risk('부당한 거래 조건을 받아들인다',cash)],s=>s.difficulty!=='easy'),
 riskOffer:true
});

const previousChoices={
 'shift-mentor':['team','training2'],'new-hire-pair':['hire','team'],'late-shift':['overtime','night-shift'],
 'rain-checklist':['repair-crisis','rain-dock'],'rival-recruit':['new-hire-pair','mentoring'],
 'audit-folders':['quality','testlab'],'repair-neighbor':['repair-crisis','old-line'],
 'late-component':['dual-source','supply'],'export-depot':['export','market-label']
};
export const moreEvents=[
 e('shift-mentor','퇴근 전 20분의 실험','직원 교육','민수가 교대 때마다 한 가지 조립 실수를 함께 고치자고 한다. 작업 시간을 떼어낼 수 있을까?',4,[
  c('작업 교대에 실습을 편성한다',{cash:-55,training:15,morale:9,fatigue:-8},{set:{manual:true}}),
  c('한 공정에서만 시험한다',{cash:75,training:6,quality:1}),
  c('오늘은 밀린 주문부터 보낸다',{cash:140,fatigue:11})],s=>s.training>=12),
 e('supplier-credit','외상 한도를 다시 정할 시간','공급망','오래 거래한 부품사가 결제 조건을 조정하자고 한다. 유리한 단가와 현금을 지키는 조건이 다르다.',4,[
  c('물량을 묶어 단가를 확정한다',{cash:-105,trust:8,quality:1},{set:{reserve:true}}),
  c('발주를 두 차례로 나눈다',{cash:103,growth:4}),
  c('이미 들여온 부품을 정리한다',{cash:145,fatigue:8})]),
 e('clinic-noise','진료실에서 센서 소리가 거슬린다','품질 개선','병원 담당자가 밤에도 편안하게 쓸 수 있는 장비를 원한다. 알림 기준을 손보거나 하우징을 교체할 수 있다.',5,[
  c('저소음 하우징을 시험한다',{cash:-60},test(.49,'tech',{cash:255,tech:12,growth:5},{tech:6,trust:-3})),
  c('알림 설정으로 먼저 대응한다',{cash:85,tech:5,trust:5}),
  c('다른 환경의 주문을 소화한다',{cash:150,growth:4,fatigue:8})]),
 e('rain-dock','더는 마른 하역장이 없다','방재·납품','빗물이 쏟아져 기존 하역 공간을 쓰기 어렵다. 포장과 상차 위치를 바꿔야 한다.',5,[
  c('우회 적재로 납품을 유지한다',{cash:-88},order(316,1,1)),
  c('차수판과 건조 보관대를 마련한다',{cash:-45,fatigue:-12,quality:1},{set:{protected:true}}),
  c('가까운 민간 매장에 재고를 보낸다',{cash:128,growth:6})]),
 e('payment-check','입금일이 하루씩 밀린다','현금 흐름','장부에는 판매가 늘었지만 이번 주 입금액은 줄었다. 급한 건부터 정리할 차례다.',5,[
  c('오래된 미수금부터 점검한다',{cash:151,trust:5,growth:3},{requires:{training:18}}),
  c('회수 조건이 짧은 주문을 받는다',{cash:122,growth:5}),
  c('재고를 현금화해 여유를 만든다',{cash:163,fatigue:9,trust:-3})]),
 e('software-rollout','업데이트 버튼 앞에서','기술 검증','측정 지연을 고친 새 펌웨어가 있다. 여러 곳에 동시에 적용하면 빠르지만 문제가 생길 때 돌아가기 어렵다.',5,[
  c('장비 두 곳에서만 먼저 시험한다',{cash:-55},test(.55,'tech',{cash:230,trust:10,tech:10},{tech:7,fatigue:5})),
  c('되돌리는 절차를 먼저 작성한다',{cash:73,training:6,quality:1},{set:{manual:true}}),
  c('기존 버전을 유지해 출고한다',{cash:130,growth:5})]),
 e('retail-returns','한 상자만 색이 다른 라벨','품질 대응','소매점에서 라벨이 섞인 상자를 돌려보냈다. 알맹이는 같지만 반품 대응을 서둘러야 한다.',5,[
  c('출고 기록과 라벨을 대조한다',{cash:111,trust:8,quality:1},{requires:{quality:2}}),
  c('문제가 있는 상자만 교체한다',{cash:68,trust:6,tech:5}),
  c('다른 거래처 재고를 먼저 처리한다',{cash:141,trust:-5,fatigue:10})]),
 e('parental-coverage','비게 된 두 번째 자리','인력 운영','직원이 몇 주간 휴가에 들어간다. 팀이 쌓아 온 기록을 활용할지 외부 도움을 받을지 정하자.',6,[
  c('매뉴얼을 읽고 업무를 나눈다',{cash:102,fatigue:-12,morale:11},{requires:{training:24}}),
  c('교대 기간 동안 외부 지원을 구한다',{cash:70,morale:8,fatigue:-8}),
  c('기존 팀이 물량을 모두 감당한다',{cash:161,fatigue:18,morale:-12})]),
 e('repair-bench','수리 전용 작업대를 만들까','설비 점검','반품 제품을 고칠 때마다 같은 작업대를 비우고 있다. 수리 담당 공간을 따로 만들거나 당분간 외부에 맡길 수 있다.',6,[
  c('수리 작업대를 분리한다',{cash:-126,capacity:1,quality:1,fatigue:-8}),
  c('협력 업체와 일정표를 공유한다',{cash:90,trust:5,fatigue:-9}),
  c('구형 교체품 재고를 판매한다',{cash:135,growth:4})]),
 e('university-room','학내 실험실의 저렴한 사용권','기술 연구','대학 실험실이 빈 시간대를 내줬다. 장비를 빌릴 순 있지만 시험 준비와 기록은 직접 맡아야 한다.',6,[
  c('공동 시험으로 측정 오차를 잡는다',{cash:-65},test(.52,'tech',{cash:248,tech:14,growth:5},{tech:6,training:8})),
  c('직원 한 명이 시험을 참관한다',{cash:62,training:10,tech:6}),
  c('당장 받을 수 있는 민간 주문을 받는다',{cash:135,growth:4})]),
 e('small-city-kit','한 사람이 설치할 수 있을까','공공 납품','가상의 지방 시설에서 담당자 한 명이 설치할 수 있는 장비를 원한다. 사용 설명과 실제 설치 시간이 중요하다.',6,[
  c('설치 키트와 설명서를 함께 공급한다',{cash:-108},order(400,2,2,{training:18,tech:26})),
  c('물량을 낮춰 첫 현장만 맡는다',{cash:-60},order(260,1,1)),
  c('민간 고객에게 간단한 키트를 먼저 판다',{cash:124,growth:5,tech:4})]),
 e('field-hotline','민원 전화가 한 곳으로 몰렸다','고객 지원','세 현장에 흩어진 문의가 대표 전화로 들어온다. 대응을 표준화하면 직원의 부담부터 줄일 수 있다.',6,[
  c('응대 매뉴얼을 만들고 업무를 돌린다',{cash:75,morale:8,fatigue:-15,training:8},{set:{manual:true}}),
  c('반복 문의를 제품 안내에 반영한다',{cash:110,tech:8,trust:6}),
  c('전화는 다음 주로 미루고 출고한다',{cash:159,trust:-7,fatigue:7})]),
 e('dual-source','같은 부품, 서로 다른 성적서','공급망','새 공급처가 더 싼 견적을 냈다. 기존 부품과 같이 쓰려면 편차부터 확인해야 한다.',6,[
  c('두 공급처를 교차 검증한다',{cash:-90,quality:2,tech:8},{set:{reserve:true}}),
  c('검증 경험을 살려 주문을 나눈다',{cash:99,quality:1,trust:5},{requires:{quality:1}}),
  c('기존 공급처 물량으로 출고한다',{cash:150,fatigue:9})]),
 e('safety-drill','공장이 멈췄을 때 모이는 장소','방재 설비','첫 방재 훈련을 한다. 훈련 시간을 얼마나 쓰느냐에 따라 오늘 생산량과 이후 대비가 달라진다.',6,[
  c('장비 차단까지 전부 연습한다',{cash:-74,fatigue:-13,training:12},{set:{protected:true,maintained:true}}),
  c('담당자별 역할만 정리한다',{cash:68,training:6,morale:5},{set:{protected:true}}),
  c('생산량을 유지하고 설비 상태만 본다',{cash:132,fatigue:11})]),
 e('fair-invoice','내용이 비어 있는 거래 명세서','공정 거래','자금이 급하다는 상대가 사실과 다른 거래 기록을 요구한다. 단기 계약 여부를 판단해야 한다.',7,[
  c('증빙을 보존하고 거래를 거절한다',{cash:82,trust:11,quality:1}),
  c('검증된 다른 민간 주문을 받는다',{cash:132,growth:5}),
  risk('허위 기록을 알면서 거래한다',178)],s=>s.difficulty!=='easy'),
 e('new-hire-pair','새 동료의 첫 독립 작업','직원 교육','새로 온 동료가 처음 혼자 조립한다. 옆에서 피드백을 줄지, 선임은 자기 작업을 끝낼지 정한다.',7,[
  c('한 교대를 동료 교육에 쓴다',{cash:-52,training:16,morale:10,fatigue:-7}),
  c('검사 과정을 함께 진행한다',{cash:87,training:7,quality:1}),
  c('일정을 맞추고 다음 작업 때 복습한다',{cash:143,fatigue:10,growth:4})],s=>s.staff>0||s.training>=20),
 e('factory-temperature','작업장 온도계가 다시 올랐다','설비 운영','검사 장비가 한낮마다 수치를 다르게 낸다. 열을 줄이거나 검사 시간을 옮기는 방법이 있다.',7,[
  c('차열 설비와 보조 장비를 들인다',{cash:-125,capacity:1,quality:1,fatigue:-11}),
  c('서늘한 시간대로 작업을 조정한다',{cash:65,fatigue:-16,morale:6}),
  c('제품 재고를 납품하고 추가 검사를 미룬다',{cash:154,trust:-5,fatigue:9})]),
 e('depot-swap','부품 창고가 반대편으로 옮겨 간다','공급망','물건 찾는 데 쓰는 시간이 늘었다. 반납할 부품과 가까이 둘 부품을 정하려 한다.',7,[
  c('자주 쓰는 부품 재고를 분리한다',{cash:-60,training:7,quality:1},{set:{reserve:true}}),
  c('공동 창고를 요일제로 나눈다',{cash:88,fatigue:-11,morale:5}),
  c('이전 전에 남은 부품을 판매한다',{cash:144,growth:4})]),
 e('laboratory-samples','설치 환경이 서로 다른 두 샘플','기술 검증','고객이 보내준 두 샘플의 결과가 크게 다르다. 한 번 더 시험하거나 현재 확인된 범위만 안내하자.',7,[
  c('원인 가설 두 가지를 검증한다',{cash:-76},test(.50,'tech',{cash:275,tech:14,quality:1},{tech:8,fatigue:6})),
  c('검증된 환경에서만 사용을 권한다',{cash:95,trust:9,tech:4}),
  c('기존 고객 재주문을 먼저 처리한다',{cash:145,growth:5})]),
 e('spare-term','예비품은 몇 년까지 만들 수 있을까','유지보수 계약','관리기관에서 기존 설비와 오래 호환되는 부품을 원한다. 장기 지원 범위에 따라 계약 규모도 달라진다.',7,[
  c('부품 공급 계획까지 포함해 제안한다',{cash:-128},order(470,2,2,{capacity:2,tech:36})),
  c('검증된 기간만 명시하고 물량을 낮춘다',{cash:-66},order(276,1,1)),
  c('기존 고객 부품을 보충한다',{cash:137,trust:6,growth:4})]),
 e('investment-call','납품 소식을 들은 투자자의 연락','자금 조달','거래처의 평가를 본 투자자가 운영 현황을 묻는다. 우리 회사의 성장 계획을 설명할 자리다.',8,[
  c('200만 투자를 받고 6턴 성장 목표를 약속한다',{cash:200},{perkRequired:'investor',invest:true}),
  c('검증 자료만 공유하고 자체 운영한다',{cash:109,trust:8,tech:4}),
  c('상담보다 재주문을 먼저 챙긴다',{cash:151,growth:5,fatigue:8})]),
 e('shipment-scan','상품 위치가 화면에서 사라졌다','물류 대응','송장 기록과 실제 출고 박스가 서로 맞지 않는다. 정산 전에 위치부터 확인해야 한다.',8,[
  c('스캔 기록으로 누락 물량을 찾는다',{cash:133,trust:8,quality:1},{requires:{training:24}}),
  c('출고대에서 재검사한다',{cash:85,fatigue:5,quality:1}),
  c('문제 없는 상자부터 추가 판매한다',{cash:156,growth:6,trust:-3})]),
 e('late-shift','야간조가 먼저 멈춰 달라고 한다','직원 피로','물량을 조금만 줄이면 이번 주 야간 작업을 정리할 수 있다. 생산 속도와 장기 피로 사이의 결정이다.',8,[
  c('야간조를 쉬게 하고 일정부터 조정한다',{cash:77,fatigue:-23,morale:13}),
  c('숙련조만 남겨 급한 물량을 처리한다',{cash:137,fatigue:-10,training:6},{requires:{training:25}}),
  c('추가 수당으로 오늘 생산을 유지한다',{cash:167,fatigue:17,morale:-5})],s=>s.fatigue>=40),
 e('market-label','해외 거래처에서 다른 표기를 요구한다','해외 기술 검증','수입사가 자국 단위로 표시하는 센서를 원한다. 표기만 바꿀지 여러 언어를 묶어 검증할지 선택한다.',8,[
  c('언어와 단위를 함께 현지화한다',{cash:-83},test(.47,'tech',{cash:315,tech:12,growth:9},{tech:8,trust:-3})),
  c('지원 범위를 적은 샘플만 보낸다',{cash:77,tech:7,growth:6}),
  c('국내 거래처에 남은 재고를 보낸다',{cash:143,trust:5,growth:4})],s=>s.trust>=42),
 e('rain-checklist','빗물 지나간 자리의 점검표','재난 복구','물은 빠졌지만 하역장 바닥의 상태가 달라졌다. 다음 폭우 전에 기록을 남기는 게 중요하다.',8,[
  c('설비와 배수로를 점검하고 역할을 나눈다',{cash:72,quality:1,fatigue:-13},{set:{protected:true,maintained:true}}),
  c('부품을 위층으로 이동한다',{cash:105,training:5,fatigue:-6},{set:{reserve:true}}),
  c('하역장부터 재개해 미뤄진 물량을 처리한다',{cash:150,fatigue:9})]),
 e('door-counter','인원만 세면 된다는 주문서','제품 기획','한 시설은 온도나 습도 대신 방문 흐름만 확인하고 싶다. 필요한 기능을 좁히면 생산 부담을 줄일 수 있다.',8,[
  c('필요한 기능만 넣어 바로 제안한다',{cash:-79},order(345,1,1,{tech:29})),
  c('현장 사용법을 먼저 검증한다',{cash:88,tech:10,trust:6}),
  c('기존 제품을 그대로 민간에 판매한다',{cash:138,growth:5})]),
 e('comfort-calendar','휴무 달력의 빈칸','직원 만족','현장 직원이 월말에 연속으로 쉬고 싶다고 한다. 기존 주문 일정과 조율할 때다.',8,[
  c('주문을 정리하고 연속 휴무를 마련한다',{cash:74,fatigue:-20,morale:16}),
  c('교대를 바꿔 쉬는 날을 나눈다',{cash:113,fatigue:-11,morale:8}),
  c('이번 달 발주를 그대로 받고 수당을 준다',{cash:158,fatigue:11,morale:3})]),
 e('joint-rehearsal','연결할 장비가 세 종류다','기술 검증','협력 업체마다 설치 장비가 다르다. 각 장비를 직접 검증할수록 기술 자료를 더 많이 확보할 수 있다.',8,[
  c('세 장비의 테스트 데이터를 모은다',{cash:-80},test(.52,'tech',{cash:290,tech:14,quality:1},{tech:8,training:5})),
  c('가장 많이 쓰는 두 장비만 검증한다',{cash:96,tech:9,trust:4}),
  c('호환이 확인된 주문을 먼저 보낸다',{cash:151,growth:6,fatigue:5})]),
 trade('fair-rebate','계약 뒤에 돌아올 돈','소개업체가 계약서 밖의 부당한 대가를 요구한다. 투명한 조건으로 다시 협상하든, 연락을 끊든 결정할 때다.',9,183,
  c('공식 조건으로만 다시 협상한다',{cash:91,trust:10}),c('거래를 중단하고 직접 주문을 받는다',{cash:133,tech:5,growth:4})),
 e('small-rental','이틀만 필요한 장비','설비·대여','한 고객이 행사 기간에만 센서를 쓰길 원한다. 장비를 빌려주면 반납 뒤 시험을 함께 해야 한다.',9,[
  c('대여와 반납 검사를 묶어서 맡는다',{cash:153,quality:1,growth:7},{requires:{capacity:2}}),
  c('소량만 빌려주고 시간을 확보한다',{cash:108,trust:6,fatigue:-8}),
  c('판매 가능한 재고를 다른 곳에 보낸다',{cash:148,growth:4})]),
 e('old-line','남겨 둔 첫 번째 생산 라인','설비 운영','첫 제품을 만들던 장비가 아직 쓸 만하다. 정비해서 예비 라인으로 둘지 다른 용도를 찾자.',9,[
  c('부품을 교체하고 예비 라인으로 둔다',{cash:-120,capacity:1,fatigue:-11},{set:{maintained:true}}),
  c('보조 공정의 검사 장비로 전환한다',{cash:79,quality:1,tech:7}),
  c('사용하지 않는 장비 일부를 처분한다',{cash:165,growth:3})]),
 e('charge-back','두 번 빠져나간 생산비','현금 흐름','협력사 거래 내역을 맞추다가 같은 비용이 두 번 잡힌 것을 발견했다. 마감을 미루고 점검할지 결정하자.',9,[
  c('정산 파일을 맞춰 이중 지출을 정리한다',{cash:143,trust:6,training:5},{requires:{training:20}}),
  c('급한 정산부터 확인해 처리한다',{cash:115,growth:4}),
  c('사업팀과 함께 업무 흐름을 개선한다',{cash:85,training:10,morale:8})]),
 e('city-hall-drill','업무 시간 밖에만 열리는 현장','공공 납품','가상의 청사에서 야간에만 장비를 붙일 수 있다. 밤 작업을 모두 감당하려면 인력과 설비 여력이 필요하다.',9,[
  c('야간 검사까지 포함해 전체 일정을 맡는다',{cash:-145},order(490,3,2,{capacity:3,training:25})),
  c('한 구역부터 시험 설치한다',{cash:-74},order(290,1,1)),
  c('야간 대신 다음 주 민간 일정을 잡는다',{cash:150,fatigue:-11,growth:4})]),
 e('document-version','버전 이름이 같은 작업 설명서','직원 교육','팀원들이 날짜가 비슷한 서로 다른 설명서를 쓰고 있다. 정리하면 재작업을 줄일 수 있다.',9,[
  c('교육 시간에 설명서를 통합한다',{cash:64,training:13,quality:1,fatigue:-8},{set:{manual:true}}),
  c('불일치 목록만 만들어 즉시 공유한다',{cash:112,trust:5,training:6}),
  c('현재 기준으로 한 번 더 검사한다',{cash:144,quality:1,fatigue:10})]),
 e('recycled-case','돌아온 하우징의 두 번째 용도','품질 개선','반납된 외장 케이스를 다시 쓸 수 있는지 문의가 왔다. 검증 없이 기존 출고품에 섞을 수는 없다.',10,[
  c('강도와 밀폐 상태를 시험한다',{cash:-77},test(.50,'tech',{cash:265,quality:2,tech:10},{tech:7,fatigue:6})),
  c('기존 고객의 시연용으로만 활용한다',{cash:98,trust:7,tech:5}),
  c('검증된 새 케이스로 출고를 이어 간다',{cash:149,growth:5})]),
 e('quiet-memo','본사에 보내지 못한 현장 메모','직원 만족','작업자들이 소소한 불편을 오랫동안 적어 뒀다. 업무를 함께 관찰하면 무엇이 먼저인지 찾을 수 있다.',10,[
  c('직원들과 공정 순서를 바꿔 본다',{cash:97,training:10,fatigue:-14,morale:11}),
  c('큰 불편 두 가지부터 바로 개선한다',{cash:115,tech:6,morale:7}),
  c('업무를 멈추지 않고 메모를 보관한다',{cash:146,fatigue:9})]),
 e('shared-demonstration','한 자리에서 두 제품을 시연한다','시장 기회','가상 산업 행사에서 협력사와 공간을 나눌 수 있다. 장소는 절약되지만 시연을 함께 조율해야 한다.',10,[
  c('공동 시연으로 후속 주문을 노린다',{cash:-93},test(.53,'trust',{cash:322,growth:13,trust:7},{growth:5,fatigue:8})),
  c('제품 소개 시간을 짧게 운영한다',{cash:98,growth:6,tech:4}),
  c('기존 거래처의 주문만 받는다',{cash:151,growth:5})]),
 trade('fair-score','검사 결과를 바꿔 달라는 요청','상대가 실제 검사 결과와 다른 자료를 보내면 추가 물량을 주겠다고 한다. 팀이 지켜 온 품질의 기준이 시험대에 올랐다.',10,171,
  c('수치를 그대로 공유하고 추가 검증을 제안한다',{cash:78,trust:12,quality:1}),c('검사가 끝난 다른 주문을 출고한다',{cash:134,growth:5})),
 e('late-component','납품 하루 앞에 들어온 대체 부품','납기·공급망','기존 부품은 모자라고 대체품은 책상 위에 놓였다. 사용 범위를 줄여도 검사할 시간은 확보해야 한다.',10,[
  c('검증 이력으로 대체 부품을 승인한다',{cash:143,quality:1,tech:6},{requires:{quality:2,tech:38}}),
  c('예비재고를 우선 활용할 계획을 세운다',{cash:97,training:7,trust:7},{set:{reserve:true}}),
  c('기존 제품을 소량만 출고한다',{cash:126,growth:5,fatigue:-8})]),
 e('export-depot','항구 대신 현지 창고에서 받겠다는 바이어','해외 시장','거래처가 배송과 초기 수리를 한곳에서 처리해 달라고 한다. 맡을 범위를 좁히면 장기 위험을 낮출 수 있다.',11,[
  c('현지 파트너와 함께 계약을 검토한다',{cash:-102},test(.45,'trust',{cash:380,trust:9,growth:12},{tech:6,growth:5})),
  c('검증용 샘플과 취급 안내만 보낸다',{cash:100,tech:6,growth:6}),
  c('국내 유지보수 주문을 먼저 받는다',{cash:160,growth:5})],s=>s.growth>=20),
 e('satisfaction-pulse','모두가 같은 시간에 쉬고 싶다','직원 만족','자동 조립 설비는 돌아가도 팀원은 쉬어야 한다. 정지 시간을 한곳에 모을지 교대로 돌릴지 선택한다.',11,[
  c('설비를 멈추고 팀 전체가 재정비한다',{cash:71,fatigue:-21,morale:16}),
  c('검사와 휴식 시간을 서로 나눈다',{cash:114,quality:1,fatigue:-11,morale:7}),
  c('가동 시간을 유지해 주문을 소화한다',{cash:161,fatigue:12,morale:-5})]),
 e('repair-neighbor','옆 공장이 비워 둔 교정 장치','설비 복구','협력 공장 장비를 빌릴 수 있다. 장비 이동이 어려워 직접 고칠 수 있는 범위를 함께 확인해야 한다.',11,[
  c('장비를 복구하고 점검 역할도 나눈다',{cash:-100,capacity:1,quality:1,training:9},{set:{maintained:true}}),
  c('당장 필요한 교정만 맡긴다',{cash:103,quality:1,fatigue:-10}),
  c('당장 팔 수 있는 부품을 먼저 출고한다',{cash:151,fatigue:6,growth:5})]),
 e('modular-case','열지 않고는 수리할 수 없는 케이스','기술 검증','고객이 교체하기 어려운 부품을 쉽게 꺼낼 방법을 묻는다. 제품 구조를 바꾸면 재검사가 필요하다.',12,[
  c('분리형 케이스를 설계하고 시험한다',{cash:-90},test(.51,'tech',{cash:310,tech:15,growth:10},{tech:9,quality:1})),
  c('부품 교체 순서를 안내한다',{cash:104,training:8,trust:7}),
  c('수리용 완제품을 추가 판매한다',{cash:153,growth:6,trust:-3})]),
 e('handover-day','내일 떠나는 선임의 마지막 교대','직원 숙련','핵심 조립 순서를 아는 선임이 곧 이동한다. 시간을 들이면 최신 설비를 다루는 요령까지 남길 수 있다.',12,[
  c('공정 전체를 새 담당자와 함께 정리한다',{cash:65,training:15,fatigue:-15,morale:9},{set:{manual:true}}),
  c('마지막 출고를 같이 하고 영상으로 남긴다',{cash:108,training:7,quality:1},{set:{manual:true}}),
  c('선임의 손으로 급한 물량을 끝낸다',{cash:167,fatigue:11,morale:-6})],s=>s.training>=18),
 e('service-hub','제품을 사는 대신 관리해 달라 한다','유지보수 계약','고객이 여러 건물의 센서를 정기 점검해 달라고 한다. 지원 범위를 미리 합의해야 팀이 버틸 수 있다.',12,[
  c('세 건물 점검과 부품 교체를 함께 맡는다',{cash:-158},order(515,3,2,{capacity:2,training:28})),
  c('건물을 한 곳씩 확인한다',{cash:-67},order(291,1,1)),
  c('계약을 보류하고 기존 장비를 점검한다',{cash:141,trust:8,tech:4})]),
 e('audit-folders','점검 자료가 일곱 폴더에 흩어졌다','품질 관리','납품 뒤 점검 자료를 다시 요청받았다. 추적표가 있으면 거래처의 질문에 더 빨리 답할 수 있다.',12,[
  c('추적 자료를 대조하고 검사 내역을 묶는다',{cash:155,trust:9,quality:1},{requires:{quality:2,training:20}}),
  c('거래처와 자료 확인 일정을 조정한다',{cash:105,trust:8,training:5}),
  c('새 주문보다 기존 거래 지원을 먼저 끝낸다',{cash:138,tech:5,fatigue:-9})]),
 trade('fair-repair','실제로 고치지 않은 장비의 비용','가상의 협력사가 점검하지 않은 제품도 처리했다고 기록해 달라 한다. 다음 주문을 준다는 조건이 붙었다.',13,189,
  c('실제 정비 내역을 확인하고 요청을 거절한다',{cash:92,trust:11,quality:1}),c('독자 수리 주문을 소화한다',{cash:146,growth:5,training:4})),
 e('rival-recruit','경쟁사로부터 온 채용 제안','직원 이탈','팀원 한 명이 외부 채용 제안을 받았다. 붙잡기 위해 일시 보상을 제안하거나 업무 환경을 정비할 수 있다.',13,[
  c('작업 부담과 보상을 함께 고친다',{cash:85,morale:15,fatigue:-18}),
  c('인수인계 계획을 세워 팀의 부담을 낮춘다',{cash:111,training:9,fatigue:-11},{set:{manual:true}}),
  c('손에 있는 주문을 팀에 다시 나눈다',{cash:159,fatigue:15,morale:-8})]),
 e('model-choice','같은 기능을 만드는 두 설계도','기술 검증','신제품의 조립 구조가 갈렸다. 기존 부품을 살리면 출시가 빠르고, 새 구조는 고장 원인에 더 빨리 접근할 수 있다.',13,[
  c('수리하기 쉬운 설계안을 시험한다',{cash:-96},test(.52,'tech',{cash:335,tech:15,quality:2},{tech:8,training:6})),
  c('검증된 부품을 재사용한다',{cash:112,tech:8,quality:1}),
  c('기존 제품을 그대로 두고 재고를 보낸다',{cash:163,growth:7})]),
 e('rural-electric','전력이 자주 끊기는 작은 현장','공공 납품','가상의 외곽 시설에서 배터리로 버틸 수 있는 장치를 찾는다. 조건을 맞출수록 납품 규모를 키울 수 있다.',14,[
  c('보조 전원까지 검증한 제품을 제안한다',{cash:-170},order(575,3,2,{capacity:3,tech:48})),
  c('낮은 전력 설비가 갖춰진 곳부터 맡는다',{cash:-75},order(304,1,1)),
  c('민간 고객을 대상으로 작동 시험을 한다',{cash:148,tech:8,trust:5})]),
 e('heat-return','두꺼운 장갑으로 쓰기 어렵다','고객 개선','작업자가 장갑을 낀 채 버튼을 조작하기 어렵다고 한다. 사용성을 고칠수록 현장 문의를 줄일 수 있다.',14,[
  c('조작부를 넓히고 실제 사용 환경에서 시험한다',{cash:-83},test(.53,'tech',{cash:284,tech:12,trust:10},{tech:6,quality:1})),
  c('설정으로 대체 동작을 제공한다',{cash:113,tech:9,trust:6}),
  c('다른 고객에게 판매하고 개선을 기록한다',{cash:164,growth:6})]),
 e('support-queue','문의가 잠긴 제품 세대','유지보수','단종한 제품의 점검 문의가 아직 들어온다. 지원 범위를 정하면 새 제품 일정에도 여유가 난다.',15,[
  c('공식 부품 목록으로 구형 제품을 점검한다',{cash:140,tech:7,trust:10},{requires:{training:30}}),
  c('고객에게 예상 수리 기간을 알린다',{cash:112,trust:8,fatigue:-11}),
  c('기존 호환 제품을 배송한다',{cash:165,growth:6,fatigue:8})]),
 e('quarter-wage','결산 직전 밀린 두 번의 교대','직원·결산','추가 주문을 받으면 직원들의 휴식이 더 늦어진다. 이번 결산에는 당장의 자금과 다음 달 생산 모두 중요하다.',16,[
  c('교대를 재편하고 수고에 보답한다',{cash:93,fatigue:-20,morale:14}),
  c('숙련 팀과 짧게 추가 물량을 처리한다',{cash:153,fatigue:-9,growth:6},{requires:{training:34}}),
  c('야간까지 작업해 이번 달 매출을 잡는다',{cash:194,fatigue:18,morale:-9})]),
 e('renewal-batch','한꺼번에 돌아온 연간 갱신','공공 납품','여러 곳의 계약 검토가 같은 주에 돌아왔다. 일부만 맡아도 꾸준한 거래는 이어질 수 있다.',17,[
  c('품질 기록을 갖춰 세 현장에 제안한다',{cash:-183},order(648,3,1,{capacity:3,quality:2,training:30})),
  c('한 곳에 집중해서 갱신을 진행한다',{cash:-82},order(321,1,1)),
  c('검사·정비만 별도 서비스로 판다',{cash:165,trust:8,fatigue:-8})]),
 e('final-stocks','마지막 재고의 목적지','결산 판매','결산 전 마지막으로 나가는 팔레트다. 수량을 모두 팔지, 거래처의 긴급 교체품을 남길지 결정하자.',19,[
  c('고객 교체분을 남기고 나머지를 판다',{cash:144,trust:11,quality:1},{set:{reserve:true}}),
  c('재고를 일괄 판매해 현금을 회수한다',{cash:201,growth:7,fatigue:12}),
  c('생산을 줄이고 유지보수로 신뢰를 쌓는다',{cash:122,trust:12,fatigue:-15})]),
].map(item=>({...item,after:previousChoices[item.id],riskOffer:item.riskOffer||item.id==='fair-invoice'}));
