import {choice,event} from './eventFactory.js';

export const AUDIT_RESPONSE='audit-response';
export const COVERUP_CHANCE=62;

/** 조사 장면은 기존 경영일 안에서 한 번 더 선택합니다. 모든 수치와 사건은 창작입니다. */
export const auditScene=event(AUDIT_RESPONSE,'조사 통보가 온 날 밤','조사 대응',
 '아침에 조사 통보가 도착했다. 퇴근 시간이 지났는데도 다들 대표실 밖에 모여 있다. 그때 오래전에 거래하던 사람이 전화를 걸어왔다. “이번 일, 조용히 넘어가게 해드릴 수도 있는데요.”',
 [
  choice('조사에 협조하고 후속 조치를 받는다',{}, {audit:'cooperate',note:'경영 손실과 공공 기회 제한을 받아들입니다.'}),
  choice('비리 제안을 받아들인다 · 불법',{cash:-145},{audit:'cover',illegal:true,note:'성공하면 제재 보류. 실패하면 제재와 추가 신뢰 손실. 이후 재조사 위험이 남습니다.'})
 ],{followUp:true,businessOnly:true,speaker:'영업 담당 · 유나',art:'after-hours'});

/** 보류된 제재도 체결가처럼 통보 당시 금액을 고정합니다. */
export function auditFine(scale,secondYear){
 return {cash:-Math.round(320*scale),trust:secondYear?-34:-28,growth:-12};
}

export const coverupRisk=base=>Math.min(60,base+15);
