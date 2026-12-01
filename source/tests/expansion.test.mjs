import test from 'node:test';
import assert from 'node:assert/strict';
import {events} from '../src/events.js';
import {available,choose,next,restoreGame,validSave} from '../src/engine.js';
import {initial} from './classic.mjs';
import {difficultyOf,operatingCost,turnLimit} from '../src/difficulty.js';
import {chanceForecast,deliveryForecast,teamCostImpact} from '../src/operations.js';

function nextEvent(state){
 while(state.stage==='result')state=next(state);
 return state;
}

test('이전 하드의 운영비와 결산 목표는 새 노말에 적용하며 이전 저장의 12턴은 유지',()=>{
 const old=restoreGame({...initial('이전 회사',42,'hard'),version:4,turn:11});
 const normal=initial('새 노말',42,'normal');
 assert.equal(turnLimit(old),12);
 assert.equal(turnLimit(normal),24);
 assert.equal(turnLimit(initial('새 하드',42,'hard')),28);
 assert.equal(turnLimit(initial('새 이지',42,'easy')),18);
 for(const key of ['overhead','staffCost','badLoss','recovery','goal'])assert.deepEqual(difficultyOf(normal)[key],difficultyOf(old)[key]);
 assert.ok(validSave({...normal,turn:24}));
 assert.ok(!validSave({...old,turn:13}));
});

test('설비·직원·기술력 개선은 예측과 운영비에 실제 반영',()=>{
 const base={...initial('기본 회사',42,'normal'),capacity:2,fatigue:35,training:25,morale:62,tech:35};
 const better={...base,capacity:3,fatigue:22,training:45,morale:78,tech:60};
 const exhausted={...better,fatigue:80};
 const difficulty=difficultyOf(base);
 const trial=events.find(e=>e.id==='battery-lab').choices[0];
 const order={size:3};
 assert.ok(deliveryForecast(better,order,difficulty).probability>deliveryForecast(base,order,difficulty).probability);
 assert.match(deliveryForecast(base,order,difficulty).context,/설비 -12%p/);
 assert.ok(chanceForecast(better,trial,difficulty).probability>chanceForecast(base,trial,difficulty).probability);
 assert.ok(operatingCost(better)<operatingCost(base));
 assert.ok(operatingCost(exhausted)>operatingCost(better));
 assert.match(teamCostImpact(exhausted).text,/초과 대응비/);
});

test('준비한 설비와 기술이 있어야 대량 납품 선택이 열림',()=>{
 const event=events.find(e=>e.id==='open-spec');
 const base={...initial('입찰 조건',42,'normal'),eventId:event.id,turn:12,capacity:2,tech:44};
 assert.ok(!available(base,event.choices[0]));
 assert.equal(choose(base,0),base);
 assert.ok(available({...base,capacity:3,tech:45},event.choices[0]));
 assert.ok(available(base,event.choices[1]));
});

test('큰 사고는 별도 보고서를 만들고 후속 경영 판단을 한 번 편성함',()=>{
 for(let i=1;i<=1000;i++){
  const base={...initial('사고 확인',Math.imul(i,2654435761)>>>0,'normal'),turn:13,eventId:'cashflow',cash:2400,trust:70,fatigue:55};
  const result=choose(base,0);
  if(!result.pendingEvent)continue;
  const incident=result.result.messages.find(m=>m.followUp);
  assert.ok(incident?.major);
  assert.ok(result.result.pages.some(page=>page.title===incident.title));
  const restored=restoreGame(JSON.parse(JSON.stringify(result)));
  const following=nextEvent(restored);
  assert.equal(following.eventId,result.pendingEvent);
  assert.equal(following.pendingEvent,undefined);
  return;
 }
 assert.fail('검증용 시드에서 후속 사건이 나오지 않았습니다.');
});

test('노말 이상에서 다른 시드는 다른 사건을 만들고 한 판의 주요 사건은 반복하지 않음',()=>{
 const seenPaths=new Set();
 for(let i=1;i<=35;i++){
  let state=initial('다시하기',Math.imul(i,2654435761)>>>0,'normal');
  const path=[];
  while(state.stage==='event'&&state.turn<=12){
   path.push(state.eventId);
   const event=events.find(event=>event.id===state.eventId);
   const choices=event.choices.map((choice,index)=>({choice,index})).filter(({choice})=>available(state,choice));
   const selected=choices.reduce((best,current)=>(current.choice.effect.cash||0)>(best.choice.effect.cash||0)?current:best);
   state=nextEvent(choose(state,selected.index));
  }
  assert.equal(path.length,new Set(path).size);
  seenPaths.add(path.join(','));
 }
 assert.ok(seenPaths.size>25);
});
