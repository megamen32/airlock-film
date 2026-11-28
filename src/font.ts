import {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

/**
 * Inter Tight (variable 100-900), bundled locally so rendering works offline.
 * Two subsets share one family name: latin and cyrillic (all on-screen text is Russian).
 */
let promise: Promise<void> | null = null;
export const fontReady = (): Promise<void> => {
  if (!promise) {
    const mk = (file: string, range: string) =>
      new FontFace('Inter Tight', `url(${staticFile('fonts/' + file)}) format("woff2")`, {
        weight: '100 900',
        style: 'normal',
        unicodeRange: range,
      });
    const faces = [
      mk('InterTight-var.woff2', 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'),
      mk('InterTight-cyr.woff2', 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116'),
    ];
    promise = Promise.all(
      faces.map((f) =>
        f.load().then(() => {
          (document.fonts as any).add(f);
        })
      )
    )
      .then(() => document.fonts.load('600 40px "Inter Tight"', 'Готово ёЁ Aa'))
      .then(() => document.fonts.load('400 40px "Inter Tight"', 'Готово ёЁ Aa'))
      .then(() => undefined)
      .catch(() => undefined);
  }
  return promise;
};

/** True once the font is available (gate anything that bakes canvas text on it). */
export const useFontReady = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const h = delayRender('font ready');
    fontReady().then(() => {
      setReady(true);
      continueRender(h);
    });
  }, []);
  return ready;
};
