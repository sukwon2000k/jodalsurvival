import test from 'node:test';
import assert from 'node:assert/strict';
import {choose,next,available,ending,restoreGame,resolveCompliance,choiceVisible} from '../src/engine.js';
import {initial} from './classic.mjs';
import {events} from '../src/events.js';
import {moreEvents} from '../src/moreEvents.js';
import {PERKS,unlockedPerks,companyProfiles} from '../src/progression.js';
import {discoverBook,normalizeBook,newlyEarned} from '../src/collection.js';

const find=id=>events.find(e=>e.id===id);
const book=(endings=[],profiles=[],missions=[])=>normalizeBook({endings,profiles,missions});
const rich=(mode='normal',seed=42,replay={})=>({...initial('검증',seed,mode,null,replay),cash:1500,trust:95,growth:60,tech:75,quality:3,capacity:4,training:55,morale:80});
const pending=turn=>({turn,eventId:'fair-score',status:'pending',checks:0});

test('새 사건 55개가 노말·하드에 적용되고 구버전의 턴과 선택 인덱스는 유지',()=>{
 assert.equal(new Set(events.filter(e=>!e.businessOnly).map(e=>e.id)).size,136);
 assert.equal(moreEvents.length,55);
 assert.equal(events.filter(e=>!e.businessOnly&&!e.hardOnly&&!['venture-inquiry','venture-revisit'].includes(e.id)).length,110);
 assert.equal(events.filter(e=>!e.businessOnly&&!['venture-inquiry','venture-revisit'].includes(e.id)).length,134);
 const saved={...rich(),version:5,eventId:'first',turn:7,stage:'event'};
 const restored=restoreGame(saved);
 for(const k of ['turn','stage','eventId','seed','cash','history','version'])assert.deepEqual(restored[k],saved[k]);
 assert.ok(!choiceVisible({...rich(),turn:24},find('last').choices[3]));
});

test('15개 특전 중 4개 기본, 미해금은 적용되지 않고 카드 할인은 한 번',()=>{
 assert.equal(PERKS.length,18);
 assert.deepEqual(unlockedPerks(book()).map(p=>p.id),['bare','card','tools','shifts']);
 assert.equal(initial('미해금',1,'normal',null,{perkId:'prize'}).perkId,'bare');
 const base=initial('수상',1,'normal',null,{perkId:'prize',book:book(['innovator'])});
 assert.equal(base.cash,base.startingRoll.stats.cash+100);
 assert.equal(base.tech,base.startingRoll.stats.tech+5);
 const card={...rich('normal',42,{perkId:'card'}),cash:25};
 assert.ok(available(card,find('first').choices[0]));
 const r=choose(card,0);
 assert.equal(r.result.decisionAfter.cash,5);
 assert.equal(r.perkLog.filter(p=>p.cash===80).length,1);
 assert.equal(available({...r,cash:25},find('first').choices[0]),false);
});

test('중고 공구함은 반복 고장에만 확률로 발동하고 새로고침 후 동일하게 복원',()=>{
 let activations=0,misses=0;
 for(let n=1;n<=260;n++){
  const s={...rich('hard',Math.imul(n,2654435761)>>>0,{perkId:'tools'}),turn:8,eventId:'cashflow',perkUsed:true};
  const r=choose(s,1);
  const hit=r.perkLog.at(-1);
  if(hit){
   assert.equal(r.result.messages.find(m=>m.phase==='incident').title,'설비가 멈췄다');
   assert.equal(hit.cash,30);activations++;
   assert.deepEqual(restoreGame(JSON.parse(JSON.stringify(r))).perkLog,r.perkLog);
  }else if(r.result.messages.some(m=>m.title==='설비가 멈췄다'))misses++;
 }
 assert.ok(activations>0&&misses>0);
 const shift={...rich('hard',42,{perkId:'shifts'}),turn:8,fatigue:30,eventId:'cashflow'};
 assert.equal(choose(shift,1).perkLog.at(-1).fatigue,-5);
});

test('반복 불법 선택이 조사 이력을 덮지 않고 체포·히든 결말을 판정',()=>{
 const ledger={...rich(),turn:22,eventId:'fair-score',violations:[pending(21)]};
 const second=choose(ledger,2);
 assert.equal(second.violations.length,2);
 assert.equal(second.violations[1].turn,22);
 assert.equal(ledger.violations.length,1);
 const both={...rich(),seed:1,turn:24,violations:[pending(20),pending(22)]};
 const summary=resolveCompliance(both);
 assert.match(summary.title,/체포/);
 assert.equal(ending(both).id,'arrest');
 let escape;
 for(let i=1;i<=200;i++){
  const s={...rich('normal',Math.imul(i,2654435761)>>>0),eventId:'last',turn:24,violations:[pending(22),pending(23)]};
  assert.ok(available(s,find('last').choices[3]));
  const r=choose(s,3);
  if(r.ending.id==='escape'){escape=r;break;}
 }
 assert.equal(escape?.ending.cleared,false);
});

test('하드 결산은 복구·후반 납품 이력을 평가하고 신규 도장은 한 번; 미발견 해금을 자동 우선',()=>{
 const ready={...rich('hard'),turn:28,lateLargeDelivery:true,history:[{eventId:'repair-crisis'}]};
 const endingHard=ending(ready);
 assert.equal(endingHard.id,'hard-delivery');
 assert.notEqual(ending({...ready,difficulty:'normal',turn:24}).id,'hard-delivery');
 const old=book();
 const updated=discoverBook(old,{...ready,stage:'ending',ending:endingHard});
 assert.ok(updated.missions.includes('bare-hard'));
 assert.ok(unlockedPerks(updated).some(p=>p.id==='advisor'));
 assert.ok(newlyEarned(old,updated).some(([,label])=>label==='벼랑 끝에서 지킨 납기'));
 assert.deepEqual(newlyEarned(updated,discoverBook(updated,{...ready,stage:'ending',ending:endingHard})),[]);
 assert.ok(companyProfiles(ready).length<=3);
 assert.equal(initial('자동 해금',9,'normal',null,{endings:['steady','global'],seenEvents:['replay-scale'],autoReplay:true}).replay.id,'replay-export');
});

test('노말·하드 전체 회차에서 새 공통 사건을 실제로 추첨할 수 있음',()=>{
 const ids=new Set(moreEvents.map(e=>e.id));
 for(const mode of ['normal','hard']){
  const found=new Set();
  const limit=mode==='normal'?24:28;
  for(let seed=1;seed<=80&&found.size<ids.size;seed++){
   let s=rich(mode,Math.imul(seed,2654435761)>>>0);
   const chosen=new Set();
   while(s.stage!=='ending'){
    if(s.stage==='result'){s=next(s);continue;}
    s={...s,cash:3300,trust:90,tech:72,capacity:4,staff:1,quality:3,training:47,fatigue:55,growth:55};
    const e=find(s.eventId);
    if(ids.has(e.id)){
     assert.ok(!chosen.has(e.id));
     found.add(e.id);
     chosen.add(e.id);
    }
    const index=e.choices.findIndex(c=>!c.illegal&&!c.escape&&available(s,c));
    assert.ok(index>=0,e.id);
    s=choose(s,index);
   }
   assert.equal(s.turn,limit);
  }
  assert.equal(found.size,ids.size,[...ids].filter(id=>!found.has(id)).join(', '));
 }
});
