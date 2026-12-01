import test from 'node:test';
import assert from 'node:assert/strict';
import {available,choose,initial,next,resolveCompliance,restoreGame} from '../src/engine.js';
import {auditScene} from '../src/auditScene.js';
import {discoverBook} from '../src/collection.js';
import {eventIllustration,reportPages} from '../src/reports.js';

const base=(turn=7)=>({...initial('대응 흐름',20,'normal'),turn,cash:1600,trust:85,growth:69,eventId:turn===24?'last':'cashflow',seed:1972,
 violations:[{turn:4,status:'pending',checks:0,eventId:'fair'}],nextAuditTurn:turn});

function advance(s){
 for(let i=0;i<12&&s.stage==='result';i++)s=next(s);
 return s;
}

test('첫 적발 통보를 읽고 같은 경영일에 대응을 선택하며 운영비는 한 번만 발생',()=>{
 const result=choose(base(),0);
 assert.ok(result.auditOffer);
 assert.equal(result.violations[0].status,'flagged');
 assert.equal(result.sanctioned,false);
 assert.equal(result.result.messages.filter(m=>/운영비/.test(m.title)).length,1);
 const choice=advance(restoreGame(JSON.parse(JSON.stringify(result))));
 assert.equal(choice.eventId,auditScene.id);
 assert.equal(choice.turn,7);
 assert.equal(choice.cash,result.cash);
 const responded=choose(choice,0);
 assert.equal(responded.cash,choice.cash-320);
 assert.equal(responded.trust,choice.trust-28);
 assert.equal(responded.banUntil,9);
 assert.equal(responded.result.messages.some(m=>/운영비/.test(m.title)),false);
 assert.equal(reportPages(responded).length,1);
 assert.ok(discoverBook(null,responded).choices.includes('audit-response:0'));
 assert.equal(advance(responded).turn,8);
});

test('비리 보류 성공은 즉시 비용만 내며 재조사에서 적발되면 체포',()=>{
 const scene=advance(choose(base(),0));
 const before={...scene,seed:1972};
 const result=choose(before,1);
 assert.equal(result.violations[0].status,'covered');
 assert.equal(result.cash,before.cash-145);
 assert.equal(result.banUntil,0);
 assert.equal(result.nextAuditTurn,10);
 const pages=reportPages(restoreGame(JSON.parse(JSON.stringify(result))));
 assert.equal(pages[0].stamp,'제재 보류');
 assert.match(pages[0].context,/27%/);
 const investigation={...advance(result),turn:10,seed:1972,eventId:'cashflow'};
 const reopened=choose(investigation,0);
 assert.equal(reopened.ending.id,'arrest');
 assert.equal(reopened.auditOffer,undefined);
 assert.match(reportPages(reopened).find(page=>page.category==='조사·제재').title,/다시 열렸다/);
});

test('비리에 실패하면 보류가 풀리고 제재와 시도 비용 및 추가 신뢰 손실이 적용',()=>{
 const scene={...advance(choose(base(),0)),seed:1000};
 const result=choose(scene,1);
 assert.equal(result.violations[0].status,'sanctioned');
 assert.equal(result.cash,scene.cash-145-320);
 assert.equal(result.trust,scene.trust-28-9);
 assert.equal(result.nextAuditTurn,undefined);
 assert.ok(result.sanctioned);
});

test('잔고가 모자라도 협조 가능하며 마지막 날 적발은 대응을 먼저 마친 뒤 결산',()=>{
 const closing=choose(base(24),2);
 assert.ok(closing.auditOffer);
 assert.equal(closing.ending,null);
 const response=advance(closing);
 assert.equal(response.turn,24);
 assert.equal(response.eventId,auditScene.id);
 const empty={...response,cash:-1};
 assert.ok(available(empty,auditScene.choices[0]));
 assert.equal(available(empty,auditScene.choices[1]),false);
 assert.equal(choose(empty,1),empty);
 assert.equal(advance(choose(empty,0)).ending.id,'closed');
});

test('사건 그림과 호재 축약 보고서 그림에 새 도트 장면이 연결됨',()=>{
 assert.equal(eventIllustration('audit-response'),'after-hours');
 assert.equal(eventIllustration('second-field-test'),'field-success');
 let good;
 for(let i=1;i<=160&&!good;i++){
  const s={...initial('축약 확인',Math.imul(i,2654435761)>>>0,'hard'),turn:6,eventId:'cashflow',cash:4000,trust:88};
  good=reportPages(choose(s,0)).flatMap(page=>page.routine||[]).find(item=>item.kind==='good');
 }
 assert.ok(good?.art);
});

test('v0.9.1의 이미 확정된 적발에서 새 대응이 소급해 열리지 않음',()=>{
 const old={...base(),version:8};
 resolveCompliance(old);
 assert.ok(old.sanctioned);
 assert.equal(restoreGame(old).version,9);
 assert.equal(restoreGame(old).auditOffer,undefined);
});
