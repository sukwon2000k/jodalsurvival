import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,choose,available,next,restoreGame,ending,resolveCompliance} from '../src/engine.js';
import {events} from '../src/events.js';
import {businessEvents} from '../src/businessEvents.js';
import {actualChoice,businessDate,businessStrategy,cashScale,credentials,dayLabel,hardCheckpoint,resignationImpact} from '../src/business.js';
import {clearGoals,difficultyOf,finalGoals,operatingCost,turnLimit} from '../src/difficulty.js';
import {deliveryForecast} from '../src/operations.js';
import {companyProfiles,achievedMissions} from '../src/progression.js';
import {reportPages} from '../src/reports.js';

const byId=id=>events.find(event=>event.id===id);
const rich=(mode='normal')=>({...initial('새봄 센서',151,mode),cash:6000,tech:82,trust:87,growth:84,morale:76,training:52,capacity:4,quality:4});
function readReport(s){
 // 테스트에서도 실제 다음 페이지 동작으로 보고서를 읽고 진행합니다.
 while(s.stage==='result')s=next(s);
 return s;
}

test('노말 24회와 하드 28회는 2026년 1월부터 2027년 12월까지 진행',()=>{
 for(const [mode,length] of [['easy',18],['normal',24],['hard',28]]){
  const s=rich(mode);
  assert.equal(turnLimit(s),length);
  const dates=Array.from({length},(_,i)=>businessDate(s,i+1));
  assert.equal(dates[0].label,'2026년 1월 5일');
  assert.equal(dates.at(-1).label,'2027년 12월 5일');
  assert.equal(new Set(dates.map(date=>date.label)).size,length);
  assert.deepEqual(dates.filter(date=>date.day===20).map(date=>date.month),mode==='hard'?[2,5,8,10]:[]);
 }
 assert.equal(dayLabel(1),'DAY 01');
 assert.equal(dayLabel(28),'DAY 28');
});

test('노말·하드는 초반에 개발, 야근, 불법, 품질을 선택하고 이후 전환 가능',()=>{
 for(const mode of ['normal','hard']){
  let opening=rich(mode);
  for(let i=0;i<3;i++)opening=readReport(choose(opening,byId(opening.eventId).choices.length===4?2:0));
  assert.equal(opening.eventId,'startup-crossroads');
  const branches=byId(opening.eventId).choices.map((c,i)=>choose(opening,i));
  assert.ok(branches[0].testData&&branches[0].strategy.research);
  assert.ok(branches[1].strategy.pressure&&branches[1].fatigue>branches[0].fatigue);
  assert.equal(branches[2].nextAuditTurn,7);
  assert.ok(branches[3].strategy.quality&&branches[3].quality>opening.quality);
  const s=readReport(branches[0]);
  assert.equal(s.eventId,'workshop-trial');
  assert.ok(choose(s,3).strategy.steady);
 }
});

test('하드의 네 점검일과 2년 차 기회는 다른 사건의 순서와 분리',()=>{
 const s=rich('hard');
 const checkpoints=[];
 for(let turn=2;turn<=28;turn++){
  const id=hardCheckpoint({...s,turn});
  if(!id)continue;
  const previous=choose({...s,turn:turn-1},2);
  const nextRun=readReport(previous);
  assert.equal(nextRun.eventId,id);
  checkpoints.push(id);
 }
 assert.equal(checkpoints.length,4);
 const prep={...rich(),turn:13,testData:true};
 const followUp=readReport(choose(prep,2));
 assert.equal(followUp.eventId,'spec-retest');
 assert.ok(available(followUp,byId('spec-retest').choices[0]));
 assert.equal(new Set(businessEvents.map(e=>e.id)).size,21);
 assert.ok(businessEvents.every(e=>e.choices.length>=2&&e.choices.every(c=>typeof c.detail==='string'&&c.detail.length)));
});

test('2027년 선택 비용과 정산 대금이 함께 커지고 체결 당시 금액이 저장됨',()=>{
 const first=rich(),later={...first,turn:13};
 const order=byId('first').choices[0];
 assert.equal(cashScale(first),1);
 assert.ok(cashScale(later)>1);
 const priced=actualChoice(later,order);
 assert.ok(priced.effect.cash<order.effect.cash&&priced.order.amount>order.order.amount);
 assert.equal(available({...later,cash:-order.effect.cash},order),false);
 const result=choose(later,0);
 assert.equal(result.orders[0].amount,priced.order.amount);
 assert.equal(restoreGame(JSON.parse(JSON.stringify(result))).orders[0].amount,priced.order.amount);
 assert.ok(operatingCost(later)>operatingCost(first));
 assert.ok(actualChoice({...later,eventId:'startup-crossroads'},byId('startup-crossroads').choices[1]).effect.cash>175);
 assert.ok(reportPages(result).some(page=>((page.ledgerText||'')+page.text).includes('임대료')));
});

test('검사 공백과 납기 겹침이 개별 확률을 낮추고 매뉴얼과 후임이 손실을 줄임',()=>{
 const early=rich('hard');
 const late={...early,turn:17,capacity:2,staff:3,orders:[{due:18,amount:444,size:2},{due:18,amount:414,size:2}]};
 const baseline=resignationImpact(early);
 const loss=resignationImpact(late);
 const mitigated=resignationImpact({...late,manual:true,successor:true});
 assert.ok(loss.cash>baseline.cash&&loss.loss>baseline.loss);
 assert.ok(mitigated.cash<loss.cash&&mitigated.loss<loss.loss&&mitigated.days===0);
 const [order]=late.orders;
 const d=difficultyOf(late);
 const factors=deliveryForecast({...late,staffGapUntil:18},order,d).factors;
 assert.ok(factors.some(f=>f.label==='검사 공백'&&f.delta<0));
 assert.ok(factors.some(f=>f.label==='납기 겹침'&&f.delta<0));
 assert.ok(deliveryForecast({...late,orders:[order]},order,d).probability>deliveryForecast({...late,staffGapUntil:18},order,d).probability);
 const recovery=choose({...late,eventId:'quiet-resignation',staffGapUntil:19},0);
 assert.equal(recovery.staffGapUntil,0);
 assert.equal(recovery.recoveredTeam,true);
});

test('하드 결산은 한 가지 이상 사업 성과, 구버전 결산은 이전 기준 사용',()=>{
 const newer={...rich('hard'),turn:28};
 assert.equal(clearGoals(newer),false);
 assert.equal(ending(newer).id,'goals');
 assert.ok(finalGoals(newer).cash>=650);
 for(const score of [{large:true},{trial:true},{small:3},{recovery:true},{export:true,fulfilled:true}]){
  const s={...newer,yearAchievements:score};
  assert.equal(credentials(s).filter(c=>c.met).length,1);
  assert.equal(clearGoals(s),true);
 }
 const older={...newer,version:6,cash:380,tech:56,trust:60,growth:56};
 const restored=restoreGame(JSON.parse(JSON.stringify(older)));
 assert.equal(clearGoals(restored),true);
 assert.equal(cashScale(restored),1);
 assert.equal(finalGoals(restored).cash,350);
});

test('블랙기업 분류, 악덕사장 칭호, 불법 거래의 늦은 조사와 체포가 구분됨',()=>{
 const s={...rich(),turn:24,strategy:{pressure:5},blackCompany:true,departures:2};
 const finale=ending(s);
 assert.equal(finale.id,'black-firm');
 assert.ok(companyProfiles(s).some(p=>p.id==='black-firm'));
 assert.ok(achievedMissions({...s,ending:finale}).some(p=>p.id==='bad-boss'));
 assert.equal(businessStrategy(s),'야근 밀어붙이기');
 const investigation={...s,turn:5,seed:1,violations:[{turn:4,status:'pending'},{turn:3,status:'sanctioned'}]};
 assert.equal(resolveCompliance(investigation),null);
 investigation.turn=7;
 investigation.seed=1972;
 assert.ok(resolveCompliance(investigation));
 assert.equal(ending(investigation).id,'arrest');
});
