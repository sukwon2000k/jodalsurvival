/** 새 사업연도 전용 가상 돌발 사건. 가중치 0이면 추첨에서 제외합니다. */
export function expansionIncidents(s,d,apply){
 const risk=value=>Math.round(value*d.badLoss);
 const bonus=value=>Math.round(value*d.goodGain);
 function incident(w,title,kind,effect,text,extra={}){
  return {w,title,bad:kind==='bad',run:()=>{apply(s,effect);return {title,kind,text,...extra};}};
 }
 const slip=s.reserve?0:risk(95);
 const recall=risk(s.quality>=2?60:190);
 const audit=bonus(s.quality>=2?170:95);
 const overtime=risk(s.morale>=70?45:105);
 const innovation=bonus(s.tech>=55?200:120);
 const restore=risk(s.protected?55:215);
 return [
  incident(10,'막차를 놓친 부품 상자',slip?'bad':'good',{cash:-slip},slip?`부품 지연에 대응하느라 긴급 배송비 ${slip}만을 지출했다.`:'이전에 확보한 예비재고를 사용해 추가 배송비를 막았다.',{art:'shipping',usesReserve:!slip,context:slip?'공급 일정이 밀린 외부 사건입니다. 예비재고가 비어 생산을 이어가려면 급송이 필요했습니다.':'이미 준비한 예비재고를 한 차례 사용했습니다.'}),
  incident(6+s.morale/10,'동료들이 만든 교대 계획','good',{cash:bonus(100),fatigue:-16,morale:7},'“두 시간씩 교대하면 오늘 물량은 맞출 수 있어요.” 직원들이 직접 근무표를 고치자 교대 공백이 줄었다.',{art:'training',context:`만족도 ${s.morale}이 자발적인 개선 기회를 늘렸습니다.`}),
  incident(s.turn>=6?10:0,'출고 직전에 발견한 불량군','bad',{cash:-recall,trust:s.quality>=2?-3:-12},`검사 중 같은 결함이 연달아 나왔다. 해당 물량을 다시 만들면서 교체 비용 ${recall}만이 들었다.`,{art:'feedback',major:s.quality<2,context:s.quality>=2?'이전 검사 기록 덕분에 교체 범위를 줄였습니다.':'품질 기록이 부족해 교체 범위가 넓어졌습니다.'}),
  incident(s.training>=22?12:3,'교육한 팀의 조립시간 단축','good',{cash:bonus(120),growth:5,fatigue:-8},'지난 교육에서 익힌 조립 순서를 작업대에 붙였다. 같은 시간에 더 많은 센서를 조립할 수 있었다.',{art:'training',context:`숙련도 ${s.training}이 공정 개선 기회에 기여했습니다.`}),
  incident(s.turn>=5?8:0,'검사 기록을 확인한 거래처','good',{cash:audit,trust:7},`확인 요청에 대응해 추가 주문 ${audit}만을 확보했다.`,{art:'feedback',context:s.quality>=2?'품질 기록을 준비해 추가 주문 수량이 늘었습니다.':'품질 기록을 더 갖췄다면 큰 물량을 받을 수 있었습니다.'}),
  incident(Math.max(0,s.fatigue-48)/3,'갑자기 비어버린 교대조','bad',{cash:-overtime,training:-7,morale:-8},`업무 공백에 대응하느라 ${overtime}만이 들었다.`,{art:'resignation',major:true,followUp:'staff-crisis',context:`교대 직전 피로도 ${s.fatigue}/100 · 만족도 ${s.morale}/100. 쌓인 피로로 작업자가 교대를 요청했고, ${s.morale>=70?'팀이 대체 교대에 협조해 비용을 줄였습니다.':'당장 비는 시간을 메우느라 추가 대응비가 들었습니다.'}`}),
  incident(s.tech>=35?11:0,'호환 요청이 새 제품으로','good',{cash:innovation,tech:6,growth:6},`기술팀의 대응이 추가 주문 ${innovation}만으로 이어졌다.`,{art:'invention',context:`기술력 ${s.tech}이 수요에 대응할 기회를 열었습니다.`}),
  incident(s.turn>=7?8:0,'공장 한 구역이 물에 잠겼다','bad',{cash:-restore,fatigue:s.protected?5:19,capacity:s.protected?0:-1},`가상의 침수 사고로 복구비 ${restore}만이 들었다.`,{art:'flood',major:true,followUp:'repair-crisis',context:s.protected?'방재를 준비해 설비는 지켰습니다.':'방재 준비가 부족해 설비까지 피해를 입었습니다.'}),
  incident(s.turn>=8&&s.trust>=50?8:0,'지역 뉴스에 소개된 센서','good',{cash:bonus(130),trust:10,growth:7},'아침 뉴스에 우리 센서가 나왔다. 아직 커피도 못 내렸는데 문의 전화부터 울리기 시작했다.',{art:'delivery',major:true,followUp:'press-wave',context:`쌓아 둔 신뢰 ${s.trust}가 소개 기회를 열었습니다.`}),
  incident(s.turn>=6?7:0,'야간에 걸려 온 오경보 전화','bad',{cash:-risk(s.tech>=45?32:105),trust:s.tech>=45?-2:-7,fatigue:7},'야간 장애를 처리하느라 현장 지원비가 들었다.',{art:'invention',context:s.tech>=45?'기술팀이 원인을 빠르게 찾아 피해를 줄였습니다.':'기술 준비가 더 되어 있었다면 원인을 빨리 찾을 수 있었습니다.'}),
  incident(s.turn>=5?9:0,'창고의 재고가 한꺼번에 나갔다','good',{cash:bonus(s.capacity>=2?205:108),growth:5},'가까운 거래처의 수요 급증으로 민간 재고를 판매했다.',{art:'delivery',context:s.capacity>=2?'여유 설비 덕분에 추가 주문까지 받았습니다.':'설비 여유가 작아 추가 주문은 보류했습니다.'}),
  incident(s.turn>=7?8:0,'부품 업체가 계약을 철회했다','bad',{cash:-risk(s.reserve?25:123),fatigue:7},s.reserve?'예비재고를 써서 긴급 조달 규모를 줄였다.':'대체 부품을 급히 사느라 손실이 발생했다.',{art:'shipping',usesReserve:!!s.reserve,context:s.reserve?'남겨 둔 예비재고를 한 차례 사용해 대체 구매를 줄였습니다.':'남겨 둔 예비재고가 없어서 대체 물량을 모두 급히 사야 했습니다.'})
 ];
}

/** 최근 하드 돌발 사건의 결과와 회사 상태로 악재 추첨을 조절합니다. */
export function pickHardIncident(state,pool,roll){
 const recent=state.history.filter(record=>!record.response).slice(-2).map(record=>record.messages?.find(message=>message.phase==='incident'));
 const backToBack=recent.length===2&&recent.every(message=>message?.kind==='bad');
 const lastWasBad=recent.at(-1)?.kind==='bad';
 const teamRisk=Math.min(.17,Math.max(0,state.fatigue-48)*.0025+Math.max(0,55-state.morale)*.0015);
 const preparedness=(state.maintained ? .035 : 0)+(state.reserve ? .025 : 0);
 const badOdds=.44+teamRisk-preparedness-(lastWasBad ? .13 : 0);
 // 선택 실패나 제재는 별도로 남습니다. 돌발 악재가 두 번 연속이면 다음 돌발은 호재 쪽에서 고릅니다.
 const wantsBad=!backToBack&&roll()<badOdds;
 const earlier=new Set(recent.filter(Boolean).map(message=>message.incidentKey||message.title));
 const matches=pool.filter(event=>event.w>0&&!!event.bad===wantsBad);
 const fresh=matches.filter(event=>!earlier.has(event.title));
 const candidates=fresh.length?fresh:matches;
 let ticket=roll()*candidates.reduce((total,event)=>total+event.w,0);
 return candidates.find(event=>(ticket-=event.w)<0)||candidates.at(-1);
}

/** 퇴사 직전의 수치로 팀 상태를 설명합니다. 관리가 양호해도 일반 이직은 일어날 수 있습니다. */
export function resignationStory(before,pressure){
 const overworked=before.fatigue>=65;
 const unhappy=before.morale<55;
 const repeatedOvertime=pressure>=3;
 const factors=[];
 if(overworked)factors.push('높은 피로도');
 else if(before.fatigue>=49)factors.push('쌓인 피로');
 if(unhappy)factors.push('낮은 만족도');
 if(repeatedOvertime)factors.push(`야근 위주 선택 ${pressure}회`);
 const text=overworked&&unhappy?'“쉬는 날에도 회사 연락이 오더라고요.” 검사 담당 직원이 사직서를 냈다.'
  :overworked?'“당분간은 제시간에 퇴근하는 곳에서 일하고 싶어요.” 직원이 퇴사를 알렸다.'
  :unhappy?'“일정 얘기는 매번 했는데 달라지는 게 없었어요.” 직원이 사직서를 냈다.'
  :repeatedOvertime?'“급한 물량 때문에 주말 일정을 너무 자주 바꿨어요.” 직원이 회사를 떠났다.'
  :'직원이 다른 회사의 제안을 받아 이직을 결정했다.';
 const team=`사건 직전 피로도 ${before.fatigue}/100 · 만족도 ${before.morale}/100.`;
 const context=team+(factors.length?` ${factors.join('·')}가 이탈 위험을 키웠습니다.`:' 개인 사정이나 외부 제안으로도 이직이 생길 수 있습니다.');
 return {text,context};
}

/** 하드에서 준비해 둔 자원이 실제 회복으로 이어지는 돌발 호재입니다. */
export function hardRecoveryIncidents(s,d,apply){
 const trust=s.trust;
 const retained=Math.round((trust>=70?155:120)*d.goodGain);
 const tuneUp=Math.round((s.capacity>=3?120:95)*d.goodGain);
 return [
  {title:'금요일에 들어온 정산 문자',w:s.turn>=5&&trust>=54?11:0,run:()=>{
   apply(s,{cash:retained,trust:4});
   return {title:'금요일에 들어온 정산 문자',kind:'good',art:'ledger',major:trust>=70,
    text:`이전 설치 고객이 밀렸던 민간 정산을 마쳐 ${retained}만이 입금됐다. 회계 담당자가 문자를 두 번 확인했다.`,
    context:`기존 신뢰도 ${trust}를 바탕으로 거래가 이어져 온 덕분입니다.`};
  }},
  {title:'멈춰 둔 기계가 돈을 벌었다',w:s.maintained||s.training>=35?10:0,run:()=>{
   apply(s,{cash:tuneUp,fatigue:-13,morale:6});
   return {title:'멈춰 둔 기계가 돈을 벌었다',kind:'good',art:'repair',
    text:`팀이 장비를 손보고 작업을 재배치했다. 외부 작업비 ${tuneUp}만을 아끼고 밀린 휴식 시간을 확보했다.`,
    context:s.maintained?'미리 남긴 정비 기록이 있어 직원들이 교체할 부품을 바로 찾았습니다.':`숙련도 ${s.training}인 팀이 자체 대응해 외부 작업을 줄였습니다.`};
  }}
 ];
}
