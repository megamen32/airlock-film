import React from 'react';
import {C, FONT, smooth} from '../style';

export const PHRASE = 'Хочу каждое утро знать, что не так с продажами и что с этим делать';
export const FIELD_Y = 443; // centre of the field in 1080p stage px (matches the tree root)

/**
 * The Airlock chat input as a glass field: paperclip left, send button right.
 * Used for the typed phrase and (with `split`) for the phrase falling apart into words.
 */
export const PhraseField: React.FC<{
  text?: string;
  chars?: number; // typed characters (default: all)
  appear?: number; // 0..1
  press?: number; // 0..1 send flash
  split?: number; // 0..1 words leave
  caret?: number;
  caption?: string;
  y?: number;
  width?: number;
  size?: number;
  drift?: number;
}> = ({text = PHRASE, chars, appear = 1, press = 0, split = 0, caret = 0, caption, y = FIELD_Y, width = 1560, size = 38, drift = 0}) => {
  if (appear <= 0.002) return null;
  const n = chars ?? text.length;
  const typed = text.slice(0, n);
  const words = typed.split(' ');
  const boxOp = 1 - smooth(0, 0.35, split);
  const h = 124;
  const lift = (1 - appear) * 30;
  return (
    <div
      style={{
        position: 'absolute',
        left: (1920 - width) / 2,
        top: y - h / 2,
        width,
        height: h,
        opacity: appear,
        filter: `blur(${(1 - appear) * 14}px)`,
        transform: `translateY(${lift + drift}px) scale(${1 + press * 0.012 - split * 0.02})`,
      }}
    >
      {caption ? (
        <div
          style={{
            position: 'absolute',
            left: 6,
            top: -54,
            fontFamily: FONT,
            fontSize: 26,
            fontWeight: 500,
            letterSpacing: '0.02em',
            color: C.sub,
            opacity: boxOp,
          }}
        >
          {caption}
        </div>
      ) : null}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: h / 2,
          background: 'linear-gradient(180deg, rgba(32,38,50,0.72), rgba(14,17,24,0.82))',
          border: `2px solid rgba(255,255,255,${0.34 + press * 0.5})`,
          boxShadow: `0 0 ${60 + press * 120}px rgba(150,185,235,${0.2 + press * 0.45}), inset 0 1px 0 rgba(255,255,255,0.2), inset 0 0 40px rgba(120,160,220,0.07)`,
          opacity: boxOp,
        }}
      />
      <svg style={{position: 'absolute', left: 38, top: h / 2 - 17, opacity: boxOp}} width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#8DB4EC" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
      </svg>
      <div
        style={{
          position: 'absolute',
          right: 24,
          top: 24,
          width: 76,
          height: 76,
          borderRadius: 38,
          background: `rgba(${120 + press * 120},${150 + press * 90},${200 + press * 50},${0.75 + press * 0.25})`,
          boxShadow: `0 0 ${20 + press * 70}px rgba(180,210,255,${0.3 + press * 0.7})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${1 - press * 0.1})`,
          opacity: boxOp,
        }}
      >
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0A0D14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m22 2-7 20-4-9-9-4Z" />
          <path d="M22 2 11 13" />
        </svg>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 100,
          right: 130,
          top: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          fontFamily: FONT,
          fontSize: size,
          fontWeight: 500,
          letterSpacing: '-0.01em',
          color: C.white,
          whiteSpace: 'pre',
        }}
      >
        {words.map((w, i) => {
          const p = split > 0 ? smooth(i * 0.035, i * 0.035 + 0.55, split) : 0;
          const dir = (i % 2 ? 1 : -1) * (6 + (i % 5) * 4);
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                opacity: 1 - p,
                filter: p > 0 ? `blur(${p * 10}px)` : undefined,
                transform: p > 0 ? `translate(${dir * p}px, ${-p * (170 + (i % 4) * 60)}px) scale(${1 + p * 0.1})` : undefined,
              }}
            >
              {w}
              {i < words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
        {caret > 0 ? <span style={{display: 'inline-block', width: 3, height: size * 1.05, marginLeft: 3, background: '#BFD6FF', opacity: caret }} /> : null}
      </div>
    </div>
  );
};
