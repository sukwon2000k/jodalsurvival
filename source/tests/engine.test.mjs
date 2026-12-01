import test from 'node:test';
import assert from 'node:assert/strict';
import {events} from '../src/events.js';
import {turnLimit} from '../src/difficulty.js';
import {choose,next,available,ending,employeeMode,validSave} from '../src/engine.js';
import {initial} from './classic.mjs';
function finishTurn(s){const turn=s.turn;do{s=next(s);}while(s.stage==='result'&&s.turn===turn);return s;}
test('사건 데이터: 고유 ID, 선택지, 최소 콘텐츠 수',()=>{assert.equal(new Set(events.map(e=>e.id)).size,events.length);assert.ok(events.length>=24);for(const e of events){assert.ok(e.choices.length>=2);for(const c of e.choices)assert.ok(c.label&&c.detail);}});
test('같은 시드는 같은 선택에 같은 결과, 원본 상태 불변',()=>{const s=initial('검증',42),copy=structuredClone(s);assert.deepEqual(choose(s,0),choose(s,0));assert.deepEqual(s,copy);});
test('자금 부족 및 중복 클릭은 상태를 변경하지 않음',()=>{const s=initial();s.cash=10;assert.equal(choose(s,0),s);const r=choose(initial(),0);assert.equal(choose(r,0),r);});
test('계약 대금은 예정 턴에 정산되고 결과 이력이 유지됨',()=>{let s=choose(initial('납품',12),0);assert.equal(s.orders[0].due,3);s=choose(finishTurn(s),2);assert.equal(s.orders.length,1);s=choose(finishTurn(s),1);assert.equal(s.orders.length,0);assert.ok(s.result.messages.some(m=>m.title==='납품 완료'||m.title==='납품 차질'));});
test('서로 다른 시드에서 호재와 악재가 모두 발생',()=>{const kinds=new Set();for(let seed=0;seed<100;seed++)for(const m of choose(initial('랜덤',seed),2).result.messages)kinds.add(m.kind);assert.ok(kinds.has('good')&&kinds.has('bad'));});
test('직원 상태 모션 우선순위',()=>{const s=initial();assert.equal(employeeMode(s),'learn');s.training=50;assert.equal(employeeMode(s),'work');s.morale=20;assert.equal(employeeMode(s),'phone');s.fatigue=80;assert.equal(employeeMode(s),'sleep');});
test('엔딩 5종 분기',()=>{const s={...initial('검증',42),growth:60,trust:60};assert.equal(ending({...s,cash:0}).id,'closed');assert.equal(ending({...s,trust:0}).id,'trust');assert.equal(ending({...s,exportSuccess:true,growth:60}).id,'global');assert.equal(ending({...s,pilotSuccess:true,tech:80}).id,'innovator');assert.equal(ending(s).id,'steady');});
test('500판 무작위 플레이: 상태 범위·종료·선택 가능성',()=>{let completed=0;for(let seed=0;seed<500;seed++){let s=initial('자동 플레이',seed),steps=0;while(s.stage!=='ending'&&steps++<140){if(s.stage==='result'){s=next(s);continue;}const e=events.find(e=>e.id===s.eventId),opts=e.choices.map((c,i)=>available(s,c)?i:null).filter(i=>i!==null);assert.ok(opts.length,'자금이 부족해도 가능한 선택 존재');s=choose(s,opts[(seed+s.turn)%opts.length]);for(const k of ['tech','trust','growth','morale','fatigue','training'])assert.ok(s[k]>=0&&s[k]<=100);assert.ok(Number.isFinite(s.cash));}assert.equal(s.stage,'ending');if(s.turn===turnLimit(s))completed++;}assert.ok(completed>0);console.log(`500판 중 결산 턴 도달: ${completed}`);});
test('저장 데이터 형태 검증',()=>{assert.ok(validSave(initial()));assert.equal(validSave({version:1}),false);assert.equal(validSave(null),false);});
