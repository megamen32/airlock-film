import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {Person} from '../components/Person';
import {InspectionApp, CarPhoto} from '../components/InspectionApp';
import {Headline} from '../components/Headline';
import {prog, smooth} from '../style';

export function Nikita() {
  const f = useCurrentFrame(),
    zoom = prog(f, 300, 329) * (1 - prog(f, 750, 780)),
    days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт'];
  const returning = f >= 1050,
    flight = prog(f, returning ? 1050 : 960, returning ? 1120 : 1028, (t) => t);
  return (
    <>
      <div style={{opacity: 1 - zoom}}>
        <Person name="Никита" opacity={prog(f, -3, 42)} />
        <Person name="Даша" x={398} opacity={prog(f, 840, 876)} />
        {f >= 90 && f < 300 && (
          <>
            <div className="week">
              {days.map((d, i) => (
                <span
                  key={d}
                  style={{
                    background: f >= 100 + i * 36 ? '#263442' : '#10151c',
                    opacity: prog(f, 90, 106),
                  }}
                >
                  {d}
                </span>
              ))}
            </div>
            {['gforms', 'gsheets', 'gdocs'].map((id, i) => {
              const k = prog(f, 120 + i * 60, 146 + i * 60);
              return (
                <Img
                  key={id}
                  src={staticFile('icons/' + id + '.png')}
                  style={{
                    position: 'absolute',
                    width: 65,
                    filter: 'grayscale(1) brightness(1.3)',
                    left: 1050 + k * (100 + i * 89),
                    top: 440 - k * (150 + i * 29),
                    opacity: k,
                    transform: `rotate(${i * 5 - 6}deg)`,
                  }}
                />
              );
            })}
          </>
        )}
        {f >= 750 && f < 860 && (
          <div
            className="pill"
            style={{
              position: 'absolute',
              left: 1250,
              top: 395,
              fontSize: 29,
              opacity: prog(f, 750, 775) * (1 - smooth(830, 860, f)),
            }}
          >
            4 ИИ-приложения
            <div className="meter" style={{width: prog(f, 756, 822) * 180, marginTop: 10}} />
          </div>
        )}
        {f >= 960 && flight < 1 && (
          <>
            <svg className="stage-svg">
              <path d="M440 430 Q665 95 918 430" stroke="#a3bfd255" strokeDasharray="5 8" fill="none" />
            </svg>
            <div
              style={{
                position: 'absolute',
                left: 440 + (returning ? 1 - flight : flight) * 478 - 66,
                top: 425 - 670 * flight * (1 - flight),
                width: 132,
                opacity: Math.min(1, flight * 15, (1 - flight) * 15),
              }}
            >
              {returning ? <div className="pill">✓ Отчёт</div> : <CarPhoto />}
            </div>
          </>
        )}
      </div>
      {f >= 300 && f < 780 && (
        <div
          style={{
            position: 'absolute',
            left: 960,
            top: 460,
            opacity: zoom,
            transform: `translate(-50%,-50%) scale(${0.185 + 1.01 * zoom})`,
          }}
        >
          <InspectionApp frame={f - 330} />
        </div>
      )}
      <Headline from={30} to={93} text="Это Никита." />
      <Headline from={120} to={287} text="Каждую неделю — немного автоматизации." />
      <Headline from={700} to={751} top={870} size={68} text="Фото → готовый отчёт." />
      <Headline from={870} to={984} text="А это Даша." />
      <Headline from={1000} to={1126} text="Даша просит Никиту." />
    </>
  );
}
