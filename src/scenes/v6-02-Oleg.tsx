import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Office} from '../components/Person';
import {Headline} from '../components/Headline';
import {prog} from '../style';
export function Oleg() {
  const f = useCurrentFrame(),
    p = prog(f, 120, 300, (t) => t);
  const code = [
    'осмотр = новоеПриложение()',
    'фото = загрузить(файл)',
    'кузов = анализ(фото)',
    'форма = осмотр(кузов)',
    'сохранить(форма)',
  ].join('\n');
  return (
    <>
      <Office
        oleg={prog(f, 0, 40)}
        rightScreen={
          f < 300 ? (
            <div className="code">
              <div className="meter" style={{width: p * 100 + '%'}} />
              <pre>{code.slice(0, Math.floor(p * code.length))}</pre>
            </div>
          ) : undefined
        }
      />
      <Headline
        from={30}
        to={145}
        top={778}
        size={74}
        text="А это Олег."
        sub="Компания купила ему подписку."
      />
      <Headline from={160} to={346} text="Он автоматизирует то же самое." />
    </>
  );
}
