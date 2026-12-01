/** 컬렉션에 남는 시작 특전과 미션. 판마다 적용하는 특전은 하나입니다. */
export const PERKS=[
 ['bare','맨손','주먹','기본','시작 보너스 없이 출근. 하드 클리어 시 전용 기록과 칭호.',()=>true],
 ['card','엄마 카드','카드','기본','1~5턴 사이 처음 지불할 선택 비용을 최대 80만 대신 결제.',()=>true],
 ['tools','중고 공구함','공구','기본','설비 고장 때마다 30% 확률로 수리비 최대 30만 절약.',()=>true],
 ['shifts','교대 근무표','달력','기본','4턴마다 피로 최대 5 감소.',()=>true],
 ['investor','투자자 연락처','명함','안정 성장 엔딩','첫 납품 성공 뒤 6턴 이상 남아 있으면 투자 제안. 수락하면 200만, 6턴 뒤 성장 증가가 12 미만이면 80만 지출.',b=>b.endings.includes('steady')],
 ['prize','창업공모전 대상','트로피','혁신 성장 엔딩','시작 자금 +100만·기술 +5. 첫 유료 기술 도전비 최대 40만 절약.',b=>b.endings.includes('innovator')],
 ['advisor','대기업 출신 고문이사','사원증','하드 전용 납품 엔딩','물량 3 이상 납품마다 성공률 +10%p. 4턴마다 고문료 40만.',b=>b.endings.includes('hard-delivery')],
 ['ledger','불법 장부','장부','불법 경로 엔딩 발견','수상한 거래 제안이 추첨에서 더 자주 나옵니다. 수락할 때만 불법 거래가 누적돼요.',b=>['sanction','shadow','arrest','escape'].some(id=>b.endings.includes(id))],
 ['manual','선배의 작업 매뉴얼','수첩','숙련된 팀 분류 획득','매뉴얼을 갖고 시작. 교육 선택의 숙련도 +3.',b=>b.profiles.includes('skilled')],
 ['lab','검사실 출입증','출입증','품질 중심 기업 분류 획득','품질 2 이상일 때 불량 교체비 25% 추가 절감.',b=>b.profiles.includes('quality')],
 ['supplier','단골 공급처','부품','공급 차질 두 번 대응','부품 수급 돌발 상황마다 실제 긴급 조달비 최대 40만 절감.',b=>b.missions.includes('supply-two')],
 ['logistics','공동 물류 계약서','배송','한 판에 납품 세 건 성공','납품 성공마다 25만 환급. 납품 차질마다 15만 추가 부담.',b=>b.missions.includes('deliver-three')],
 ['labor','노무 상담권','전화','안정된 일터 분류 획득','결산 시 만족 70 이상이면 기본 피로 증가량 최대 2 감소.',b=>b.profiles.includes('stable-team')],
 ['expo','해외 전시회 배지','지구본','해외 진출 엔딩','해외 기술·영업 도전 +10%p. 첫 해외 문의의 성장 조건 28 → 23.',b=>b.endings.includes('global')],
 ['lab-pass','공용 시험실 이용권','출입증','기술 중심 기업','시작 기술 +5와 실험 기록. 2년 차 실증 재도전의 준비 자료로 사용.',b=>b.profiles.includes('tech-led')],
 ['weekend-order','주말 출고 계약서','배송','악덕사장 칭호 획득','시작 자금 +95만, 피로 +10. 추가 야근을 계속하면 이탈 위험이 커집니다.',b=>b.missions.includes('bad-boss')],
 ['address-book','오래된 거래처 수첩','명함','한 판에 납품 세 건 성공','소량 재계약 사건의 기존 납품 실적 조건을 충족한 상태로 시작.',b=>b.missions.includes('deliver-three')],
 ['reserve-account','비상 운영 통장','통장','하드 첫 클리어','한 판 한 번 운영비 결산 뒤 자금이 0 이하일 때 80만 투입.',b=>b.missions.includes('hard-clear')]
].map(([id,title,icon,condition,text,unlocks])=>({id,title,icon,condition,text,unlocks}));
export const PROFILE_TYPES=[
 {id:'illicit',title:'불법 거래 적발',description:'불법 거래 조사에서 한 건 이상 적발'},
 {id:'pending',title:'조사 위험이 남은 회사',description:'확정되지 않은 불법 거래 조사 기록을 보유'},
 {id:'overworked',title:'과로 기업',description:'최종 피로 70 이상'},
 {id:'stable-team',title:'안정된 일터',description:'최종 만족 75 이상, 피로 45 이하'},
 {id:'skilled',title:'숙련된 팀',description:'최종 직원 숙련 45 이상'},
 {id:'quality',title:'품질 중심 기업',description:'최종 품질관리 3 이상'},
 {id:'tech-led',title:'기술 중심 기업',description:'최종 기술력 65 이상'},
 {id:'cash-strapped',title:'현금이 빠듯한 회사',description:'최종 자금 150만 미만'},
 {id:'black-firm',title:'블랙기업',description:'야근 위주 선택을 네 번 이상 했고 2년 차 퇴사 또는 낮은 만족을 겪음'},
 {id:'balanced',title:'기반을 쌓는 회사',description:'결산에서 별도 운영 특성이 두드러지지 않음'}
];
export const MISSIONS=[
 {id:'hard-clear',title:'위기를 넘긴 대표',condition:'하드 첫 클리어'},
 {id:'bare-hard',title:'맨손으로 살아남기',condition:'하드를 맨손으로 클리어'},
 {id:'hard-delivery',title:'마감의 달인',condition:'하드 전용 납품 엔딩 달성'},
 {id:'hidden',title:'비밀 장부',condition:'히든 엔딩 발견',hidden:true},
 {id:'supply-two',title:'공급망 해결사',condition:'한 판에 수급 돌발 상황 두 번 경험'},
 {id:'deliver-three',title:'약속을 지키는 대표',condition:'한 판에 납품 세 건 성공'},
 {id:'bad-boss',title:'악덕사장',condition:'블랙기업 분류 획득'}
];
export const perkById=id=>PERKS.find(item=>item.id===id);
export const unlockedPerks=book=>PERKS.filter(item=>item.unlocks({endings:[],profiles:[],missions:[],...book}));
export const supplyIncidents=['막차를 놓친 부품 상자','부품 업체가 계약을 철회했다'];
export const overseas=id=>['export','replay-export','export-spares','market-label','export-depot'].includes(id);
export const caughtCount=s=>s.violations?.filter(item=>item.status==='sanctioned').length||(s.sanctioned?1:0);
export const pendingCount=s=>s.violations?.length?s.violations.filter(item=>item.status==='pending').length:Number(s.collusion?.status==='pending');

/** 첫 선택 비용과 화면 예측이 같은 할인 규칙을 사용합니다. */
export function perkDiscount(s,choice){
 const cost=Math.max(0,-(choice.effect.cash||0));
 if(s.perkUsed||!cost)return 0;
 if(s.perkId==='card'&&s.turn<=5)return Math.min(cost,80);
 if(s.perkId==='prize'&&choice.chance?.stat==='tech')return Math.min(cost,40);
 return 0;
}

/** 기존 교육 증가분을 적용한 뒤 남는 범위에서만 매뉴얼 보너스를 더합니다. */
export function perkTrainingBonus(state,event,choice){
 const training=choice.effect.training||0;
 return state.perkId==='manual'&&training>0&&(/교육|숙련/.test(event.tag)||/교육|실습/.test(choice.label))
  ?Math.min(3,Math.max(0,100-state.training-training)):0;
}

export function companyProfiles(s){
 const flags=[!!caughtCount(s),!!pendingCount(s)||s.violations?.some(item=>item.status==='covered'),s.fatigue>=70,s.morale>=75&&s.fatigue<=45,s.training>=45,s.quality>=3,s.tech>=65,s.cash<150];
 const profiles=[...(s.blackCompany?[PROFILE_TYPES.find(p=>p.id==='black-firm')]:[]),...PROFILE_TYPES.filter((_,index)=>flags[index])].slice(0,3);
 return profiles.length?profiles:[PROFILE_TYPES.at(-1)];
}

export function achievedMissions(s){
 const hardClear=s.difficulty==='hard'&&s.ending?.cleared&&s.turn>=28;
 const deliveryCount=(s.history||[]).flatMap(h=>h.messages||[]).filter(m=>m.phase==='delivery'&&m.kind==='good').length;
 const flags=[hardClear,hardClear&&s.perkId==='bare',s.ending?.id==='hard-delivery',s.ending?.id==='escape',(s.supplyCount||0)>=2,deliveryCount>=3,!!s.blackCompany];
 return MISSIONS.filter((_,index)=>flags[index]);
}

/** 실제 변화만 특전 로그에 적어 보고서와 결산에서 같은 수치를 보여줍니다. */
export function logPerk(s,messages,detail,{cash=0,fatigue=0,training=0,tech=0,chance=0}={}){
 const perk=perkById(s.perkId);
 if(!perk)return;
 s.perkLog??=[];
 s.perkLog.push({turn:s.turn,detail,cash,fatigue,training,tech,chance});
 messages.push({title:'시작 특전 · '+perk.title,text:detail,kind:'neutral',phase:'perk'});
}
