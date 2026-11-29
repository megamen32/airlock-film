import React from 'react';
import {staticFile} from 'remotion';
import {C, FONT, ease, lerp, smooth, prog, easeInOut} from '../style';
import {mulberry32} from '../rng';

/** The company network: ~150 people in 6 departments. One of them builds an app; the benefit spreads along the lines. */
export const NET_CX = 960;
export const NET_CY = 575;
export const SPREAD_T0 = 206; // scene-local frame (D″) when the source ignites
export const SPREAD_LEN = 120;
export const DEPTS = ['Продажи', 'Закупки', 'Финансы', 'Склад', 'Маркетинг', 'HR'];
const PER = 25;
const R_ELL: [number, number] = [540, 217];
const BLOB = 112;
const ANG = [0, 60, 120, 180, 240, 300];

type Node = {x: number; y: number; d: number; cl: number; t: number; parent: number; icon: boolean; delay: number};
type Net = {nodes: Node[]; edges: [number, number][]; src: number; centers: [number, number][]};
let _net: Net | null = null;

export const net = (): Net => {
  if (_net) return _net;
  const rnd = mulberry32(2911);
  const nodes: Node[] = [];
  const centers: [number, number][] = [];
  ANG.forEach((a, c) => {
    const rad = (a * Math.PI) / 180;
    const cx = NET_CX + Math.cos(rad) * R_ELL[0];
    const cy = NET_CY + Math.sin(rad) * R_ELL[1];
    centers.push([cx, cy]);
    for (let j = 0; j < PER; j++) {
      const ang = j * 2.39996 + rnd() * 0.5;
      const r = BLOB * Math.sqrt((j + 0.5) / PER) * (0.88 + 0.24 * rnd());
      nodes.push({x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r * 0.92, d: 0, cl: c, t: 0, parent: -1, icon: rnd() < 0.42, delay: 0});
    }
  });
  const dist = (a: number, b: number) => Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y);
  const eset = new Set<string>();
  const edges: [number, number][] = [];
  const add = (a: number, b: number) => {
    const k = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (a === b || eset.has(k)) return;
    eset.add(k);
    edges.push([a, b]);
  };
  for (let c = 0; c < 6; c++) {
    const ids = Array.from({length: PER}, (_, j) => c * PER + j);
    // Prim MST + nearest neighbour for texture
    const inT = new Set<number>([ids[0]]);
    while (inT.size < PER) {
      let best: [number, number, number] = [-1, -1, 1e9];
      inT.forEach((u) => ids.forEach((v) => {
        if (!inT.has(v)) {
          const d = dist(u, v);
          if (d < best[2]) best = [u, v, d];
        }
      }));
      add(best[0], best[1]);
      inT.add(best[1]);
    }
    ids.forEach((u) => {
      const o = ids.filter((v) => v !== u).sort((p, q) => dist(u, p) - dist(u, q));
      add(u, o[0]);
      if (rnd() < 0.5) add(u, o[1]);
    });
  }
  // links between neighbouring departments (two each)
  for (let c = 0; c < 6; c++) {
    const n = (c + 1) % 6;
    const A = Array.from({length: PER}, (_, j) => c * PER + j);
    const B = Array.from({length: PER}, (_, j) => n * PER + j);
    const pairs: [number, number, number][] = [];
    A.forEach((a) => B.forEach((b) => pairs.push([a, b, dist(a, b)])));
    pairs.sort((p, q) => p[2] - q[2]);
    add(pairs[0][0], pairs[0][1]);
    const p2 = pairs.find((p) => p[0] !== pairs[0][0] && p[1] !== pairs[0][1])!;
    add(p2[0], p2[1]);
  }
  // source: the node nearest to the Sales centre
  let src = 0;
  for (let i = 0; i < PER; i++) if (dist2(nodes[i], centers[0]) < dist2(nodes[src], centers[0])) src = i;
  // Dijkstra
  const adj: [number, number][][] = nodes.map(() => []);
  edges.forEach(([a, b]) => {
    const w = dist(a, b);
    adj[a].push([b, w]);
    adj[b].push([a, w]);
  });
  const D = nodes.map(() => 1e9);
  const done = nodes.map(() => false);
  D[src] = 0;
  for (let k = 0; k < nodes.length; k++) {
    let u = -1;
    for (let i = 0; i < nodes.length; i++) if (!done[i] && (u < 0 || D[i] < D[u])) u = i;
    done[u] = true;
    adj[u].forEach(([v, w]) => {
      if (D[u] + w < D[v]) {
        D[v] = D[u] + w;
        nodes[v].parent = u;
      }
    });
  }
  const dmax = Math.max(...D);
  nodes.forEach((n, i) => {
    n.d = D[i];
    n.t = SPREAD_T0 + SPREAD_LEN * Math.pow(D[i] / dmax, 0.85);
    n.delay = Math.hypot(n.x - nodes[src].x, n.y - nodes[src].y) / 1200;
  });
  nodes[src].t = SPREAD_T0;
  _net = {nodes, edges, src, centers};
  return _net;
};
const dist2 = (a: Node, b: [number, number]) => Math.hypot(a.x - b[0], a.y - b[1]);
export const srcPos = (): [number, number] => {
  const n = net();
  return [n.nodes[n.src].x, n.nodes[n.src].y];
};

export const CompanyNet: React.FC<{
  f: number;
  /** 0..1: everything pulls into one point */
  collapse?: number;
  target?: [number, number];
  /** hide the source icon (it is still flying in) */
  hideSrcIcon?: boolean;
  fade?: number;
}> = ({f, collapse = 0, target = [960, 515], hideSrcIcon, fade = 1}) => {
  const {nodes, edges, src} = net();
  const ce = easeInOut(Math.min(1, Math.max(0, collapse)));
  const rot = 1.1 * ce;
  const cs = Math.cos(rot);
  const sn = Math.sin(rot);
  const P = (x: number, y: number): [number, number] => {
    const dx = x - target[0];
    const dy = y - target[1];
    const k = 1 - ce;
    return [target[0] + (dx * cs - dy * sn) * k, target[1] + (dx * sn + dy * cs) * k * (1 - 0 * ce)];
  };
  const appearA = 150;
  const nodeOp = (i: number) => smooth(appearA + nodes[i].delay * 46, appearA + nodes[i].delay * 46 + 22, f);
  const lit = (i: number) => smooth(nodes[i].t - 1, nodes[i].t + 9, f);
  const ringDraw = prog(f, 190, 240, easeInOut);
  const ringOp = 1 - ce;
  const R = (0.5 * Math.PI * 2);
  void R;
  const col = (x: number) => x;
  void col;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fade}}>
      <defs>
        <radialGradient id="ng">
          <stop offset="0" stopColor="#EAF2FF" stopOpacity="0.9" />
          <stop offset="0.35" stopColor="#9DBBE8" stopOpacity="0.32" />
          <stop offset="1" stopColor="#6F8FB8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ne">
          <stop offset="0" stopColor="#FFF1E6" stopOpacity="1" />
          <stop offset="0.3" stopColor="#FF8A4D" stopOpacity="0.7" />
          <stop offset="1" stopColor="#FF6A2B" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* perimeter */}
      <ellipse cx={target[0] + (NET_CX - target[0]) * (1 - ce)} cy={target[1] + (NET_CY - target[1]) * (1 - ce)} rx={800 * (1 - ce)} ry={360 * (1 - ce)} fill="none" stroke="#9DBBE8" strokeWidth={2} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ringDraw} opacity={0.65 * ringOp}/>
      {/* edges */}
      {edges.map(([a, b], k) => {
        const [x1, y1] = P(nodes[a].x, nodes[a].y);
        const [x2, y2] = P(nodes[b].x, nodes[b].y);
        const o = Math.min(nodeOp(a), nodeOp(b));
        const la = Math.min(lit(a), lit(b));
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={la > 0.5 ? '#CFE0FF' : '#5E7394'} strokeWidth={la > 0.5 ? 1.6 : 1.1} opacity={o * (0.32 + 0.5 * la) * (1 - 0.4 * ce)} />;
      })}
      {/* travelling pulses along the tree edges, and the lit part of the edge */}
      {nodes.map((n, i) => {
        if (n.parent < 0) return null;
        const p = nodes[n.parent];
        const u = (f - p.t) / Math.max(1, n.t - p.t);
        if (u <= 0 || u >= 1.4) return null;
        const uu = Math.min(1, u);
        const [x1, y1] = P(p.x, p.y);
        const [x2, y2] = P(n.x, n.y);
        const hx = lerp(x1, x2, uu);
        const hy = lerp(y1, y2, uu);
        const a = u > 1 ? 1 - (u - 1) / 0.4 : 1;
        const ex = lerp(x1, x2, Math.max(0, uu - 0.35));
        const ey = lerp(y1, y2, Math.max(0, uu - 0.35));
        return (
          <g key={`p${i}`} opacity={a}>
            <line x1={ex} y1={ey} x2={hx} y2={hy} stroke={C.ember} strokeWidth={3} strokeLinecap="round" opacity={0.9} />
            <circle cx={hx} cy={hy} r={13} fill="url(#ne)" />
          </g>
        );
      })}
      {/* nodes */}
      {nodes.map((n, i) => {
        const [x, y] = P(n.x, n.y);
        const o = nodeOp(i);
        if (o < 0.01) return null;
        const l = lit(i);
        const isSrc = i === src;
        const r = lerp(3.6, isSrc ? 8 : 6.4, l);
        const flash = Math.exp(-(((f - n.t - 3) / 9) ** 2)) * (l > 0 ? 1 : 0);
        return (
          <g key={i} opacity={o * (1 - Math.max(0, ce - 0.85) * 6)}>
            {l > 0.02 ? <circle cx={x} cy={y} r={(isSrc ? 34 : 20) * (0.7 + 0.5 * l) + 12 * flash} fill="url(#ng)" opacity={l * (0.55 + 0.45 * flash)} /> : null}
            {flash > 0.05 ? <circle cx={x} cy={y} r={20 + 10 * flash} fill="url(#ne)" opacity={flash * 0.9} /> : null}
            <circle cx={x} cy={y} r={r} fill={l > 0.5 ? '#FFFFFF' : '#7F9CC4'} opacity={lerp(0.55, 1, l)} />
            {(n.icon && !isSrc) || (isSrc && !hideSrcIcon) ? (
              <image
                href={staticFile('icons/metrika.png')}
                x={isSrc ? x - 17 : x + 5}
                y={isSrc ? y - 17 : y - 19}
                width={isSrc ? 34 : 15}
                height={isSrc ? 34 : 15}
                opacity={smooth(n.t + 4, n.t + 14, f)}
                style={{filter: 'none'}}
              />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

export const NetLabels: React.FC<{f: number; collapse?: number}> = ({f, collapse = 0}) => {
  const {centers} = net();
  const op = smooth(176, 204, f) * (1 - smooth(0, 0.3, collapse));
  const cap = smooth(240, 262, f) * (1 - smooth(0, 0.2, collapse));
  return (
    <>
      {DEPTS.map((d, i) => {
        const above = i === 1 || i === 2;
        return (
          <div key={d} style={{position: 'absolute', left: centers[i][0] - 120, width: 240, textAlign: 'center', top: above ? centers[i][1] - BLOB - 46 : centers[i][1] + BLOB + 4, fontFamily: FONT, fontSize: 26, fontWeight: 500, letterSpacing: '0.02em', color: '#9FB0CC', opacity: op}}>
            {d}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, width: 1920, top: NET_CY + 360 - 20, textAlign: 'center', opacity: cap}}>
        <span style={{display: 'inline-block', padding: '5px 26px', background: '#000', fontFamily: FONT, fontSize: 30, fontWeight: 500, color: '#CFE0FF', letterSpacing: '0.01em', boxShadow: '0 0 0 6px #000'}}>
          Ваш контур · ваши права доступа
        </span>
      </div>
    </>
  );
};
void ease;
