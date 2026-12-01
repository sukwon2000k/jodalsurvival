import test from 'node:test';
import assert from 'node:assert/strict';
import {events} from '../src/events.js';
import {hardEvents,hardChoices} from '../src/hardEvents.js';
import {available,choose,next,restoreGame} from '../src/engine.js';
import {initial} from './classic.mjs';
import {discoverBook} from '../src/collection.js';

test('하드 전용 사건과 기존 사건의 추가 선택이 저장 인덱스를 유지',()=>{
 assert.equal(hardEvents.length,24);
 assert.equal(Object.keys(hardChoices).length,18);
 for(const e of hardEvents)assert.equal(e.choices.length,4,e.id);
 const first=events.find(e=>e.id==='first');
 const hard=initial('하드',42,'hard');
 const normal=initial('노말',42,'normal');
 const legacy=restoreGame({...hard,version:4});
 assert.ok(available(hard,first.choices[3]));
 for(const state of [normal,legacy]){
  assert.ok(!available(state,first.choices[3]));
  assert.equal(choose(state,3),state);
 }
 const game=choose(hard,3);
 assert.equal(game.result.choiceIndex,3);
 assert.ok(discoverBook(null,game).choices.includes('first:3'));
});

test('28턴 동안 하드 사건이 시기에 맞게 등장하고 공통 사건도 남음',()=>{
 const unique=new Set();
 for(let seed=1;seed<=64;seed++){
  let game=initial('경로 확인',Math.imul(seed,2654435761)>>>0,'hard');
  const ids=[];
  let hardTurns=0,sharedTurns=0;
  while(game.stage!=='ending'){
   if(game.stage==='result'){game=next(game);continue;}
   // 이 테스트는 난이도 승률과 독립적으로 28턴 전체 사건 편성을 검사합니다.
   game={...game,cash:3000,trust:85,capacity:3,training:55,tech:65,quality:3};
   const e=events.find(e=>e.id===game.eventId);
   const i=e.choices.findIndex(c=>available(game,c)&&!c.illegal);
   assert.ok(i>=0,e.id);
   if(e.hardOnly){
    assert.ok(game.turn>=e.minTurn);
    assert.ok(!ids.includes(e.id));
    unique.add(e.id);
    hardTurns++;
   }else sharedTurns++;
   ids.push(e.id);
   game=choose(game,i);
  }
  assert.equal(game.turn,28);
  assert.ok(hardTurns>=4);
  assert.ok(sharedTurns>=6);
 }
 assert.equal(unique.size,24);
});
