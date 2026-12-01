import assert from 'node:assert/strict';
import {test} from 'node:test';
import {choose,next,restoreGame,available} from '../src/engine.js';
import {initial} from './classic.mjs';
import {events} from '../src/events.js';
import {discoverBook,ENDINGS} from '../src/collection.js';
import {replayRoutes,routeForEnding,unlockedReplayRoutes} from '../src/replay.js';

function playableEvents(game) {
 const ids=[];
 while(game.stage!=='ending'){
  if(game.stage==='result'){game=next(game);continue;}
  ids.push(game.eventId);
  const e=events.find(item=>item.id===game.eventId);
  // 각 사건에서 현금을 아끼는 선택으로 다음 사건까지 플레이합니다.
  const i=e.choices.findLastIndex(choice=>choice.effect.cash>=0&&!choice.illegal&&available(game,choice));
  const updated=choose(game,i===-1?e.choices.findIndex(choice=>!choice.illegal&&available(game,choice)):i);
  assert.notEqual(updated,game);
  game=updated;
 }
 return ids;
}

test('성공·실패 엔딩과 기존 컬렉션에서 해금하되 결산 전 보고서는 제외',()=>{
 for(const {id} of ENDINGS)assert.ok(routeForEnding(id),id);
 const game=initial();
 const result={...game,stage:'result',ending:{id:'innovator'}};
 assert.equal(unlockedReplayRoutes(discoverBook(null,result).endings).length,0);
 const book=discoverBook(null,{...result,stage:'ending'},['steady','closed','goals']);
 assert.deepEqual(unlockedReplayRoutes(book.endings).map(r=>r.id),['replay-restart','replay-scale','replay-field']);
});

test('잠긴 사건은 선택하거나 기본 사건에서 만날 수 없음',()=>{
 for(const route of replayRoutes){
  const game=initial('신규',123,'normal',null,{endings:[],routeId:route.id});
  assert.equal(game.replay,undefined);
  assert.ok(!playableEvents(game).some(id=>id.startsWith('replay-')));
 }
 assert.equal(initial('기본',123,'easy',null,{endings:['steady'],routeId:'none'}).replay,undefined);
});

test('해금 사건을 실제 플레이에서 한 번 만나고 해당 선택을 컬렉션에 기록',()=>{
 for(const mode of ['easy','normal','hard']){
  for(const route of replayRoutes){
   const game=initial('해금',123,mode,null,{endings:route.endings,routeId:route.id});
   const restored=restoreGame(JSON.parse(JSON.stringify({...game,cash:3200,trust:85})));
   assert.deepEqual(restored.replay,game.replay);
   const ids=playableEvents(restored);
   assert.equal(ids[game.replay.turn-1],route.id);
   assert.equal(ids.filter(id=>id.startsWith('replay-')).length,1);
   if(mode==='easy')assert.deepEqual(ids.slice(2,7),['venture','quality','venture-revisit','research','pilot']);
   const selected=choose({...game,turn:game.replay.turn,eventId:route.id},1);
   assert.ok(discoverBook(null,selected).choices.includes(route.id+':1'));
  }
 }
});

test('무작위 다음 회사는 해금한 사건과 등장 턴을 시드에 따라 바꿈',()=>{
 const configs=Array.from({length:40},(_,i)=>initial('무작위',i,'normal',null,{endings:['steady','closed','global'],routeId:'random'}).replay);
 assert.deepEqual(new Set(configs.map(item=>item.id)),new Set(['replay-scale','replay-restart','replay-export']));
 assert.ok(new Set(configs.filter(item=>item.id==='replay-scale').map(item=>item.turn)).size>1);
});

test('다른 해금 사건이 있으면 무작위에서 직전 사건을 반복하지 않음',()=>{
 const options={endings:['steady','closed'],routeId:'random',previousRouteId:'replay-scale'};
 assert.equal(initial('다음 회사',42,'normal',null,options).replay.id,'replay-restart');
 assert.equal(initial('직접 선택',42,'normal',null,{...options,routeId:'replay-scale'}).replay.id,'replay-scale');
});
