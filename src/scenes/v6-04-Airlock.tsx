import React from 'react';
import {useCurrentFrame} from 'remotion';
import {InspectionApp} from '../components/InspectionApp';
import {Office} from '../components/Person';
import {BrandRing} from '../components/BrandRing';
import {ContainerCube} from '../components/ContainerCube';
import {Perimeter} from '../components/Perimeter';
import {PhoneChat} from '../components/PhoneChat';
import {Headline} from '../components/Headline';
import {Wordmark} from '../components/Wordmark';
import {smooth, prog} from '../style';
export function Airlock() {
  const f = useCurrentFrame(),
    phone = f >= 510 && f < 870,
    security = f >= 1050;
  return (
    <>
      {f >= 150 && !phone && (
        <>
          <Perimeter frame={f - 150} bright={smooth(1050, 1110, f)} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: 'translateY(75px) scale(.71)',
              opacity: prog(f, 150, 192) * (security ? 0.45 : 1),
            }}
          >
            <Office
              rightScreen={
                f >= 870 && f < 952 ? (
                  <div className="tiny-app" style={{opacity: 1 - smooth(905, 952, f)}}>
                    <InspectionApp frame={375} />
                  </div>
                ) : f >= 952 ? (
                  <div className="code" style={{fontSize: 19, paddingTop: 22}}>
                    Новое приложение
                    <div className="meter" style={{marginTop: 12, width: prog(f, 952, 1035) * 120}} />
                  </div>
                ) : undefined
              }
            />
          </div>
          <svg className="stage-svg">
            {f >= 390 && <path d="M1030 312 Q1130 264 1212 301" stroke="#b0c6df99" fill="none" />}
            <g opacity={prog(f, 204, 242)}>
              <ContainerCube
                x={930 + 250 * prog(f, 176, 268)}
                y={470 - 210 * prog(f, 168, 250)}
                size={104}
              />
            </g>
          </svg>
          {f >= 150 && f < 242 && (
            <div style={{
              position: 'absolute',
              left: 960 + 272 * prog(f, 176, 268),
              top: 590 - 278 * prog(f, 168, 250),
              opacity: prog(f, 150, 182) * (1 - smooth(204, 242, f)),
              transform: `translate(-50%, -50%) scale(${0.14 - 0.09 * prog(f, 176, 242)})`,
            }}>
              <InspectionApp frame={375} />
            </div>
          )}
          {f >= 390 && (
            <div className="orb" style={{top: 242, opacity: prog(f, 390, 426)}}>
              <i />
              Единый ИИ-чат
            </div>
          )}
          {security &&
            ['Контроль доступа', 'Изоляция приложений', 'Защита данных'].map((s, i) => (
              <div
                key={s}
                className="pill"
                style={{
                  position: 'absolute',
                  top: 150 + 15 * Math.sin(f / 55 + i * 2),
                  left: [300, 765, 1295][i] + 20 * Math.cos(f / 60 + i),
                  fontSize: 27,
                  opacity: prog(f, 1050 + i * 8, 1080 + i * 8),
                }}
              >
                {
                  <svg
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    style={{verticalAlign: 'middle'}}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path
                      d={
                        [
                          'M15 2a6 6 0 1 1-4 10L4 20H1v-4l8-8a6 6 0 0 1 6-6Zm2 4h1',
                          'M12 2l9 5v11l-9 5-9-5V7Zm0 10 9-5M12 12 3 7m9 5v11',
                          'M12 2 3 6v6q0 7 9 11 9-4 9-11V6Zm-5 10 4 4 6-8',
                        ][i]
                      }
                    />
                  </svg>
                }
                　{s}
              </div>
            ))}
        </>
      )}
      {f >= 870 && f < 1050 && (
        <div
          style={{
            position: 'absolute',
            left: 1320,
            top: 154,
            width: 410,
            opacity: prog(f, 870, 888) * (1 - smooth(1032, 1050, f)),
            transform: `translateY(${12 * (1 - prog(f, 870, 896))}px)`,
          }}
        >
          <div className="pill" style={{fontSize: 21}}>
            ✓　Доступ к приложению Никиты
          </div>
          <div style={{marginTop: 14, position: 'relative', height: 142}}>
            <div
              style={{
                opacity: 1 - smooth(905, 955, f),
                position: 'absolute',
                transform: 'scale(.24)',
                transformOrigin: '0 0',
              }}
            >
              <InspectionApp frame={375} />
            </div>
            <div
              className="code"
              style={{
                position: 'absolute',
                width: 340,
                border: '1px solid #61778b',
                padding: 21,
                fontFamily: 'inherit',
                fontSize: 24,
                opacity: prog(f, 945, 977),
              }}
            >
              Новое приложение
              <div className="meter" style={{width: prog(f, 953, 1032) * 200, marginTop: 17}} />
            </div>
          </div>
        </div>
      )}
      {f < 235 && (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - smooth(150, 216, f)}}>
          <BrandRing frame={f} />
          <Wordmark from={65} to={145} top={620} />
        </div>
      )}
      {phone && <PhoneChat frame={f - 510} />}
      <Headline from={-4} to={135} top={865} size={64} text="Знакомьтесь — Airlock." />
      <Headline
        from={150}
        to={376}
        top={838}
        size={62}
        text="Приложение Никиты — в изолированном контейнере."
        sub="Внутри инфраструктуры компании."
      />
      <Headline from={390} to={496} top={855} text="Доступно всем. С любого устройства." />
      <Headline from={764} to={856} top={895} size={64} text="Даша решает задачу сама." />
      <Headline from={870} to={1036} top={855} size={68} text="Олег берётся за новые задачи." />
      <Headline
        from={1050}
        to={1216}
        top={855}
        size={68}
        text="Централизованный контроль и безопасность."
      />
    </>
  );
}
