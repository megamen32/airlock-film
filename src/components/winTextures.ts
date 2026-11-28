import {CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace} from 'three';
import {mulberry32} from '../rng';

/**
 * Miniature "real" desktop windows, drawn with canvas 2D (no screenshots).
 * Logical size 640x420 inside a 28px shadow margin, rendered at K x for crispness.
 */
export const WIN_W = 640;
export const WIN_H = 420;
export const WIN_M = 28;
const K = 1.4;
const FAM = '"Inter Tight", system-ui, sans-serif';
const MONO = 'ui-monospace, "DejaVu Sans Mono", Menlo, monospace';

export type WinKind = 'excel' | 'onec' | 'pdf' | 'mail' | 'redmine' | 'chat' | 'slides' | 'csv' | 'sheet2';
export const WIN_KINDS: WinKind[] = ['excel', 'onec', 'pdf', 'mail', 'redmine', 'chat', 'slides', 'csv', 'sheet2'];

const PRODUCTS = [
  'Kaspersky Small Office Security',
  'Dr.Web Desktop Security Suite',
  'Astra Linux Special Edition',
  'МойОфис Стандартный',
  'Kaspersky Endpoint Security',
  '1С:Предприятие 8.3 ПРОФ',
  'Kaspersky Password Manager',
  'Dr.Web Enterprise Security',
  'Astra Linux Common Edition',
  'МойОфис Частное облако',
  'Kaspersky Plus, 5 устройств',
  'Altova XMLSpy Professional',
  'КриптоПро CSP 5.0',
  'Нанософт nanoCAD Плюс',
  'ESET NOD32 Internet Security',
  'ViPNet Client 4.6',
];
const SKU = ['KL4541RDEFS', 'DRW-DSS-12', 'AL-SE-1.7', 'MO-STD-25', 'KL4867RAKFS', '1C-8-PROF', 'KL1956RDAFS', 'DRW-ES-50', 'AL-CE-2.12', 'MO-PC-100', 'KL1050RDEFS', 'AL-XML-21', 'CP-5-CSP', 'NC-25-PL', 'ESET-NOD-3', 'VN-CL-46'];
const PEOPLE = ['Иванова А.', 'Петров С.', 'Соколова М.', 'Кузнецов Д.', 'Морозова Е.', 'Волков И.', 'Лебедева О.', 'Новиков А.'];

const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

type G = CanvasRenderingContext2D;

const rr = (g: G, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
};
const text = (g: G, s: string, x: number, y: number, size: number, color: string, weight = 400, align: CanvasTextAlign = 'left', fam = FAM) => {
  g.font = `${weight} ${size}px ${fam}`;
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(s, x, y);
};
const fit = (g: G, s: string, maxW: number, size: number, weight = 400, fam = FAM) => {
  g.font = `${weight} ${size}px ${fam}`;
  if (g.measureText(s).width <= maxW) return s;
  let t = s;
  while (t.length > 1 && g.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t + '…';
};

/** window chrome: shadow, body, title bar. Returns nothing; the caller draws inside (0,0,WIN_W,WIN_H). */
const chrome = (g: G, title: string, bar: string, fg = '#fff', opts: {mac?: boolean; body?: string; barH?: number; icon?: string} = {}) => {
  const {mac = false, body = '#FFFFFF', barH = 32} = opts;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.75)';
  g.shadowBlur = 22;
  g.shadowOffsetY = 8;
  rr(g, 0, 0, WIN_W, WIN_H, 10);
  g.fillStyle = body;
  g.fill();
  g.restore();
  g.save();
  rr(g, 0, 0, WIN_W, WIN_H, 10);
  g.clip();
  g.fillStyle = body;
  g.fillRect(0, 0, WIN_W, WIN_H);
  g.fillStyle = bar;
  g.fillRect(0, 0, WIN_W, barH);
  if (mac) {
    ['#FF5F57', '#FEBC2E', '#28C840'].forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(16 + i * 18, barH / 2, 5.5, 0, 7);
      g.fill();
    });
    text(g, title, WIN_W / 2, barH / 2 + 1, 13, fg, 500, 'center');
  } else {
    text(g, title, 14, barH / 2 + 1, 13, fg, 500);
    g.strokeStyle = fg;
    g.lineWidth = 1.3;
    g.globalAlpha = 0.85;
    const cx = WIN_W - 100;
    g.beginPath();
    g.moveTo(cx - 5, barH / 2);
    g.lineTo(cx + 5, barH / 2);
    g.stroke();
    g.strokeRect(cx + 36 - 5, barH / 2 - 5, 10, 10);
    g.beginPath();
    g.moveTo(cx + 72 - 5, barH / 2 - 5);
    g.lineTo(cx + 72 + 5, barH / 2 + 5);
    g.moveTo(cx + 72 + 5, barH / 2 - 5);
    g.lineTo(cx + 72 - 5, barH / 2 + 5);
    g.stroke();
    g.globalAlpha = 1;
  }
  g.restore();
};
const finish = (g: G) => {
  // glass edge: 1px light border, slightly brighter at the top
  g.save();
  rr(g, 0.5, 0.5, WIN_W - 1, WIN_H - 1, 10);
  g.lineWidth = 1.4;
  g.strokeStyle = 'rgba(255,255,255,0.22)';
  g.stroke();
  g.restore();
};
const clipWin = (g: G, fn: () => void) => {
  g.save();
  rr(g, 0, 0, WIN_W, WIN_H, 10);
  g.clip();
  fn();
  g.restore();
};

// ---------------------------------------------------------------- Excel
const drawExcel = (g: G, seed: number) => {
  const r = mulberry32(seed);
  const names = ['Продажи_октябрь.xlsx', 'Сводная_по_SKU.xlsx', 'Остатки_склад.xlsx'];
  chrome(g, `${names[seed % 3]} — Excel`, '#217346');
  clipWin(g, () => {
    // ribbon
    g.fillStyle = '#F3F3F3';
    g.fillRect(0, 32, WIN_W, 52);
    ['Файл', 'Главная', 'Вставка', 'Формулы', 'Данные', 'Вид'].forEach((t, i) => text(g, t, 18 + i * 62, 44, 12, i === 1 ? '#217346' : '#444', i === 1 ? 700 : 400));
    g.fillStyle = '#217346';
    g.fillRect(70, 52, 50, 2);
    for (let i = 0; i < 9; i++) {
      g.fillStyle = i % 3 === 0 ? '#D8E8DE' : '#E1E1E1';
      rr(g, 14 + i * 44, 58, 36, 20, 3);
      g.fill();
    }
    // formula bar
    g.fillStyle = '#fff';
    g.fillRect(0, 84, WIN_W, 22);
    g.strokeStyle = '#D0D0D0';
    g.strokeRect(8.5, 87.5, 62, 16);
    text(g, 'D' + (4 + (seed % 5)), 14, 96, 11, '#333');
    text(g, 'fx', 84, 96, 11, '#777', 600);
    text(g, '=СУММ(D2:D' + (14 + (seed % 5)) + ')*E4', 108, 96, 11, '#333', 400, 'left', MONO);
    // grid
    const top = 106;
    const colW = [34, 82, 214, 58, 82, 92, 78];
    const heads = ['', 'Артикул', 'Наименование', 'Кол-во', 'Цена, ₽', 'Сумма, ₽', 'Остаток'];
    const rowH = 20;
    g.fillStyle = '#E8E8E8';
    g.fillRect(0, top, WIN_W, rowH);
    let x = 0;
    colW.forEach((w, i) => {
      g.strokeStyle = '#C8C8C8';
      g.beginPath();
      g.moveTo(x + w + 0.5, top);
      g.lineTo(x + w + 0.5, WIN_H - 40);
      g.stroke();
      if (i) text(g, String.fromCharCode(64 + i), x + w / 2, top + 10, 11, '#555', 500, 'center');
      x += w;
    });
    const rows = 13;
    for (let k = 0; k < rows; k++) {
      const y = top + rowH * (k + 1);
      g.fillStyle = k === 0 ? '#DCEBE1' : '#fff';
      g.fillRect(colW[0], y, WIN_W, rowH);
      g.fillStyle = '#E8E8E8';
      g.fillRect(0, y, colW[0], rowH);
      text(g, String(k + 1), colW[0] / 2, y + 10, 11, '#555', 400, 'center');
      g.strokeStyle = '#DADADA';
      g.beginPath();
      g.moveTo(0, y + rowH + 0.5);
      g.lineTo(WIN_W, y + rowH + 0.5);
      g.stroke();
      let cx = colW[0];
      const pi = (k + seed * 3) % PRODUCTS.length;
      const qty = 20 + Math.floor(r() * 480);
      const price = [2490, 3190, 1790, 4590, 6990, 12900, 990][Math.floor(r() * 7)];
      const cells = k === 0 ? heads.slice(1) : [SKU[pi], PRODUCTS[pi], String(qty), fmt(price), fmt(qty * price), String(Math.floor(r() * 900))];
      cells.forEach((c, i) => {
        const w = colW[i + 1];
        const num = i >= 2;
        const s = fit(g, c, w - 10, 11, k === 0 ? 700 : 400);
        text(g, s, num ? cx + w - 6 : cx + 6, y + 10, 11, k === 0 ? '#1E4D32' : i === 4 && r() < 0.18 ? '#C62828' : '#222', k === 0 ? 700 : 400, num ? 'right' : 'left');
        cx += w;
      });
    }
    // selection
    g.strokeStyle = '#217346';
    g.lineWidth = 2;
    g.strokeRect(colW[0] + colW[1] + colW[2] + 0.5, top + rowH * 4 + 0.5, colW[3], rowH);
    g.lineWidth = 1;
    // sheet tabs + status
    g.fillStyle = '#F0F0F0';
    g.fillRect(0, WIN_H - 36, WIN_W, 36);
    ['Лист1', 'Сводная', 'Остатки'].forEach((t, i) => {
      g.fillStyle = i === 0 ? '#fff' : '#E4E4E4';
      g.fillRect(8 + i * 74, WIN_H - 36, 70, 22);
      text(g, t, 43 + i * 74, WIN_H - 25, 11, i === 0 ? '#217346' : '#555', i === 0 ? 700 : 400, 'center');
    });
    g.fillStyle = '#217346';
    g.fillRect(0, WIN_H - 14, WIN_W, 14);
    text(g, 'Готово', 10, WIN_H - 7, 10, '#fff');
    text(g, 'Среднее: 4 128   Количество: 13   Сумма: 53 664', WIN_W - 12, WIN_H - 7, 10, '#fff', 400, 'right');
  });
  finish(g);
};

// second Excel-like: Google-Sheets-ish pivot with colored cells
const drawSheet2 = (g: G, seed: number) => {
  const r = mulberry32(seed + 90);
  chrome(g, 'Сводная_неделя_41.xlsx — Excel', '#217346');
  clipWin(g, () => {
    g.fillStyle = '#F3F3F3';
    g.fillRect(0, 32, WIN_W, 30);
    ['Файл', 'Главная', 'Вставка', 'Данные', 'Рецензирование'].forEach((t, i) => text(g, t, 16 + i * 66, 47, 12, '#444'));
    const top = 62;
    const heads = ['Магазин', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс', 'Итого'];
    const cw = [128, 58, 58, 58, 58, 58, 58, 58, 90];
    const stores = ['Москва, Тверская', 'Санкт-Петербург', 'Казань', 'Екатеринбург', 'Новосибирск', 'Краснодар', 'Нижний Новгород', 'Самара', 'Уфа', 'Воронеж', 'Ростов-на-Дону', 'Пермь', 'Красноярск', 'Омск', 'Тюмень'];
    let x = 0;
    heads.forEach((h, i) => {
      g.fillStyle = '#217346';
      g.fillRect(x, top, cw[i], 22);
      text(g, h, i ? x + cw[i] - 8 : x + 8, top + 11, 11, '#fff', 700, i ? 'right' : 'left');
      x += cw[i];
    });
    for (let k = 0; k < 14; k++) {
      const y = top + 22 + k * 22;
      g.fillStyle = k % 2 ? '#F6FAF7' : '#fff';
      g.fillRect(0, y, WIN_W, 22);
      let cx = 0;
      let tot = 0;
      for (let c = 0; c < 9; c++) {
        let s = stores[k];
        if (c > 0 && c < 8) {
          const v = 40 + Math.floor(r() * 220);
          tot += v;
          s = String(v);
          if (v > 230) {
            g.fillStyle = '#C6E6D0';
            g.fillRect(cx, y, cw[c], 22);
          } else if (v < 70) {
            g.fillStyle = '#F8D0CC';
            g.fillRect(cx, y, cw[c], 22);
          }
        } else if (c === 8) s = fmt(tot * 1000);
        text(g, s, c ? cx + cw[c] - 8 : cx + 8, y + 11, 11, '#222', c === 8 ? 700 : 400, c ? 'right' : 'left');
        cx += cw[c];
      }
      g.strokeStyle = '#E0E0E0';
      g.beginPath();
      g.moveTo(0, y + 22.5);
      g.lineTo(WIN_W, y + 22.5);
      g.stroke();
    }
    g.fillStyle = '#217346';
    g.fillRect(0, WIN_H - 14, WIN_W, 14);
    text(g, 'Вычислить', 10, WIN_H - 7, 10, '#fff');
  });
  finish(g);
};

// ---------------------------------------------------------------- 1C
const draw1C = (g: G, seed: number) => {
  chrome(g, '1С:Предприятие — Управление торговлей, редакция 11.5', '#FFD21E', '#2B2B2B', {barH: 34});
  clipWin(g, () => {
    g.fillStyle = '#F4F4F2';
    g.fillRect(0, 34, WIN_W, WIN_H - 34);
    // left nav
    g.fillStyle = '#FFF6C9';
    g.fillRect(0, 34, 128, WIN_H - 34);
    ['Главное', 'Продажи', 'Закупки', 'Склад', 'Деньги', 'Номенклатура', 'Отчёты', 'Администрирование'].forEach((t, i) => {
      if (i === 5) {
        g.fillStyle = '#FFE470';
        g.fillRect(0, 44 + i * 30, 128, 28);
      }
      text(g, t, 14, 58 + i * 30, 12, '#333', i === 5 ? 700 : 400);
    });
    // form
    const p = (seed * 2) % PRODUCTS.length;
    text(g, 'Номенклатура: ' + fit(g, PRODUCTS[p], 360, 14, 700) + ' (Товар)', 144, 54, 14, '#222', 700);
    ['Записать и закрыть', 'Записать', 'Перейти ▾', 'Ещё ▾'].forEach((t, i) => {
      const w = i === 0 ? 120 : 80;
      const x = [144, 270, 356, 442][i];
      g.fillStyle = i === 0 ? '#FFD21E' : '#fff';
      rr(g, x, 70, w, 24, 4);
      g.fill();
      g.strokeStyle = '#C8C8C8';
      g.stroke();
      text(g, t, x + w / 2, 82, 11, '#222', i === 0 ? 700 : 400, 'center');
    });
    const fields: [string, string][] = [
      ['Наименование', PRODUCTS[p]],
      ['Артикул', SKU[p]],
      ['Код', '000' + (12841 + seed * 17)],
      ['Вид номенклатуры', 'Программное обеспечение'],
      ['Единица хранения', 'шт'],
      ['Ставка НДС', '20%'],
    ];
    fields.forEach(([k, v], i) => {
      const y = 112 + i * 28;
      text(g, k, 144, y + 10, 11, '#777', 400);
      g.fillStyle = '#fff';
      g.fillRect(262, y, 350, 22);
      g.strokeStyle = '#BDBDBD';
      g.strokeRect(262.5, y + 0.5, 350, 22);
      text(g, fit(g, v, 332, 12, 400), 270, y + 11, 12, '#111');
    });
    // tabs + price table
    ['Основное', 'Цены', 'Характеристики', 'Файлы'].forEach((t, i) => {
      g.fillStyle = i === 1 ? '#fff' : '#E7E7E2';
      g.fillRect(144 + i * 96, 290, 92, 24);
      text(g, t, 190 + i * 96, 302, 11, i === 1 ? '#111' : '#666', i === 1 ? 700 : 400, 'center');
    });
    g.fillStyle = '#fff';
    g.fillRect(144, 314, 468, 96);
    const heads = ['Вид цены', 'Цена', 'Валюта', 'Дата'];
    const wx = [144, 300, 390, 470];
    heads.forEach((h, i) => text(g, h, wx[i] + 8, 326, 11, '#555', 700));
    [['Розничная', fmt(4590 + seed * 200), 'руб.', '12.10.2026'], ['Закупочная', fmt(3210 + seed * 120), 'руб.', '12.10.2026'], ['Контрольная', fmt(4390 + seed * 150), 'руб.', '05.10.2026']].forEach((row, k) => {
      row.forEach((c, i) => text(g, c, wx[i] + 8, 346 + k * 20, 11, '#222'));
      g.strokeStyle = '#E4E4E4';
      g.beginPath();
      g.moveTo(144, 356 + k * 20 + 0.5);
      g.lineTo(612, 356 + k * 20 + 0.5);
      g.stroke();
    });
  });
  finish(g);
};

// ---------------------------------------------------------------- PDF
const drawPdf = (g: G, seed: number) => {
  const r = mulberry32(seed + 5);
  chrome(g, 'Отчёт_продажи_октябрь.pdf', '#2F3234', '#E8E8E8', {body: '#525659', barH: 30});
  clipWin(g, () => {
    text(g, `${seed + 3} / 14`, WIN_W / 2, 15, 11, '#C8C8C8', 400, 'center');
    // page
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.5)';
    g.shadowBlur = 12;
    g.fillStyle = '#fff';
    g.fillRect(96, 42, 448, 400);
    g.restore();
    g.fillStyle = '#D32F2F';
    rr(g, 112, 56, 38, 18, 3);
    g.fill();
    text(g, 'PDF', 131, 65, 11, '#fff', 800, 'center');
    text(g, 'Отчёт по продажам', 112, 96, 20, '#111', 700);
    text(g, 'Kaspersky Small Office Security · октябрь 2026', 112, 118, 11, '#777');
    // chart
    const cx = 112, cy = 136, cw = 416, ch = 130;
    g.strokeStyle = '#E4E4E4';
    for (let i = 0; i <= 4; i++) {
      g.beginPath();
      g.moveTo(cx, cy + (ch / 4) * i + 0.5);
      g.lineTo(cx + cw, cy + (ch / 4) * i + 0.5);
      g.stroke();
      text(g, String(400 - i * 100), cx - 4, cy + (ch / 4) * i, 9, '#999', 400, 'right');
    }
    const pts: [number, number][] = [];
    let v = 0.4 + r() * 0.2;
    for (let i = 0; i < 14; i++) {
      v = Math.min(0.9, Math.max(0.15, v + (r() - 0.45) * 0.22));
      pts.push([cx + (cw / 13) * i, cy + ch * (1 - v)]);
    }
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.lineTo(cx + cw, cy + ch);
    g.lineTo(cx, cy + ch);
    g.fillStyle = 'rgba(33,100,230,0.12)';
    g.fill();
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.strokeStyle = '#2164E6';
    g.lineWidth = 2;
    g.stroke();
    g.lineWidth = 1;
    // bars
    for (let i = 0; i < 7; i++) {
      const h = 18 + r() * 46;
      g.fillStyle = i === 4 ? '#D32F2F' : '#9DB2D6';
      g.fillRect(cx + i * 36, 346 - h, 24, h);
    }
    text(g, 'Выручка по регионам, млн ₽', 112, 288, 11, '#222', 600);
    // text lines
    for (let i = 0; i < 4; i++) {
      g.fillStyle = '#D6D6D6';
      g.fillRect(cx + 270, 300 + i * 12, 100 + r() * 46, 4);
    }
    g.fillStyle = '#EEE';
    g.fillRect(cx, 360, 416, 1);
    for (let i = 0; i < 3; i++) {
      g.fillStyle = '#DCDCDC';
      g.fillRect(cx, 372 + i * 10, 300 + r() * 110, 3);
    }
  });
  finish(g);
};

// ---------------------------------------------------------------- Mail
const drawMail = (g: G, seed: number) => {
  chrome(g, 'Входящие — Outlook', '#0F6CBD', '#fff', {barH: 32});
  clipWin(g, () => {
    g.fillStyle = '#F5F5F5';
    g.fillRect(0, 32, 118, WIN_H - 32);
    const folders: [string, string][] = [['Входящие', String(247 + seed * 31)], ['Отправленные', ''], ['Черновики', '12'], ['Тендеры', '34'], ['Командировки', '8'], ['Счета', '19'], ['Удалённые', '']];
    folders.forEach(([t, n], i) => {
      if (i === 0) {
        g.fillStyle = '#DDEBF7';
        g.fillRect(0, 46, 118, 26);
      }
      text(g, t, 12, 59 + i * 28, 12, '#222', i === 0 ? 700 : 400);
      if (n) text(g, n, 108, 59 + i * 28, 11, '#0F6CBD', 700, 'right');
    });
    // list
    const subj = ['Срочно: сводка по продажам', 'Re: Re: тендер 0373200012', 'Счёт № 4417 от 12.10', 'КП на Kaspersky, 250 лиц.', 'Отчёт за неделю — нужен до 10:00', 'Командировка в Казань', 'Выгрузка из Метрики', 'Согласуйте скидку 12%', 'Fwd: прайс конкурентов'];
    const from = ['Директор', 'Закупки', 'Бухгалтерия', 'ООО «Вектор»', 'Маркетинг', 'HR', 'Аналитик', 'Отдел продаж', 'Менеджер'];
    for (let k = 0; k < 8; k++) {
      const y = 36 + k * 48;
      const unread = (k + seed) % 3 !== 2;
      g.fillStyle = k === 1 ? '#DDEBF7' : '#fff';
      g.fillRect(118, y, 232, 48);
      if (unread) {
        g.fillStyle = '#0F6CBD';
        g.fillRect(118, y, 3, 48);
      }
      text(g, from[(k + seed) % 9], 130, y + 13, 12, '#111', unread ? 700 : 400);
      text(g, `${9 + k}:${String((k * 17 + seed * 9) % 60).padStart(2, '0')}`, 342, y + 13, 10, '#777', 400, 'right');
      text(g, fit(g, subj[(k * 2 + seed) % 9], 212, 11, unread ? 600 : 400), 130, y + 28, 11, unread ? '#0F6CBD' : '#444', unread ? 600 : 400);
      g.fillStyle = '#D8D8D8';
      g.fillRect(130, y + 39, 140 + ((k * 37) % 70), 3);
      g.strokeStyle = '#EAEAEA';
      g.beginPath();
      g.moveTo(118, y + 48.5);
      g.lineTo(350, y + 48.5);
      g.stroke();
    }
    // reading pane
    g.fillStyle = '#fff';
    g.fillRect(350, 32, WIN_W - 350, WIN_H - 32);
    text(g, fit(g, subj[(2 + seed) % 9], 270, 16, 700), 366, 62, 16, '#111', 700);
    g.fillStyle = '#0F6CBD';
    g.beginPath();
    g.arc(380, 100, 16, 0, 7);
    g.fill();
    text(g, 'Д', 380, 101, 14, '#fff', 700, 'center');
    text(g, from[seed % 9], 404, 94, 12, '#111', 700);
    text(g, 'кому: вам, Иванова А., ещё 6', 404, 110, 10, '#777');
    for (let i = 0; i < 11; i++) {
      g.fillStyle = '#E0E0E0';
      g.fillRect(366, 142 + i * 16, 190 + ((i * 53 + seed * 11) % 80), 5);
    }
    g.fillStyle = '#F3F3F3';
    rr(g, 366, 330, 150, 34, 5);
    g.fill();
    text(g, 'выгрузка.xlsx · 412 КБ', 376, 347, 11, '#333');
  });
  finish(g);
};

// ---------------------------------------------------------------- Redmine
const drawRedmine = (g: G, seed: number) => {
  chrome(g, 'Задачи — Redmine — Chrome', '#DEE1E6', '#333', {mac: true, barH: 30});
  clipWin(g, () => {
    g.fillStyle = '#fff';
    g.fillRect(0, 30, WIN_W, WIN_H - 30);
    g.fillStyle = '#628DB6';
    g.fillRect(0, 30, WIN_W, 38);
    text(g, 'Redmine', 16, 49, 16, '#fff', 800);
    ['Главная', 'Мои страницы', 'Проекты', 'Администрирование'].forEach((t, i) => text(g, t, 120 + i * 92, 49, 11, '#fff'));
    g.fillStyle = '#8FB0D0';
    g.fillRect(0, 68, WIN_W, 22);
    ['Обзор', 'Задачи', 'Новая задача', 'Гант', 'Календарь', 'Wiki'].forEach((t, i) => text(g, t, 16 + i * 74, 79, 11, i === 1 ? '#fff' : '#E8F0F8', i === 1 ? 700 : 400));
    text(g, 'Задачи', 16, 110, 18, '#444', 700);
    const heads = ['#', 'Трекер', 'Статус', 'Приоритет', 'Тема', 'Назначена'];
    const cw = [48, 66, 82, 78, 250, 116];
    let x = 8;
    g.fillStyle = '#EEEEEE';
    g.fillRect(8, 128, WIN_W - 16, 22);
    heads.forEach((h, i) => {
      text(g, h, x + 6, 139, 11, '#333', 700);
      x += cw[i];
    });
    const topics = ['Выгрузить отчёт по Метрике за неделю', 'Свести цены конкурентов', 'Обновить презентацию для директора', 'Проверить остатки Kaspersky', 'Согласовать скидку Dr.Web', 'Ответить на тендер 0373', 'Заказать билеты в Казань', 'Собрать сводную по регионам', 'Почему упали заказы?', 'Дашборд для руководителя', 'Исправить выгрузку 1С'];
    const status = ['Новая', 'В работе', 'Ожидает', 'В работе', 'Новая', 'Просрочена'];
    const pr: [string, string][] = [['Обычный', '#333'], ['Высокий', '#B26A00'], ['Срочный', '#C62828'], ['Обычный', '#333']];
    for (let k = 0; k < 11; k++) {
      const y = 150 + k * 24;
      g.fillStyle = k % 2 ? '#F6F7F7' : '#fff';
      g.fillRect(8, y, WIN_W - 16, 24);
      let cx = 8;
      const st = status[(k + seed) % 6];
      const p = pr[(k * 3 + seed) % 4];
      const cells = [String(4400 + k * 7 + seed * 31), k % 3 ? 'Задача' : 'Ошибка', st, p[0], topics[(k + seed * 2) % topics.length], PEOPLE[(k + seed) % 8]];
      cells.forEach((c, i) => {
        const col = i === 3 ? p[1] : i === 2 && st === 'Просрочена' ? '#C62828' : i === 4 ? '#1D5C9E' : '#333';
        text(g, fit(g, c, cw[i] - 10, 11, i === 3 && p[1] !== '#333' ? 700 : 400), cx + 6, y + 12, 11, col, i === 3 && p[1] !== '#333' ? 700 : 400);
        cx += cw[i];
      });
    }
    text(g, '(1-25/118)', 16, WIN_H - 14, 10, '#777');
  });
  finish(g);
};

// ---------------------------------------------------------------- Chat
export const drawChat = (g: G, count: number, seed = 0) => {
  chrome(g, 'Рабочий чат', '#17212B', '#DCE6F0', {body: '#0E1621', barH: 30});
  clipWin(g, () => {
    g.fillStyle = '#17212B';
    g.fillRect(0, 30, 232, WIN_H - 30);
    const chats = [
      ['Отдел продаж', 'Где сводка за вчера?', '12:41', count],
      ['Директор', 'Срочно нужен отчёт', '12:38', Math.max(1, Math.round(count * 0.32))],
      ['Закупки', 'Цены конкурентов обновили?', '12:20', Math.max(0, Math.round(count * 0.18))],
      ['Тендеры', 'Файл во вложении', '11:55', Math.max(0, Math.round(count * 0.1))],
      ['Бухгалтерия', 'Акт сверки', '11:02', 2 + (seed % 3)],
      ['Склад', 'Остатки не сходятся', '10:47', 0],
      ['Маркетинг', 'Когда выгрузка из Метрики?', '10:12', Math.round(count * 0.06)],
    ] as [string, string, string, number][];
    const cols = ['#E17076', '#7BC862', '#65AADD', '#A695E7', '#EE7AAE', '#6EC9CB', '#FAA774'];
    chats.forEach(([n, m, t, c], i) => {
      const y = 36 + i * 54;
      if (i === 0) {
        g.fillStyle = '#2B5278';
        g.fillRect(0, y, 232, 54);
      }
      g.fillStyle = cols[i];
      g.beginPath();
      g.arc(28, y + 27, 19, 0, 7);
      g.fill();
      text(g, n[0], 28, y + 28, 15, '#fff', 700, 'center');
      text(g, n, 56, y + 18, 12, '#fff', 700);
      text(g, fit(g, m, 118, 11), 56, y + 36, 11, '#8CA0B3');
      text(g, t, 224, y + 18, 10, '#6D7F8F', 400, 'right');
      if (c > 0) {
        const s = String(c);
        const w = Math.max(20, s.length * 8 + 12);
        g.fillStyle = i === 0 ? '#E53935' : '#4C8DC9';
        rr(g, 224 - w, y + 28, w, 18, 9);
        g.fill();
        text(g, s, 224 - w / 2, y + 38, 11, '#fff', 800, 'center');
      }
    });
    // messages
    g.fillStyle = '#0E1621';
    g.fillRect(232, 30, WIN_W - 232, WIN_H - 30);
    const msgs: [string, string, boolean][] = [
      ['Где сводка за вчера?', '12:30', false],
      ['Сейчас соберу', '12:33', true],
      ['Заказы упали, почему?', '12:36', false],
      ['Смотрю Метрику', '12:37', true],
      ['Нужен отчёт к 14:00!!!', '12:40', false],
      ['Цены конкурентов тоже', '12:41', false],
    ];
    msgs.forEach(([m, t, me], i) => {
      g.font = `400 12px ${FAM}`;
      const w = g.measureText(m).width + 28;
      const x = me ? WIN_W - 18 - w : 248;
      const y = 48 + i * 44;
      g.fillStyle = me ? '#2B5278' : '#182533';
      rr(g, x, y, w, 32, 10);
      g.fill();
      text(g, m, x + 12, y + 16, 12, '#fff');
      text(g, t, x + w - 8, y + 26, 8, '#8CA0B3', 400, 'right');
    });
    g.fillStyle = '#17212B';
    rr(g, 246, WIN_H - 44, WIN_W - 264, 30, 15);
    g.fill();
    text(g, 'Написать сообщение…', 262, WIN_H - 29, 11, '#6D7F8F');
  });
  finish(g);
};

// ---------------------------------------------------------------- Slides
const drawSlides = (g: G, seed: number) => {
  const r = mulberry32(seed + 17);
  chrome(g, 'Итоги_квартала.pptx — PowerPoint', '#C43E1C', '#fff', {barH: 32});
  clipWin(g, () => {
    g.fillStyle = '#F3F3F3';
    g.fillRect(0, 32, WIN_W, 30);
    ['Файл', 'Главная', 'Вставка', 'Дизайн', 'Переходы', 'Показ'].forEach((t, i) => text(g, t, 16 + i * 62, 47, 12, i === 1 ? '#C43E1C' : '#444', i === 1 ? 700 : 400));
    g.fillStyle = '#E9E9E9';
    g.fillRect(0, 62, 118, WIN_H - 62);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = '#fff';
      g.fillRect(14, 74 + i * 82, 90, 56);
      g.strokeStyle = i === 1 ? '#C43E1C' : '#C8C8C8';
      g.lineWidth = i === 1 ? 2 : 1;
      g.strokeRect(14, 74 + i * 82, 90, 56);
      g.lineWidth = 1;
      g.fillStyle = '#C43E1C';
      g.fillRect(20, 82 + i * 82, 40, 4);
      g.fillStyle = '#DDD';
      g.fillRect(20, 94 + i * 82, 60, 3);
      g.fillRect(20, 102 + i * 82, 48, 3);
      text(g, String(i + 1), 8, 74 + i * 82 + 6, 9, '#666', 400, 'center');
    }
    g.fillStyle = '#D9D9D9';
    g.fillRect(118, 62, WIN_W - 118, WIN_H - 62);
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.3)';
    g.shadowBlur = 10;
    g.fillStyle = '#fff';
    g.fillRect(146, 80, 460, 258);
    g.restore();
    text(g, ['Итоги продаж, III квартал', 'Динамика заказов', 'Сравнение с рынком'][seed % 3], 170, 112, 24, '#222', 700);
    g.fillStyle = '#C43E1C';
    g.fillRect(170, 128, 56, 4);
    for (let i = 0; i < 6; i++) {
      const h = 40 + r() * 100;
      g.fillStyle = i === 5 ? '#C43E1C' : '#B8C4D8';
      g.fillRect(190 + i * 52, 322 - h, 36, h);
      text(g, ['июл', 'авг', 'сен', 'окт', 'ноя', 'дек'][i], 208 + i * 52, 330, 9, '#777', 400, 'center');
    }
    text(g, '+12% к плану', 520, 150, 14, '#C43E1C', 700, 'center');
    g.fillStyle = '#F0F0F0';
    g.fillRect(118, 346, WIN_W - 118, WIN_H - 346);
    text(g, 'Заметки к слайду', 134, 362, 11, '#999');
  });
  finish(g);
};

// ---------------------------------------------------------------- CSV
const drawCsv = (g: G, seed: number) => {
  const r = mulberry32(seed + 33);
  chrome(g, 'выгрузка_заказов.csv — Блокнот', '#2B2B2B', '#D8D8D8', {body: '#1E1E1E', barH: 30});
  clipWin(g, () => {
    g.fillStyle = '#252526';
    g.fillRect(0, 30, 44, WIN_H - 30);
    const cols = ['#9CDCFE', '#CE9178', '#B5CEA8', '#DCDCAA', '#C586C0'];
    for (let k = 0; k < 24; k++) {
      const y = 50 + k * 15.5;
      text(g, String(k + 1), 36, y, 10, '#6A6A6A', 400, 'right', MONO);
      const pi = (k * 5 + seed) % PRODUCTS.length;
      const q = 1 + Math.floor(r() * 9);
      const parts = k === 0 ? ['id', 'дата', 'артикул', 'товар', 'шт', 'сумма'] : [String(881200 + k * 13 + seed * 77), `2026-10-${String(5 + (k % 7)).padStart(2, '0')}`, SKU[pi], PRODUCTS[pi].slice(0, 20), String(q), String(q * (990 + pi * 310))];
      let x = 54;
      parts.forEach((p, i) => {
        text(g, p, x, y, 10.5, k === 0 ? '#569CD6' : cols[i % 5], 400, 'left', MONO);
        x += p.length * 6.3 + 6;
        text(g, ';', x - 6, y, 10.5, '#808080', 400, 'left', MONO);
      });
    }
    g.fillStyle = '#007ACC';
    g.fillRect(0, WIN_H - 14, WIN_W, 14);
    text(g, 'CSV  UTF-8  Стр 1, стлб 1', 10, WIN_H - 7, 10, '#fff');
  });
  finish(g);
};

const DRAW: Record<WinKind, (g: G, seed: number) => void> = {
  excel: drawExcel,
  onec: draw1C,
  pdf: drawPdf,
  mail: drawMail,
  redmine: drawRedmine,
  chat: (g, seed) => drawChat(g, 9 + seed * 11, seed),
  slides: drawSlides,
  csv: drawCsv,
  sheet2: drawSheet2,
};

export const makeWinCanvas = (): HTMLCanvasElement => {
  const c = document.createElement('canvas');
  c.width = Math.round((WIN_W + WIN_M * 2) * K);
  c.height = Math.round((WIN_H + WIN_M * 2) * K);
  return c;
};
export const setupWinCtx = (c: HTMLCanvasElement) => {
  const g = c.getContext('2d')!;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, c.width, c.height);
  g.scale(K, K);
  g.translate(WIN_M, WIN_M);
  return g;
};
export const drawHeroChat = (c: HTMLCanvasElement, count: number) => {
  const g = setupWinCtx(c);
  drawChat(g, count, 0);
};

const cache = new Map<string, CanvasTexture>();
export const winTexture = (kind: WinKind, seed: number): CanvasTexture => {
  const key = kind + seed;
  let t = cache.get(key);
  if (t) return t;
  const c = makeWinCanvas();
  const g = setupWinCtx(c);
  DRAW[kind](g, seed);
  t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.generateMipmaps = true;
  cache.set(key, t);
  return t;
};
export const winAspect = (WIN_W + WIN_M * 2) / (WIN_H + WIN_M * 2);
