import React from 'react';
import {CarPhoto, InspectionApp, InspectionIcon} from './InspectionApp';
import {prog} from '../style';
const prompt = 'Что не так с автомобилем? Подготовь отчёт';
export function PhoneChat({frame}: {frame: number}) {
  const sent = frame >= 148,
    result = frame >= 202;
  return (
    <div className="chatphone">
      <div className="speaker" />
      <header>◉　Airlock</header>
      <div className="conversation">
        {!sent && <h2>Чем могу помочь?</h2>}
        {sent && (
          <div className="bubble">
            <div style={{width: 118}}>
              <CarPhoto />
            </div>
            {prompt}
          </div>
        )}
        {frame >= 170 && (
          <div
            className="status"
            style={{borderColor: `rgba(255,106,43,${0.24 + 0.18 * Math.exp(-(frame - 170) / 30)})`}}
          >
            <InspectionIcon />
            Используется приложение Никиты
          </div>
        )}
        {result && (
          <div
            style={{
              opacity: prog(frame, 202, 221),
              transform: `translateY(${22 * (1 - prog(frame, 202, 221))}px)`,
            }}
          >
            <InspectionApp mobile frame={170 + (frame - 202)} />
          </div>
        )}
      </div>
      <div className="composer">
        {frame >= 25 && !sent && (
          <div style={{width: 110, marginBottom: 8}}>
            <CarPhoto />
          </div>
        )}
        <div className="input-row">
          <svg width="23" height="26" viewBox="0 0 24 26" style={{flexShrink: 0}}>
            <path
              d="m7 16 8-10a3 3 0 0 1 5 4L10 22a5 5 0 0 1-8-6L13 3"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <span>{sent || frame < 50 ? 'Сообщение' : prompt.slice(0, Math.floor((frame - 50) / 2))}</span>
          <b>↑</b>
        </div>
      </div>
      <div className="homebar" />
    </div>
  );
}
