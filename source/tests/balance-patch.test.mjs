import test from 'node:test';
import assert from 'node:assert/strict';
import {auditRisk,choose,initial,next,resolveCompliance,restoreGame} from '../src/engine.js';
import {pickHardIncident,resignationStory} from '../src/incidents.js';
import {reportPages} from '../src/reports.js';

const illegal=(turn,status='pending')=>({turn,status,checks:0,eventId:'fair'});
const company=(seed=10)=>({...initial('패치 검증',seed,'hard'),cash:5000,trust:85});
const withIncident=kind=>({messages:[{phase:'incident',title:kind==='bad'?'첫 악재':'첫 호재',kind}]});

test('거래 수락 횟수에 따라 조사 적발률 12·20·28%에서 최대 44%까지 증가',()=>{
 assert.deepEqual([0,1,2,3,4,5,6].map(auditRisk),[0,12,20,28,36,44,44]);
});

test('회사는 거래가 여러 건이어도 세 경영 판단마다 한 번만 조사하고 그 사이에는 난수를 소비하지 않음',()=>{
 const s={...company(),turn:4,auditOfferUsed:true,violations:[illegal(4),illegal(5),illegal(6)],nextAuditTurn:7};
 for(const turn of [4,5,6]){
  s.turn=turn;
  const seed=s.seed;
  assert.equal(resolveCompliance(s),null);
  assert.equal(s.seed,seed);
 }
 s.turn=7;
 // 시드 1000의 다음 값은 약 .624입니다. 이 조사는 누적 3건 기준 28%로 미적발됩니다.
 s.seed=1000;
 const miss=resolveCompliance(s);
 assert.match(miss.context,/3건.*28%/);
 assert.match(miss.title,/미적발/);
 assert.equal(s.nextAuditTurn,10);
 assert.deepEqual(s.violations.map(row=>row.checks),[1,0,0]);
 assert.equal(resolveCompliance(s),null);
 for(const turn of [8,9]){
  s.turn=turn;
  assert.equal(resolveCompliance(s),null);
 }
 s.turn=10;
 s.seed=1972;
 const hit=resolveCompliance(s);
 assert.equal(hit.kind,'bad');
 assert.equal(s.violations[0].status,'sanctioned');
 assert.equal(s.violations[1].status,'pending');
 assert.equal(s.nextAuditTurn,13);
 assert.equal(s.banUntil,12);
});

test('정상 선택과 거래 제안 거절은 장부의 조사 일정과 확률을 올리지 않음',()=>{
 const base={...company(),turn:4,eventId:'startup-crossroads',perkId:'ledger'};
 const declined=choose(base,3);
 assert.equal(declined.violations.length,0);
 assert.equal(declined.nextAuditTurn,undefined);
 const accepted=choose(base,2);
 assert.equal(accepted.violations.length,1);
 assert.equal(accepted.nextAuditTurn,7);
 const repeat=choose({...accepted,stage:'event',eventId:'fair',turn:6},2);
 assert.equal(repeat.violations.length,2);
 assert.equal(repeat.nextAuditTurn,7);
 assert.match(repeat.result.messages.find(m=>m.title==='불법 경로 진입').text,/20%/);
});

test('진행 중인 v0.9.0 저장의 보고서·자원·장부가 유지되고 새 조사는 완료한 경영일 뒤에 적용',()=>{
 const original=choose({...company(),version:7,turn:12,eventId:'cashflow',violations:[{...illegal(9),auditAt:11,checks:2}],seed:1000},0);
 const restored=restoreGame(JSON.parse(JSON.stringify(original)));
 assert.equal(restored.version,9);
 assert.equal(restored.cash,original.cash);
 assert.equal(restored.seed,original.seed);
 assert.deepEqual(restored.violations,original.violations);
 assert.deepEqual(reportPages(restored),reportPages(original));
 assert.equal(restored.nextAuditTurn,13);
 const nextPage=next(restored);
 assert.equal(nextPage.seed,restored.seed);
 assert.equal(nextPage.nextAuditTurn,13);
 assert.deepEqual(restoreGame(JSON.parse(JSON.stringify(restored))),restored);
});

test('하드에서는 악재가 두 번 연속 나오면 다음 돌발에서 호재를 고름',()=>{
 const s=company();
 const pool=[{title:'첫 악재',bad:true,w:10},{title:'두 번째 악재',bad:true,w:10},{title:'첫 호재',w:10},{title:'두 번째 호재',w:10}];
 assert.equal(pickHardIncident({...s,history:[withIncident('bad'),withIncident('bad')]},pool,()=>0).title,'첫 호재');
 assert.equal(pickHardIncident({...s,history:[withIncident('bad')]},pool,()=>0).title,'두 번째 악재');
 assert.equal(pickHardIncident({...s,history:[withIncident('good')]},pool,()=>.90).title,'두 번째 호재');
 const exhausted={...s,fatigue:100,morale:20};
 const prepared={...s,fatigue:25,morale:80,maintained:true,reserve:true};
 assert.equal(!!pickHardIncident(exhausted,pool,()=>.48).bad,true);
 assert.equal(!!pickHardIncident(prepared,pool,()=>.48).bad,false);
});

test('퇴사 보고서는 실제 사건 직전 컨디션과 피해를 보여주고 팀 상태가 좋으면 다른 이유를 설명',()=>{
 assert.match(resignationStory({fatigue:92,morale:23},4).context,/피로도 92\/100.*만족도 23\/100.*야근 위주 선택 4회/);
 assert.match(resignationStory({fatigue:28,morale:76},0).text,/다른 회사의 제안/);
 let resignation;
 for(let i=1;i<=300&&!resignation;i++){
  const playable={...company(Math.imul(i,2654435761)>>>0),turn:16,eventId:'cashflow',fatigue:92,morale:23,training:45,strategy:{pressure:4}};
  const result=choose(playable,0);
  resignation=reportPages(result).find(page=>page.title==='대표님 빼고 다 알던 퇴사');
 }
 assert.ok(resignation);
 assert.match(resignation.context,/피로도 100\/100.*만족도 23\/100.*야근 위주 선택 5회/);
 assert.match(resignation.text,/검사 공백.*납품 성공률에 감점/);
 assert.equal(resignation.art,'resignation');
 assert.ok(resignation.changes.some(c=>c.key==='training'&&c.amount<0));
});
