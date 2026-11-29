import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ContainerCube} from '../components/ContainerCube';
import {Perimeter} from '../components/Perimeter';
import {net} from '../components/CompanyNet';
import {Headline} from '../components/Headline';
import {prog} from '../style';
const departments = ['Осмотр авто', 'Продажи', 'Маркетинг', 'Финансы', 'Логистика'];
// Three colleagues in inspection, five in each new department. Each event
// creates one visible container and increments the counter on the same frame.
const clusters = departments.map((name, i) => {
  const [cx, cy] = net().centers[[3, 4, 5, 0, 1][i]];
  const x = i === 4 ? 930 : cx;
  const y = (cy - 575) * 0.89 + 440;
  const people = Array.from({length: i === 0 ? 3 : 5}, (_, j) => {
    const personX = x + (j - (i === 0 ? 1 : 2)) * 57;
    const personY = y + 12 * Math.cos(j);
    const apps = Array.from({length: i === 4 ? 2 : 3}, (_, level) => ({
      start: i === 0 && j === 0 && level === 0 ? -40 : i * 112 + j * 16 + level * (114 + 7 * i),
      x: personX + (level % 2 ? 13 : -3),
      y: personY - 43 - 22 * level,
    }));
    return {x: personX, y: personY, apps};
  });
  return {name, x, y, people, start: i === 0 ? -40 : i * 112 - 30};
});
export function Company({frame}: {frame: number}) {
  const count = clusters
    .flatMap((c) => c.people.flatMap((p) => p.apps))
    .filter((a) => a.start <= frame).length;
  return (
    <>
      <Perimeter bright={0.68} />
      <svg className="stage-svg">
        {clusters.map((c) => (
          <g key={c.name} opacity={prog(frame, c.start, c.start + 38)}>
            {c.people.map((p) => (
              <g key={p.x}>
                {p.apps.map((app) => {
                  if (frame < app.start) return null;
                  const t = prog(frame, app.start, app.start + 30);
                  const yy = p.y + (app.y - p.y) * t;
                  return (
                    <g key={app.start} opacity={t}>
                      <line x1="960" y1="437" x2={app.x} y2={yy} stroke="#91b3d6" opacity=".27" />
                      <ContainerCube x={app.x - 14} y={yy - 14} size={28} />
                    </g>
                  );
                })}
                <g transform={`translate(${p.x} ${p.y})`}>
                  <circle cy="-4" r="8" fill="#cfdae7" />
                  <path d="M-14 17Q-13 3 0 4Q13 3 14 17Z" fill="#8d9faf" />
                </g>
              </g>
            ))}
            <text x={c.x} y={c.y + 60} textAnchor="middle" fill="#dbe6f3" fontSize="30">
              {c.name}
            </text>
          </g>
        ))}
      </svg>
      <div className="orb" style={{top: 397, filter: `brightness(${1 + count / 160})`}}>
        <i />
        Единый ИИ-чат
      </div>
      <div style={{position: 'absolute', right: 128, top: 45, fontSize: 25, color: '#c2d1df'}}>
        ИИ-приложений в компании:{' '}
        <b style={{fontVariantNumeric: 'tabular-nums', fontSize: 37}}>{count}</b>
      </div>
    </>
  );
}
export function Scale() {
  const f = useCurrentFrame();
  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${1 + 0.095 * (1 - prog(f, 0, 170))})`,
        }}
      >
        <Company frame={f} />
      </div>
      <Headline from={60} to={286} top={860} text="Сотрудники лучше всех знают свою работу." />
      <Headline from={300} to={526} top={860} text="Каждое приложение — для всех коллег." />
      <Headline from={540} to={766} top={860} text="ИИ компании умеет всё больше." />
    </>
  );
}
