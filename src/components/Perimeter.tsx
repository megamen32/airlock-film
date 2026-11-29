import React from 'react';
import {smooth} from '../style';
export function Perimeter({frame = 100, bright = 0}: {frame?: number; bright?: number}) {
  const r = smooth(0, 44, frame);
  return (
    <svg
      className="boundary"
      viewBox="0 0 1920 1080"
      style={{opacity: r, transform: `scale(${0.78 + 0.22 * r},${0.68 + 0.32 * r})`}}
    >
      <defs>
        <pattern id="hex" width="36" height="62.35" patternUnits="userSpaceOnUse">
          <path
            d="M0 10.4L18 0 36 10.4V31.2L18 41.6 0 31.2Z M0 31.2L-18 41.6V62.4L0 72.8 18 62.4V41.6 M36 31.2L54 41.6V62.4L36 72.8 18 62.4"
            fill="none"
            stroke="#9bbbdd"
            strokeWidth="1"
          />
        </pattern>
        <mask id="rim">
          <rect
            x="95"
            y="128"
            width="1730"
            height="660"
            rx="205"
            fill="none"
            stroke="white"
            strokeWidth="48"
          />
        </mask>
      </defs>
      <rect
        x="71"
        y="104"
        width="1778"
        height="708"
        rx="229"
        fill="#111b2738"
        stroke="#8da6c188"
        strokeWidth={1 + bright * 2}
      />
      <rect
        width="1920"
        height="1080"
        fill="url(#hex)"
        mask="url(#rim)"
        opacity={0.34 + 0.34 * bright}
      />
    </svg>
  );
}
