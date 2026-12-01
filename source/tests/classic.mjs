import {initial as createGame} from '../src/engine.js';

// 이전 버전 회귀 테스트에서는 진행 중이던 v6 저장의 규칙으로 회사를 시작합니다.
export function initial(name,seed,difficulty,roll,options={}){
 return createGame(name,seed,difficulty,roll,{...options,legacyCalendar:true});
}
