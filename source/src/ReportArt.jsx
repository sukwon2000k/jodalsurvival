import React from 'react';
import atlas from './assets/events.webp';
import officeAtlas from './assets/events-office-v092.webp';
const OFFICE_CELLS={
 'audit-room':[0,0],'after-hours':[1,0],'good-news':[2,0],
 'damaged-order':[0,1],'sensor-lab':[1,1],'break-room':[2,1],
 'line-trouble':[0,2],'field-success':[1,2],'packing-order':[2,2]
};
const CELLS={training:[0,0],flood:[1,0],resignation:[2,0],repair:[0,1],invention:[1,1],delivery:[2,1],shipping:[0,2],feedback:[1,2],ledger:[2,2]};
const ALTS={
 'audit-room':'대표와 조사 담당자가 사무실에서 서류를 확인하는 모습',
 'after-hours':'퇴근 후 대표실에서 닫힌 서류철을 두고 걱정하는 두 사람',
 'good-news':'입금 소식을 보고 환호하는 직원들',
 'damaged-order':'빗속에서 파손된 택배 상자를 발견한 직원들',
 'sensor-lab':'작업대에서 센서 회로를 시험하는 개발팀',
 'break-room':'사내 휴게실에서 따뜻한 차를 마시는 직원들',
 'line-trouble':'가동을 멈춘 생산 장비를 점검하는 직원들',
 'field-success':'야외에서 센서 시험을 마치고 기뻐하는 직원들',
 'packing-order':'검사를 마친 센서를 안전하게 포장하는 직원들',
 training:'직원들이 센서 제품 교육을 받는 모습',flood:'폭우로 침수된 생산설비와 복구 중인 직원',resignation:'직원이 대표에게 사직서를 전달하는 모습',repair:'멈춘 생산설비를 점검하는 직원',invention:'새로운 센서 기술을 개발해 기뻐하는 직원',delivery:'공공시설에 제품을 납품하는 모습',shipping:'배송비와 운송장을 확인하는 직원',feedback:'공공시설에서 제품을 확인하는 담당자',ledger:'장부와 계산기, 운영비를 정리하는 책상'};
/** 시트에서 선택한 칸만 표시하고, 표시 영역 안에 삽화 전체를 맞춥니다. */
export default function ReportArt({scene='ledger',compact=false}){
  const [x,y]=OFFICE_CELLS[scene]||CELLS[scene]||CELLS.ledger;
  const image=OFFICE_CELLS[scene]?officeAtlas:atlas;
  const width=1672/3,height=941/3;
  return <div className={`report-art ${compact?'compact':''}`} role="img" aria-label={ALTS[scene]||ALTS.ledger}>
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <svg width={width} height={height} overflow="hidden">
        <image href={image} x={-x*width} y={-y*height} width="1672" height="941"/>
      </svg>
    </svg>
  </div>;
}
