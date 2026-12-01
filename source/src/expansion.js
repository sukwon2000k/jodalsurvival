import {choice as c,event,order,trial} from './eventFactory.js';

export const expansionEvents=[
 event('joint-office','공동 작업장을 쓰자는 제안','설비 투자','옆 공장의 빈 조립 라인을 빌릴 수 있다. 장비를 늘리면 다음 대형 계약에 여유가 생기지만, 오늘 현금은 묶인다.',[
  c('조립 라인을 공동으로 사용한다',{cash:-130,capacity:1,fatigue:-10}),
  c('현재 설비에 맞춰 물량을 조정한다',{cash:75,growth:4,morale:5}),
  c('임시로 외주 가공을 시험한다',{cash:-50,tech:8,quality:1})]),
 event('night-shift','야간 작업표에 남은 공백','직원 관리','출고 일정이 겹쳤다. 야간 작업을 밀어붙이면 오늘 실적은 늘지만, 지친 직원들이 다음 납기에 부담을 안게 된다.',[
  c('교대 인력과 휴식을 확보한다',{cash:-55,morale:12,fatigue:-31}),
  c('작업량을 줄이고 회복 시간을 둔다',{cash:35,growth:3,fatigue:-18}),
  c('연장 작업으로 오늘 물량을 끝낸다',{cash:155,growth:6,fatigue:24,morale:-14})]),
 event('museum-order','박물관 세 곳의 환경센서','대형 납품','세 곳의 박물관이 같은 시기에 센서를 설치하려 한다. 일정에 자신 있다면 더 큰 수익을 기대할 수 있다.',[
  c('세 곳의 물량을 모두 맡는다',{cash:-185},order(570,3,2,{capacity:2})),
  c('한 곳부터 단계적으로 설치한다',{cash:-80},order(255,1,1)),
  c('공공 입찰 일정은 미루고 민간 재고를 판다',{cash:115,growth:4})]),
 event('mentoring','실수에서 만든 작업 교본','숙련 투자','조립팀에서 신입 교육에 쓸 교본을 만들었다. 교육 시간을 확보할지, 지금 주문에 집중할지 선택하자.',[
  c('교육 시간을 정식 배정한다',{cash:-60,training:22,morale:9,fatigue:-8},{set:{manual:true},note:'매뉴얼 확보'}),
  c('매뉴얼을 정리하고 소량 생산한다',{cash:75,training:7,morale:5},{set:{manual:true},note:'매뉴얼 확보'}),
  c('주문이 몰린 오늘은 교육을 미룬다',{cash:135,growth:5,fatigue:14})]),
 event('overheat','시험실에 찍힌 49도','품질 위기','장시간 가동 중 오작동이 발견됐다. 선제적으로 결함을 막으면 비용이 들고, 검사를 줄이면 후속 위험이 커진다.',[
  c('장비를 멈추고 열 설계를 다시 검증한다',{cash:-95,tech:14,quality:2,trust:7}),
  c('원인이 확인된 공정부터 고친다',{cash:-48,quality:1,fatigue:6,trust:4}),
  c('다른 정상 제품만 판매한다',{cash:80,growth:4})],{minTurn:5}),
 event('staff-voice','한 줄씩 적힌 익명 건의함','조직 운영','직원들이 불편한 공정을 적어 냈다. 반영할 시간은 부족하지만 이대로 두면 작업 의욕이 떨어진다.',[
  c('건의 내용을 반영해 공정을 고친다',{cash:-40,morale:21,fatigue:-16,training:6}),
  c('면담 시간을 마련하고 당장 바꿀 부분부터 반영한다',{cash:40,morale:11,fatigue:-8}),
  c('생산 일정부터 채운다',{cash:130,morale:-15,fatigue:16})]),
 event('battery-lab','한 번 충전으로 더 오래','기술 도전','현장 교체 주기를 늘려 달라는 요청이 왔다. 전력 최적화에 성공하면 새 수요를 잡을 수 있다.',[
  c('저전력 설계를 시제품에 시험한다',{cash:-90},trial(.50,'tech',{cash:315,tech:16,growth:9},{tech:8,fatigue:7},'저전력 시제품의 시험 결과가 좋아 예약 주문을 받았다.','검증이 길어졌지만 다음 개발에 쓸 측정값을 얻었다.')),
  c('현재 제품을 개선하고 재고를 판매한다',{cash:83,tech:7,growth:5}),
  c('기존 제품용 교체 안내서를 배포한다',{cash:45,trust:8,morale:4})],{minTurn:5}),
 event('clinic-demo','야간 병동의 검증 요청','현장 기회','환경센서로 병동의 환기 흐름을 관찰하는 가상의 검증이다. 설치 후 대응해야 할 시간까지 따져 보자.',[
  c('현장 기술팀을 붙여 검증한다',{cash:-105},trial(.49,'tech',{cash:320,trust:12,growth:10,tech:10},{tech:6,fatigue:10},'현장 요구를 만족해 가상의 후속 주문을 확보했다.','센서 오경보를 줄이는 추가 검증이 필요해졌다.')),
  c('작은 범위로 측정하고 개선 자료를 받는다',{cash:53,tech:8,trust:6}),
  c('기존 고객 작업을 먼저 마무리한다',{cash:115,growth:4})],{minTurn:8,when:s=>s.tech>=24}),
 event('cold-wave','한파에 멈춘 부품 운송','공급망 위기','협력업체 창고에서 출고가 늦어졌다. 다른 공급처를 검증할지, 물량을 줄여 첫 출고를 지킬지 판단해야 한다.',[
  c('대체 공급처를 검증하고 재고를 남긴다',{cash:-64,quality:1,trust:5},{set:{reserve:true},note:'예비재고 확보'}),
  c('확보한 물량만 납품 일정에 맞춘다',{cash:72,trust:4,growth:3}),
  c('긴급 운송을 마련해 추가 생산한다',{cash:150,growth:7,fatigue:20})],{minTurn:5}),
 event('open-spec','같은 규격, 다른 수요처','계약 기회','가상의 공동 발주에서 연동 시험을 통과해야 한다. 기술 준비가 되어 있으면 여러 곳에 납품할 수 있다.',[
  c('연동 시험을 거쳐 대형 납품을 맡는다',{cash:-220},order(720,4,2,{capacity:3,tech:45})),
  c('유지보수가 가능한 범위만 제안한다',{cash:-83},order(285,1,1)),
  c('기술 자료를 정리하며 소규모 판매를 병행한다',{cash:115,growth:5,tech:5})],{minTurn:10}),
 event('renewal','재계약 전에 고칠 한 가지','고객 유지','고객이 화면의 불편을 해결하면 재구매를 검토하겠다고 한다. 수정할 시간과 추가 매출 사이에서 결정하자.',[
  c('설치 불편을 개선하고 재구매 물량을 준비한다',{cash:135,growth:6,trust:8,tech:5,fatigue:10}),
  c('상주 지원을 줄이고 매뉴얼을 보강한다',{cash:70,growth:4,trust:6,morale:6},{set:{manual:true},note:'매뉴얼 확보'}),
  c('일부 요청은 거절하고 새 주문을 받는다',{cash:185,growth:7,trust:-5})],{minTurn:7}),
 event('double-book','같은 날로 잡힌 두 설치 일정','납기 위기','설치 두 곳의 일정이 겹쳤다. 둘 다 잡으려면 설비 여유와 숙련팀이 필요하다.',[
  c('숙련팀을 나누어 두 곳에 납품한다',{cash:-165,fatigue:7},order(550,3,1,{capacity:2,training:25})),
  c('한 곳의 일정을 협의하고 소량만 납품한다',{cash:-68},order(240,1,1)),
  c('현장 지원만 맡고 설치 제안은 보류한다',{cash:105,growth:4,trust:4,fatigue:-12})],{minTurn:7}),
 event('competitor-exit','경쟁사가 비운 물량','뜻밖의 기회','경쟁사 생산이 중단된 뒤 공급 문의가 왔다. 한동안 수요가 늘 수 있지만 과도한 약속은 다시 되돌리기 어렵다.',[
  c('기존 라인을 확장해 물량을 확보한다',{cash:-210,capacity:1},order(690,4,2,{capacity:2})),
  c('감당할 수 있는 물량만 맡는다',{cash:-85},order(280,1,1)),
  c('부품과 인력을 정비하며 단기 판매를 한다',{cash:115,growth:4,morale:6,fatigue:-14})],{minTurn:9}),
 event('offline-guide','현장에서 통신이 끊긴다면','기술 도전','한 현장에서 통신이 불안정하다는 피드백을 줬다. 데이터를 저장해 두는 기능을 개발할 수 있다.',[
  c('오프라인 저장 기능을 개발한다',{cash:-90},trial(.48,'tech',{cash:315,tech:15,trust:9,growth:8},{tech:9,fatigue:8},'현장 검증을 통과하고 추가 주문 문의가 왔다.','일부 데이터가 남지 않아 수정이 필요하다.')),
  c('설치 안내를 보강하고 기존 제품을 판매한다',{cash:95,tech:6,trust:5}),
  c('현장 지원 범위와 일정을 좁힌다',{cash:75,trust:7,fatigue:-11})],{minTurn:5}),
 event('factory-share','교육받은 직원의 공정 제안','팀 성장','직원들이 직접 만든 점검표를 조립에 적용해 보자고 한다. 숙련팀이라면 아낀 시간으로 주문을 더 소화할 수 있다.',[
  c('새 공정을 채택하고 추가 생산한다',{cash:185,growth:8,morale:8,fatigue:-7},{requires:{training:30,morale:60}}),
  c('작은 물량에서 먼저 시험한다',{cash:83,training:13,morale:6,fatigue:-6}),
  c('현재 방식으로 생산하고 다음 기회를 본다',{cash:118,growth:4,fatigue:10})],{minTurn:5}),
 event('public-demo-fair','현장 설명회에서 온 질문','시장 개척','제품을 써 보지 않은 수요처 담당자들이 데이터를 신뢰할 근거를 묻는다. 시연의 깊이와 준비 비용을 결정하자.',[
  c('검증 데이터와 함께 직접 시연한다',{cash:-76},trial(.54,'tech',{cash:290,trust:12,growth:9},{trust:5,tech:6},'설득력 있는 시연으로 후속 주문을 얻었다.','주문은 보류됐지만 현장 의견을 모았다.')),
  c('기존 고객 사례와 사용법을 공유한다',{cash:84,trust:8,growth:5}),
  c('준비 자료만 전달하고 작업 시간을 확보한다',{cash:101,fatigue:-10})],{minTurn:6}),
 event('field-return','현장에서 돌아온 센서 상자','품질 사고','온도 편차 신고가 들어왔다. 가상의 시험 기준을 맞추려면 회수 범위와 고객 지원 부담을 고민해야 한다.',[
  c('사전 품질 기록으로 신속 교체한다',{cash:-36,trust:11,tech:5,fatigue:-5},{requires:{quality:2}}),
  c('우선 문제가 확인된 제품부터 대응한다',{cash:67,trust:3,quality:1,fatigue:6}),
  c('일정을 다시 안내하고 정상 물량을 판매한다',{cash:126,trust:-7,fatigue:10})],{minTurn:7}),
 event('retirement','베테랑이 남긴 작업 인수인계','인력 위기','핵심 직원이 곧 퇴사한다. 업무 공백을 덜려면 남은 인수인계 시간을 어떻게 쓸지 정해야 한다.',[
  c('교육 시간을 확보하고 매뉴얼을 정리한다',{cash:-48,training:14,morale:9,fatigue:-15},{set:{manual:true},note:'매뉴얼 확보'}),
  c('공정을 단순화하고 남은 주문만 처리한다',{cash:87,training:-5,fatigue:-8}),
  c('밀린 물량에 인력을 집중한다',{cash:146,growth:6,training:-13,fatigue:12})],{minTurn:7}),
 event('rollout','전국 연쇄 설치 제안','결산 앞 승부','거래처가 설치 지역을 대폭 늘리자는 제안을 보냈다. 안정적인 소량 이행과 대형 계약의 매출 차이가 크다.',[
  c('충분한 장비와 숙련팀으로 대형 계약을 맡는다',{cash:-265},order(940,4,2,{capacity:3,training:30,tech:45})),
  c('지역 한 곳의 물량부터 이행한다',{cash:-95},order(330,1,1)),
  c('민간 공급망부터 넓힌다',{cash:158,growth:8,trust:3})],{minTurn:13}),
 event('regional-order','지역 시설 여러 곳의 공동 문의','판로 확대','소규모 공공시설에서 같은 장비를 쓰고 싶다고 문의했다. 규모가 커질수록 지원 인력까지 고려해야 한다.',[
  c('설비와 지원팀을 나눠 다중 납품을 맡는다',{cash:-175},order(560,3,2,{capacity:2})),
  c('지원 가능한 현장부터 맡는다',{cash:-69},order(238,1,1)),
  c('먼저 연락이 온 민간 고객을 응대한다',{cash:116,trust:5,growth:5})],{minTurn:7}),
 event('service-plan','유지보수 계약을 함께 제안받다','판로 확대','납품 경험이 있는 거래처가 소모품 공급을 제안했다. 설비와 기술을 갖춰 두면 주문 규모를 늘리기 쉽다.',[
  c('호환 부품을 생산해 장기 물량을 잡는다',{cash:330,tech:6,growth:9,fatigue:9},{requires:{capacity:2,tech:45}}),
  c('부담이 적은 단기 공급만 맡는다',{cash:165,trust:5,growth:5}),
  c('소모품 설계부터 검증한다',{cash:100,tech:11,fatigue:-10})],{minTurn:6}),
 event('inventory-pool','가까운 협력사의 공동 재고','설비 투자','협력 공장과 보유한 부품을 서로 교환할 수 있게 됐다. 남는 부품으로 재고를 마련할지, 추가 생산에 쓸지 정하자.',[
  c('유휴 부품을 교환하고 라인을 보강한다',{cash:-75,capacity:1,fatigue:-15},{set:{reserve:true},note:'예비재고 확보'}),
  c('남는 부품을 판매하고 작업을 조정한다',{cash:125,fatigue:-17,morale:7}),
  c('여유 설비로 부품을 완제품으로 만든다',{cash:225,growth:8,fatigue:7},{requires:{capacity:2}})],{minTurn:5}),
 event('refurbish','점검이 끝난 센서의 두 번째 쓰임','고객 유지','정비한 시연 물량을 민간 교육시설이 사겠다고 한다. 점검 기록과 기술이 충분하면 더 많이 정산받을 수 있다.',[
  c('정비 성적서와 함께 추가 물량을 판매한다',{cash:255,trust:8,growth:7},{requires:{tech:38,quality:2}}),
  c('검증된 기본 물량만 판매한다',{cash:148,growth:5,fatigue:-10}),
  c('교육용 설치 자료를 먼저 개선한다',{cash:90,tech:10,training:10})],{minTurn:9}),
 event('repair-crisis','잠긴 생산실, 아침까지 복구할까','위기 후속','사고 여파로 조립 공간이 막혔다. 외부 작업장을 빌릴 수도 있고, 생산을 줄여 직원과 장비를 회복시킬 수도 있다.',[
  c('복구와 교대 인력을 함께 확보한다',{cash:-85,capacity:1,fatigue:-27,trust:6},{set:{maintained:true},note:'설비 정비 완료'}),
  c('소량만 생산하며 순차적으로 복구한다',{cash:86,fatigue:-21,morale:8}),
  c('장비 복구 전에 요구 물량부터 처리한다',{cash:175,fatigue:24,trust:-7})],{followUp:true}),
 event('staff-crisis','다음 교대조가 출근을 미뤘다','위기 후속','업무가 한 팀에 몰리면서 당장 다음 일정이 불확실해졌다. 회복할 시간과 매출 사이에서 우선순위를 정해야 한다.',[
  c('교대를 재편하고 긴 휴식을 보장한다',{cash:-60,fatigue:-42,morale:21,training:5}),
  c('물량을 줄여 쉬면서 출고한다',{cash:75,fatigue:-27,morale:12}),
  c('마지막까지 주문을 우선한다',{cash:175,fatigue:18,morale:-12,trust:-3})],{followUp:true}),
 event('press-wave','지역 방송 이후의 주문 폭주','기회 후속','제품 소개가 나간 뒤 주문 문의가 쏟아졌다. 설비와 인력이 받쳐 주면 성장 기회가 되지만 생산량을 과장하면 역효과가 날 수 있다.',[
  c('준비된 제조 라인으로 주문을 받아낸다',{cash:280,growth:15,trust:7,fatigue:12},{requires:{capacity:2,training:25}}),
  c('지킬 수 있는 물량만 받아 순서대로 진행한다',{cash:165,growth:8,trust:5,fatigue:4}),
  c('공개 일정을 늦추고 장비부터 보강한다',{cash:-45,capacity:1,fatigue:-16,morale:5})],{followUp:true})
];
