import {CanvasTexture, SRGBColorSpace} from 'three';
import {iconImage} from './icons';

export type PlateVariant = 'glass' | 'lit' | 'ember' | 'tile' | 'litText';

const cache = new Map<string, CanvasTexture>();

/** Rounded glass plate with label (+ optional sub-caption, optional wrapped lines), baked to a texture. 200px per world unit. */
export const plateTexture = (label: string[] | string, sub: string | undefined, w: number, h: number, variant: PlateVariant, labelSize?: number, icon?: string) => {
  const lines = Array.isArray(label) ? label : [label];
  const key = [lines.join('\n'), sub, w, h, variant, labelSize, icon].join('|');
  let t = cache.get(key);
  if (t) return t;
  const px = 200;
  const W = Math.round(w * px);
  const H = Math.round(h * px);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const m = 4;
  g.beginPath();
  g.roundRect(m, m, W - m * 2, H - m * 2, Math.min(H * 0.22, 40));
  const isLit = variant === 'lit';
  const fill = {litText: '', glass: 'rgba(190,215,255,0.06)', lit: 'rgba(240,246,255,0.93)', ember: 'rgba(255,106,43,0.1)', tile: 'rgba(225,238,255,0.17)'}[variant];
  const stroke = {litText: '', glass: 'rgba(255,255,255,0.45)', lit: 'rgba(255,255,255,1)', ember: 'rgba(255,120,60,1)', tile: 'rgba(255,255,255,0.95)'}[variant];
  const textOnly = variant === 'litText';
  if (!textOnly) {
    g.fillStyle = fill;
    g.fill();
    g.lineWidth = variant === 'glass' ? 3 : 4;
    g.strokeStyle = stroke;
    g.stroke();
    // top sheen
    const sh = g.createLinearGradient(0, 0, 0, H);
    sh.addColorStop(0, 'rgba(255,255,255,0.10)');
    sh.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.fillStyle = sh;
    g.fill();
  }
  const img = icon && variant !== 'litText' ? iconImage(icon) : undefined;
  const hasIcon = !!icon && variant !== 'litText' ? true : !!icon;
  const iconS = H * 0.74;
  const textX = hasIcon ? H * 0.15 + iconS + H * 0.15 : W / 2;
  const maxW = hasIcon ? W - textX - H * 0.16 : W * 0.86;
  let size = labelSize ?? (lines.length > 1 ? H * 0.26 : sub ? H * 0.34 : H * 0.4);
  const fam = '"Inter Tight", system-ui, sans-serif';
  // fit the longest line inside the plate
  g.font = `600 ${size}px ${fam}`;
  const widest = Math.max(...lines.map((l) => g.measureText(l).width));
  if (widest > maxW) size *= maxW / widest;
  g.font = `${textOnly || isLit ? 700 : 600} ${size}px ${fam}`;
  (g as any).letterSpacing = `${-size * 0.01}px`;
  // lit plates are white cards: text is knocked out so the dark backing shows through
  g.globalCompositeOperation = isLit ? 'destination-out' : 'source-over';
  g.fillStyle = variant === 'ember' ? '#FFE0CE' : textOnly ? '#0A1020' : '#FFFFFF';
  g.textAlign = hasIcon ? 'left' : 'center';
  g.textBaseline = 'middle';
  if (lines.length > 1) {
    const lh = size * 1.25;
    const y0 = H / 2 - (lh * (lines.length - 1)) / 2;
    lines.forEach((l, i) => g.fillText(l, textX, y0 + i * lh + size * 0.04));
  } else {
    g.fillText(lines[0], textX, (sub ? H * 0.40 : H / 2) + size * 0.04);
  }
  if (sub) {
    const ss = H * 0.19;
    g.font = `400 ${ss}px ${fam}`;
    (g as any).letterSpacing = '0px';
    g.fillStyle = textOnly ? 'rgba(40,52,76,0.9)' : isLit ? 'rgba(255,255,255,0.7)' : variant === 'ember' ? 'rgba(255,200,170,0.85)' : 'rgba(190,205,228,0.85)';
    g.fillText(sub, textX, H * 0.72);
  }
  if (img) {
    g.globalCompositeOperation = 'source-over';
    g.drawImage(img, H * 0.15, (H - iconS) / 2, iconS, iconS);
  }
  t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
};

/** A long line of code, tiling horizontally (used for the strips that run along an ember wireframe). */
export const codeTexture = (seed: number) => {
  const lines = [
    'func fetchPrices(sku []string) ([]Price, error) { rows := parse(html, "td.price"); tool.register("competitor.prices", fetchPrices); return normalize(rows, "RUB") }',
    'func buildDeck(data Table) Slides { s := layout("summary", data.top(5)); c := bars(data.col("revenue")); tool.register("deck.build", buildDeck); return export(s, "pptx") }',
  ];
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 64;
  const g = c.getContext('2d')!;
  g.font = '500 30px ui-monospace, "DejaVu Sans Mono", Menlo, monospace';
  g.textBaseline = 'middle';
  g.fillStyle = '#FFB48A';
  const line = lines[seed % 2] + '  ';
  const w = g.measureText(line).width;
  g.save();
  g.scale(2048 / w, 1); // the line spans the canvas exactly, so the tiling is seamless
  g.fillText(line, 0, 34);
  g.restore();
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = 1000; // RepeatWrapping
  t.repeat.set(0.5, 1);
  return t;
};
