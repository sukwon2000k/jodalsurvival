import test from 'node:test';
import assert from 'node:assert/strict';
import {choose,next,restoreGame,ending} from '../src/engine.js';
import {initial} from './classic.mjs';
import {reportPages,reportIndex,previousReport,incidentIllustration} from '../src/reports.js';
test('선택 후 첫 보고서에는 선택 시점 수치가, 마지막 장에는 최종 결산이 표시됨',()=>{const s=initial('보고서 회사',1),r=choose(s,0),pages=reportPages(r);assert.equal(pages[0].category,'선택 결과');assert.equal(pages.at(-1).category,'턴 결산');assert.equal(pages[0].snapshot.cash,s.cash-100);assert.deepEqual(pages.at(-1).snapshot,r.result.after);assert.equal(pages[0].snapshot.orders.length,1);assert.ok(pages.length>=2);assert.equal(r.reportIndex,0);});
test('다음·이전 보고서는 돈·이력·난수·턴을 바꾸지 않음',()=>{const s=choose(initial('반복 열람',1),0),n=next(s),back=previousReport(n);assert.equal(n.stage,'result');assert.equal(n.reportIndex,1);for(const key of ['cash','tech','trust','growth','seed','turn','history','orders','ending']){assert.deepEqual(n[key],s[key]);assert.deepEqual(back[key],s[key]);}assert.equal(back.reportIndex,0);assert.equal(previousReport(back),back);});
test('마지막 보고서를 넘겨야 다음 선택 또는 엔딩으로 이동',()=>{for(const turn of [1,12]){let s=restoreGame({...initial('페이지 흐름',42),version:4});s.turn=turn;s=choose(s,2);const pages=reportPages(s);for(let i=1;i<pages.length;i++){s=next(s);assert.equal(s.stage,'result');assert.equal(s.turn,turn);assert.equal(s.reportIndex,i);}s=next(s);assert.equal(s.stage,turn===12?'ending':'event');assert.equal(s.turn,turn===12?12:2);}});
test('큰 돌발 사건은 별도 장으로, 일상 변동은 턴 결산에 기록',()=>{let badFound=false,routineFound=false;for(let seed=0;seed<150;seed++){const r=choose(initial('사건 이미지',seed,'hard'),0);for(const page of reportPages(r).filter(p=>p.category==='돌발 사건')){assert.ok(page.art&&page.text&&page.snapshot);assert.ok(Array.isArray(page.changes));if(page.kind==='bad')badFound=true;}if(reportPages(r).some(p=>p.routine?.some(m=>m.phase==='incident')))routineFound=true;if(badFound&&routineFound)break;}assert.ok(badFound&&routineFound);for(const title of ['갑작스러운 폭우','설비가 멈췄다','동료의 새로운 출발','직원의 작은 발명','뜻밖의 소개 주문','배송비가 올랐다','현장에서 온 좋은 소식'])assert.notEqual(incidentIllustration(title),'ledger');});
test('중간 보고서 저장 복원과 구버전 결과 이관은 재판정하지 않음',()=>{const r=next(choose(initial('저장 확인',1),0)),restored=restoreGame(JSON.parse(JSON.stringify(r)));assert.equal(reportIndex(restored),r.reportIndex);assert.equal(restored.seed,r.seed);const old=structuredClone(r);old.version=2;delete old.reportIndex;delete old.result.pages;delete old.result.decisionAfter;delete old.result.reportFormat;const oldSeed=old.seed,migrated=restoreGame(old);assert.equal(migrated.seed,oldSeed);assert.equal(migrated.cash,old.cash);assert.ok(reportPages(migrated).length>=2);assert.equal(reportIndex(migrated),0);});
test('목표 미달은 생존 대신 실패로 표시하고 구버전 미달 엔딩도 수정',()=>{const s={...initial('실패 판정',42,'normal'),cash:200,trust:45,growth:29,turn:12};const e=ending(s);assert.equal(e.cleared,false);assert.match(e.title,/실패/);assert.equal(e.stamp,'실패');assert.doesNotMatch(e.title,/생존/);const old={...s,stage:'ending',ending:{id:'steady',cleared:false,title:'생존했다. 다음 목표가 남았다.'},version:2};assert.match(restoreGame(old).ending.title,/실패/);});

test('일반 턴은 선택·일상 변동·운영비를 한 장으로 확인하고 바로 전진',()=>{
 const result=choose(initial('한 장 보고서',0),0);
 const pages=reportPages(result);
 assert.equal(pages.length,1);
 assert.equal(pages[0].title,result.result.choice);
 assert.match(pages[0].ledgerText,/운영|임대료/);
 assert.ok(pages[0].routine.some(item=>item.phase==='incident'));
 assert.deepEqual(pages[0].snapshot,result.result.after);
 assert.equal(next(result).turn,2);
});
test('이지 3턴 준비 선택만 5턴 구매 문의를 열고 결과에 원인을 기록',()=>{
 for(const thirdChoice of [0,1,2]){
  let s=initial('준비 비교',42,'easy');
  const settle=(state,index)=>{
   let record=choose(state,index);
   while(record.stage==='result')record=next(record);
   return record;
  };
  s=settle(s,0); // 첫 공공 주문의 기존 상태는 구매 문의를 열지 않습니다.
  s=settle(s,0);
  assert.equal(s.eventId,'venture');
  s=settle(s,thirdChoice);
  s=settle(s,0);
  assert.equal(s.turn,5);
  assert.equal(s.eventId,thirdChoice===0?'venture-inquiry':'venture-revisit');
  const result=choose(s,0);
  assert.match(reportPages(result)[0].context,/3턴/);
  if(thirdChoice===0)assert.ok(result.orders.some(order=>order.due===7&&order.amount===250));
  else assert.ok(!result.orders.some(order=>order.due===7));
 }
});
