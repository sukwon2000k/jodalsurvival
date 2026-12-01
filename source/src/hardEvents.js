import {choice as c,event,order,trial} from './eventFactory.js';

/** 등장 시기를 나눠 4~27턴의 운영 과제가 서로 다른 판을 만듭니다. */
const hard=(id,title,tag,text,minTurn,choices,extra={})=>
 event(id,title,tag,text,choices,{hardOnly:true,minTurn,...extra});

export const hardEvents=[
 hard('grid-break','공단 전체 정전 예고','설비 위기','변전소 점검으로 가동 시간이 줄어든다. 비상전원을 준비하거나, 계획 생산량을 먼저 정리해야 한다.',4,[
  c('비상전원을 임대하고 가동을 유지한다',{cash:120,fatigue:14}),
  c('예비재고를 만들고 교대를 당긴다',{cash:-42,fatigue:-12,morale:8},{set:{reserve:true},note:'예비재고 확보'}),
  c('작업을 멈추고 설비를 정비한다',{cash:-42,fatigue:-29},{set:{maintained:true},note:'설비 정비'}),
  c('외부 공장과 생산을 나눠 맡는다',{cash:160,growth:4,trust:-4})]),
 hard('parts-fair','단종 직전의 핵심 부품','공급망 위기','공급사가 마지막 발주를 받고 있다. 재고가 남을 위험과 대체 부품을 시험할 비용을 비교해야 한다.',4,[
  c('이번 생산에 필요한 물량만 확보한다',{cash:80,growth:4}),
  c('예비재고를 함께 사들인다',{cash:-55,quality:1},{set:{reserve:true},note:'예비재고 확보'}),
  c('호환 부품 후보를 시험한다',{cash:-64},trial(.50,'tech',{cash:285,tech:13,growth:5},{tech:8,fatigue:6},'대체품 검증에 성공해 원가를 줄였다.','재시험이 필요해졌지만 측정값은 확보했다.')),
  c('완제품 재고를 팔고 생산을 늦춘다',{cash:137,fatigue:-15,trust:-4})]),
 hard('private-bulk','호텔 두 곳의 통합 교체','민간 매출','새 관리회사가 호텔 두 곳의 센서를 교체하려 한다. 직접 설치할지, 이미 만든 제품만 공급할지 정하자.',5,[
  c('두 곳의 설치까지 직접 맡는다',{cash:240,growth:8,fatigue:16},{requires:{capacity:2,training:20}}),
  c('설치는 고객에게 맡기고 제품만 판매한다',{cash:154,growth:5,trust:3}),
  c('기존 제품을 판매하고 다음 납품에 대비한다',{cash:100,morale:7,fatigue:-12}),
  c('설치 교육을 포함한 제품으로 개선한다',{cash:73,tech:12,training:8})]),
 hard('repair-lease','중고 교정 장비의 인수 제안','설비 투자','협력사가 교정 장비를 정리한다. 인수하면 검사 속도를 높일 수 있지만 현금 사정도 만만치 않다.',4,[
  c('장비를 인수하고 직원 교육도 진행한다',{cash:-125,capacity:1,quality:1,training:8}),
  c('급한 물량에만 장비를 빌린다',{cash:54,quality:1,fatigue:-6}),
  c('외부 교정 업체와 검사를 나눈다',{cash:81,trust:5,tech:6}),
  c('현 설비로 검사를 마치고 재고를 판매한다',{cash:136,fatigue:16,growth:4})]),
 hard('quiet-customer','서비스 종료를 고민하는 거래처','고객 이탈','기존 거래처가 잦은 알림을 줄여 달라고 한다. 현장을 방문하거나, 원격으로 먼저 조치할 수 있다.',5,[
  c('기술팀이 알림 기준을 현장에 맞춘다',{cash:122,trust:12,tech:6,fatigue:8},{requires:{tech:35}}),
  c('원격 설정을 안내하고 후속 상담을 잡는다',{cash:85,trust:6,morale:4}),
  c('시간을 들여 진단 기록과 안내서를 만든다',{cash:45,tech:9,training:10},{set:{manual:true},note:'매뉴얼 확보'}),
  c('지원 범위를 축소하고 다른 주문을 받는다',{cash:156,trust:-8,fatigue:-10})]),
 hard('supplier-inspection','부품 표본에서 발견한 편차','품질 위기','부품 일부에서 수치 차이가 발견됐다. 같은 자재를 쓴 전체 물량을 검사할지 판단해야 한다.',5,[
  c('전량을 확인하고 공정을 개선한다',{cash:-65,quality:2,trust:10,tech:8}),
  c('품질 기록으로 의심 물량만 좁힌다',{cash:132,trust:9,quality:1},{requires:{quality:2}}),
  c('이상이 없는 출고분부터 정리한다',{cash:102,trust:3,fatigue:7}),
  c('영향을 받은 물량을 재작업한다',{cash:72,training:7,fatigue:15})]),
 hard('new-mentor','팀에서 실습을 가르칠 사람','숙련 투자','한 직원이 신규 작업자 교육을 자원했다. 지금 시간을 내면 다음 설치 현장에 팀을 나눠 보낼 수 있다.',4,[
  c('현장 실습을 정식 교대에 포함한다',{cash:-50,training:24,morale:12,fatigue:-11}),
  c('직원 제안을 받아 자율 연습으로 운영한다',{cash:67,training:13,morale:8}),
  c('자주 틀리는 과정부터 교본을 정리한다',{cash:95,training:8,tech:4},{set:{manual:true},note:'매뉴얼 확보'}),
  c('숙련자가 맡은 추가 생산을 먼저 끝낸다',{cash:155,growth:5,fatigue:17,morale:-6})]),
 hard('makers-market','지역 제조업 장터 참가 제안','판로 개척','지역 제조업체가 한자리에 모인다. 처음 보는 고객에게 제품을 어떻게 보여줄지 정하자.',4,[
  c('검증 데이터를 곁들여 공개 시연한다',{cash:-65},trial(.54,'tech',{cash:340,trust:8,growth:9},{tech:6,morale:-3},'시연을 본 구매자가 주문했다.','구매는 보류됐지만 시험 의견을 받았다.')),
  c('소모품과 설치 안내를 묶어 판매한다',{cash:125,tech:5,growth:5}),
  c('직원 교육용으로 현장 경험을 쌓는다',{cash:65,training:14,morale:7}),
  c('행사는 미루고 기존 고객에게 직판한다',{cash:154,trust:3,fatigue:12})]),
 hard('small-town','작은 마을의 실외 관측망','공공 납품','여러 장소에 실외 센서를 설치하는 가상의 의뢰다. 한곳에서 내구성을 검증하고 갈 수도 있다.',7,[
  c('고장이 나도 대응할 예비 물량까지 납품한다',{cash:-186},order(635,3,2,{capacity:2,quality:1})),
  c('한 곳의 시범 물량부터 진행한다',{cash:-67},order(260,1,1)),
  c('기술 자료를 보완하며 민간 판매를 이어간다',{cash:122,tech:7,growth:4}),
  c('외부 환경에 맞춘 소재만 먼저 시험한다',{cash:60,quality:1,tech:10})]),
 hard('service-renewal','보증 종료 제품의 점검 계약','고객 유지','사용 중인 장비를 통째로 바꾸기보다 점검을 요청했다. 점검 과정에서 공정 개선 기회도 얻을 수 있다.',8,[
  c('시리얼별 점검 기록을 기반으로 계약한다',{cash:235,trust:9,tech:6,growth:6},{requires:{quality:2,tech:38}}),
  c('예정된 현장만 방문한다',{cash:150,trust:5,fatigue:6}),
  c('현장 점검과 인수인계 교육을 병행한다',{cash:87,training:14,morale:8}),
  c('점검 계약을 보류하고 팀을 쉬게 한다',{cash:72,fatigue:-26,morale:13})]),
 hard('clinic-outage','시설 장애로 당겨진 배송 요청','긴급 납기','거래처의 기존 장비가 갑자기 고장 났다. 평소보다 짧은 일정에 맞추려면 설비와 숙련이 중요하다.',9,[
  c('숙련팀으로 긴급 물량을 처리한다',{cash:-143,fatigue:8},order(610,3,1,{capacity:2,training:30})),
  c('완성된 소량을 먼저 보내겠다 제안한다',{cash:-55},order(245,1,1)),
  c('진단 지원만 맡아 현장 신뢰를 쌓는다',{cash:113,trust:8,tech:5}),
  c('일정에 맞는 다른 생산으로 전환한다',{cash:157,growth:4,fatigue:-11})]),
 hard('group-visit','고객이 생산실을 직접 보러 온다','품질 점검','생산설비와 검사 기록을 확인하겠다는 연락이 왔다. 준비 시간만큼 당일 생산량은 줄어든다.',8,[
  c('검사 이력을 공개하고 장기 거래를 협의한다',{cash:208,trust:15,growth:6},{requires:{quality:2}}),
  c('대표 공정과 출고 기준만 안내한다',{cash:96,trust:8,morale:6}),
  c('이번 기회에 작업 표준을 다시 만든다',{cash:-29,quality:2,training:10,tech:6}),
  c('방문은 다음으로 잡고 생산량을 늘린다',{cash:148,fatigue:14,trust:-5})]),
 hard('sensor-batch','측정값이 흔들린 새 배치','기술 위기','같은 날 조립한 제품에서 측정 편차가 발견됐다. 기존 시험 결과를 활용할 수 있다면 손실을 줄일 수 있다.',8,[
  c('원인을 찾아 불량 범위를 빠르게 좁힌다',{cash:126,trust:8,tech:11},{requires:{tech:43,quality:1}}),
  c('정상 물량만 출고하고 결함 시료를 남긴다',{cash:90,trust:4,quality:1}),
  c('기술팀이 측정 절차 자체를 다시 연구한다',{cash:-44,tech:18,training:6}),
  c('결함품을 폐기하고 다른 주문을 처리한다',{cash:117,trust:-3,fatigue:11})]),
 hard('joint-lab','서로 다른 공정의 합동 실험','기술 도전','협력사가 새 하우징 구조를 시험하자고 한다. 시험에 성공하면 생산비를 낮추고 추가 문의를 받을 수 있다.',9,[
  c('공동 실험에 개발 시간을 배분한다',{cash:-82},trial(.48,'tech',{cash:390,tech:15,growth:10},{tech:10,fatigue:12},'금형 수정으로 생산성이 좋아져 후속 주문을 수주했다.','실험 조건을 바꿔야 하지만 기술 자료를 얻었다.')),
  c('잘 아는 공정만 개선한다',{cash:96,tech:9,quality:1}),
  c('새 방식은 견학하고 직원 교육에 적용한다',{cash:75,training:15,morale:7}),
  c('기존 제품을 소량씩 공급한다',{cash:160,growth:5,fatigue:9})]),
 hard('union-shift','교대표를 다시 짜자는 생산팀','직원 관리','누적 야간근무가 특정 사람에게 몰렸다. 배치를 조정하면 인력이 돌아오지만 그만큼 물량을 덜 처리한다.',7,[
  c('숙련팀이 교차 교육과 교대를 이끈다',{cash:130,fatigue:-31,morale:13,training:6},{requires:{training:30}}),
  c('전체 근무표를 줄이고 미뤄둔 휴식을 준다',{cash:63,fatigue:-38,morale:16}),
  c('급한 주문 위주로 재배치한다',{cash:119,fatigue:-18,morale:7}),
  c('이번 주 생산량을 먼저 맞춘다',{cash:186,fatigue:19,morale:-13})]),
 hard('export-spares','해외 거래처가 필요한 건 예비 부품','수출 대응','가상 해외 고객은 장비보다 수리용 부품의 공급 기간을 먼저 묻는다. 작은 공급부터 신뢰를 쌓을 수 있다.',10,[
  c('부품과 원격 교육을 묶어 공급한다',{cash:250,growth:9,trust:7,tech:5},{requires:{tech:45,training:25}}),
  c('교체용 부품만 먼저 판매한다',{cash:162,growth:6,trust:4}),
  c('번역 자료와 호환표를 정비한다',{cash:82,tech:12,trust:5}),
  c('국내 주문부터 처리하고 해외 상담을 유지한다',{cash:121,fatigue:-14,morale:5})]),
 hard('sensor-library','학교 여러 곳의 실습 키트','대형 납품','교육 담당자들이 실습용 키트와 설치 안내를 함께 원한다. 설명 자료를 준비한 팀이 유리하다.',13,[
  c('실습 교육까지 포함해 여러 곳에 공급한다',{cash:-190},order(785,4,2,{capacity:3,training:35})),
  c('필요한 수량부터 나눠 납품한다',{cash:-77},order(300,1,1)),
  c('민간 교육기관부터 키트를 보급한다',{cash:158,growth:6,training:8}),
  c('실습 안내를 도식화하고 직원에게 교육한다',{cash:85,tech:9,training:14,morale:6})]),
 hard('production-forecast','오차를 찾아낸 생산 데이터','운영 개선','수요표와 실제 생산량이 계속 어긋난다. 장비와 데이터를 갖춘 상태라면 가장 손실이 큰 구간부터 손볼 수 있다.',13,[
  c('생산 데이터를 분석해 공정을 개선한다',{cash:225,growth:7,tech:11,fatigue:-11},{requires:{tech:47,capacity:2}}),
  c('잘 팔리는 물량으로 생산을 조정한다',{cash:145,growth:5,fatigue:-15}),
  c('센서 교정과 데이터 수집부터 개선한다',{cash:74,tech:13,quality:1}),
  c('대기 중인 물량을 우선 생산한다',{cash:185,fatigue:16,growth:5})]),
 hard('flood-dryrun','비가 오기 전 방재 훈련','설비 보호','장마를 앞두고 창고와 생산실을 확인한다. 시간을 내서 준비하면 실제 피해가 닥쳤을 때 대응하기 쉽다.',8,[
  c('시설을 정비하고 바닥 위로 재고를 옮긴다',{cash:-68,fatigue:-12,morale:8},{set:{maintained:true,protected:true},note:'설비 정비 · 방재 준비'}),
  c('방재 구역을 만들고 일부 물량을 판매한다',{cash:60,trust:4},{set:{protected:true},note:'방재 준비'}),
  c('교대 훈련을 진행하고 외부 창고를 조사한다',{cash:81,training:11,fatigue:-17}),
  c('오늘 출고부터 끝내고 점검은 다음으로 미룬다',{cash:160,growth:5,fatigue:11})]),
 hard('showroom-rush','시연 직후 들어온 두 건의 제안','판매 기회','가상 산업 행사에서 상담 두 건이 동시에 들어왔다. 개발 역량을 약속할지, 즉시 납품 가능한 제품을 제안할지 고르자.',14,[
  c('맞춤 기능을 검증한 뒤 두 곳과 협상한다',{cash:-92},trial(.56,'tech',{cash:465,growth:13,trust:9},{tech:10,fatigue:9},'시연 근거가 인정되어 두 곳과 계약을 체결했다.','주문은 보류됐지만 시험에 쓸 데이터를 확보했다.')),
  c('설치 여력이 있을 때 표준 제품을 공급한다',{cash:256,growth:10,fatigue:8},{requires:{capacity:2,training:25}}),
  c('한 곳의 소량 주문을 먼저 받는다',{cash:159,growth:7,trust:4}),
  c('기술 상담만 진행하고 팀을 재정비한다',{cash:89,tech:10,fatigue:-19,morale:9})]),
 hard('cash-cycle','분기말에 몰린 정산 서류','현금 흐름','정산 서류와 고객 대응 업무가 한꺼번에 밀렸다. 빠른 회수를 택할지, 품질과 고객 지원을 더 챙길지 결정하자.',16,[
  c('준비한 기록으로 계약 거래를 빠르게 정리한다',{cash:225,trust:8,growth:6},{requires:{quality:2,training:30}}),
  c('대금 조건이 짧은 기존 물량을 우선 처리한다',{cash:165,growth:5,fatigue:5}),
  c('밀린 고객 대응을 정리하고 정산 시점을 조율한다',{cash:110,trust:10,fatigue:-18}),
  c('장부를 정리하며 지출을 줄인다',{cash:135,morale:8,fatigue:-13})]),
 hard('remote-village','같은 장비, 전혀 다른 설치 조건','공공 납품','전파가 약하고 이동이 어려운 여러 현장의 가상 발주다. 장비와 기술 준비를 빼먹으면 납품 뒤 지원이 어려워진다.',15,[
  c('현장별 설치 여유를 갖추고 넓게 납품한다',{cash:-230},order(890,4,2,{capacity:3,tech:52,training:25})),
  c('이동 거리와 지원 범위를 줄여 제안한다',{cash:-88},order(325,1,1)),
  c('통신 환경 시험 서비스를 제공한다',{cash:145,trust:6,tech:8}),
  c('준비된 제품을 가까운 민간 현장에 보낸다',{cash:175,growth:6,fatigue:-9})]),
 hard('successor-plan','현장 담당자의 장기 휴직','인력 위기','핵심 담당자가 곧 휴직한다. 인수인계를 서두를 수도 있고, 대신 팀 전체가 업무를 나눌 수 있다.',15,[
  c('문서와 숙련을 바탕으로 작업을 분산한다',{cash:152,morale:12,fatigue:-24,training:9},{requires:{training:37}}),
  c('인수인계 기간을 늘리고 쉬운 주문만 받는다',{cash:103,training:12,fatigue:-25,morale:11},{set:{manual:true},note:'매뉴얼 확보'}),
  c('숙련자가 필요한 작업은 외부에 맡긴다',{cash:134,fatigue:-10,trust:3}),
  c('기존 일정에 맞춰 생산을 밀어붙인다',{cash:195,growth:7,morale:-15,fatigue:19})]),
 hard('last-assembly','결산 전 마지막 가동 시간','결산 앞 승부','앞으로 가동할 수 있는 시간이 길지 않다. 마지막 생산을 납품과 기술 개선, 자금 확보 중 어디에 쓸까?',20,[
  c('검증된 설비로 집중 납품한다',{cash:-140},order(625,3,1,{capacity:3,training:35})),
  c('정리한 재고를 여러 민간 고객에게 판매한다',{cash:190,growth:7,trust:4}),
  c('기술 검증과 후속 자료를 남긴다',{cash:105,tech:13,quality:1}),
  c('작업을 줄이고 기존 고객의 문의를 처리한다',{cash:138,trust:10,fatigue:-23})]),
];

/** 기존 선택지 인덱스는 저장・컬렉션 호환을 위해 뒤에만 추가합니다. */
const h=(label,effect,extra={})=>c(label,effect,{...extra,hardOnly:true});
export const hardChoices={
 first:h('민간 교체 물량을 받고 작업 인수인계도 한다',{cash:60,training:9,morale:6}),
 team:h('숙련자의 작업을 기록하고 하루 생산한다',{cash:75,training:10,fatigue:10},{set:{manual:true},note:'매뉴얼 확보'}),
 quality:h('검사 기록을 만들며 소량 재고를 판매한다',{cash:66,quality:1,trust:4,fatigue:8}),
 maintenance:h('필요한 부품만 교체하고 예방 점검을 한다',{cash:62,fatigue:-13},{set:{maintained:true},note:'설비 정비'}),
 research:h('기존 장비에서 검증하고 개선 지원을 맡는다',{cash:74,tech:9,trust:4,growth:4},{requires:{tech:25}}),
 venture:h('현장 판매와 함께 최소한의 검증 자료를 정리한다',{cash:70,growth:5,trust:5,fatigue:7}),
 overtime:h('숙련자가 교대를 정리하며 소량만 출고한다',{cash:112,morale:10,fatigue:-24},{requires:{training:24}}),
 bigorder:h('1차 물량을 조건부로 받아 시장을 시험한다',{cash:-58},order(220,1,1)),
 supply:h('검증한 대체 부품으로 민간 재고를 조립한다',{cash:139,tech:5,growth:5},{requires:{quality:1}}),
 cashflow:h('외부 점검 일을 맡아 당일 자금을 마련한다',{cash:115,morale:5,fatigue:-11},{requires:{tech:32}}),
 repair:h('검사 기록을 확인하고 문제 물량만 먼저 조치한다',{cash:44,trust:9,tech:7},{requires:{quality:2}}),
 energy:h('가동률을 조정하고 남는 소모품을 판매한다',{cash:110,fatigue:-13,morale:6}),
 hire:h('단기 작업 교육을 맡기고 기술은 내부에 남긴다',{cash:-58,training:15,fatigue:-13,tech:6}),
 last:h('남는 설비로 현장 개선과 단기 판매를 병행한다',{cash:85,tech:10,trust:6,growth:5},{requires:{capacity:2,training:22}}),
 'joint-office':h('숙련팀이 장비 이전을 맡아 비용을 아낀다',{cash:-65,capacity:1,fatigue:-6},{requires:{training:24}}),
 'night-shift':h('예비 부품으로 작업을 당겨 야간 근무를 줄인다',{cash:85,morale:9,fatigue:-25}),
 'repair-crisis':h('검증된 협력 라인에서 작업을 재개한다',{cash:145,trust:8,fatigue:-15},{requires:{tech:35,quality:1}}),
 'staff-crisis':h('기록한 작업 기준으로 다른 교대조를 투입한다',{cash:125,training:6,morale:10,fatigue:-20},{requires:{training:25}}),
};
