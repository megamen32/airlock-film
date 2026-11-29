import React from 'react';
import {InspectionApp} from './InspectionApp';

export type Name = 'Никита' | 'Даша' | 'Олег';
const roles: Record<Name, string> = {
  Никита: 'осмотр автомобилей',
  Даша: 'приёмка автомобилей',
  Олег: 'новый сотрудник',
};
export function Person({
  name,
  x = 960,
  y = 195,
  scale = 1,
  opacity = 1,
  screen,
  problem = false,
}: {
  name: Name;
  x?: number;
  y?: number;
  scale?: number;
  opacity?: number;
  screen?: React.ReactNode;
  problem?: boolean;
}) {
  const phone = name === 'Даша';
  return (
    <div
      className="person"
      style={{left: x, top: y, opacity, transform: `translateX(-50%) scale(${scale})`}}
    >
      <svg viewBox="0 0 320 285" width="330" height="294">
        <defs>
          <radialGradient id="portrait" cx=".3" cy=".16" r=".94">
            <stop stopColor="#e4ebf3" />
            <stop offset=".28" stopColor="#adbdce" />
            <stop offset=".64" stopColor="#607184" />
            <stop offset="1" stopColor="#192331" />
          </radialGradient>
        </defs>
        <g fill="url(#portrait)" stroke="#cddceb" strokeWidth="1.2">
          <path d="M30 266 Q31 211 82 191 Q129 177 137 159 L184 159 Q193 179 235 191 Q285 212 291 266 Q164 299 30 266Z" />
          <ellipse cx="160" cy="93" rx={phone ? 52 : 56} ry="65" />
        </g>
        {phone ? (
          <path
            d="M107 101Q93 17 159 19Q223 14 215 102Q202 69 187 58Q157 80 122 71L115 118Z"
            fill="#344354"
            stroke="#aec2d5"
            strokeWidth="1.3"
          />
        ) : name === 'Олег' ? (
          <g fill="#5a6d8077" stroke="#d8e4f0" strokeWidth="2">
            <rect x="116" y="81" width="35" height="19" rx="7" />
            <rect x="169" y="81" width="35" height="19" rx="7" />
            <path d="M151 87q9-5 18 0" fill="none" />
          </g>
        ) : null}
      </svg>
      <div
        className={phone ? 'device handset' : 'device notebook'}
        style={{borderColor: problem ? '#ff8855' : undefined}}
      >
        {phone ? (
          <>
            <div className="mini-camera" />
            <div className="phone-lens" />
          </>
        ) : (
          (screen ?? (
            <div className="tiny-app">
              <InspectionApp frame={375} />
            </div>
          ))
        )}
      </div>
      <div className="floor" />
      <div className="name">
        {name} · {roles[name]}
      </div>
      <div className="person-badge">{phone ? 'Без ИИ · работает с телефона' : 'Подписка на ИИ'}</div>
    </div>
  );
}
export function Office({
  oleg = 1,
  dasha = 1,
  duplicate = false,
  rightScreen,
}: {
  oleg?: number;
  dasha?: number;
  duplicate?: boolean;
  rightScreen?: React.ReactNode;
}) {
  return (
    <>
      <Person name="Даша" x={398} opacity={dasha} />
      <Person name="Никита" problem={duplicate} />
      <Person name="Олег" x={1522} opacity={oleg} problem={duplicate} screen={rightScreen} />
    </>
  );
}
