// Generates public/icons/*.svg + *.png (512px rounded app icons) and public/icons/manifest.json.
// Brand glyphs: simple-icons 14.15.0 (+ 9.21.0 for Microsoft Office); the rest are drawn lettermarks.
// Run: NODE_PATH=$(npm root -g) node scripts/icons.mjs
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const si = require('simple-icons');
const legacy = require('simple-icons-legacy');
const {chromium} = require('playwright');

const OUT = 'public/icons';
fs.mkdirSync(OUT, {recursive: true});

const FF = `font-family="Inter Tight, Inter, sans-serif"`;
const glyph = (p) => `<g transform="translate(256 256) scale(12.4) translate(-12 -12)"><path d="${p}" fill="#fff"/></g>`;
const txt = (s, size, fill = '#fff', y = 256, w = 700, extra = '') =>
  `<text x="256" y="${y}" ${FF} font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="middle" dominant-baseline="central" letter-spacing="-${size * 0.02}" ${extra}>${s}</text>`;

const icons = [];
const fromSI = (id, key, lib = si, opt = {}) => {
  const i = lib[key];
  if (!i) throw new Error('missing ' + key);
  icons.push({id, name: opt.name ?? i.title, bg: opt.bg ?? '#' + i.hex, svg: glyph(i.path).replace('#fff', opt.fg ?? '#fff'), source: 'simple-icons', real: true});
};
// --- real brand glyphs ---
fromSI('word', 'siMicrosoftword', legacy, {name: 'Word'});
fromSI('excel', 'siMicrosoftexcel', legacy, {name: 'Excel'});
fromSI('powerpoint', 'siMicrosoftpowerpoint', legacy, {name: 'PowerPoint'});
fromSI('outlook', 'siMicrosoftoutlook', legacy, {name: 'Outlook'});
fromSI('teams', 'siMicrosoftteams', legacy, {name: 'Teams'});
fromSI('onedrive', 'siMicrosoftonedrive', legacy, {name: 'OneDrive'});
fromSI('sharepoint', 'siMicrosoftsharepoint', legacy, {name: 'SharePoint'});
fromSI('ok', 'siOdnoklassniki', legacy, {name: 'Одноклассники'});
fromSI('gslides', 'siGoogleslides', si, {name: 'Google Slides'});
fromSI('gsheets', 'siGooglesheets', si, {name: 'Google Sheets'});
fromSI('gdocs', 'siGoogledocs', si, {name: 'Google Docs'});
fromSI('gmail', 'siGmail', si, {name: 'Gmail'});
fromSI('gdrive', 'siGoogledrive', si, {name: 'Google Drive'});
fromSI('gcal', 'siGooglecalendar', si, {name: 'Google Calendar'});
fromSI('gmeet', 'siGooglemeet', si, {name: 'Google Meet'});
fromSI('gforms', 'siGoogleforms', si, {name: 'Google Forms'});
fromSI('ganalytics', 'siGoogleanalytics', si, {name: 'Google Analytics'});
fromSI('gsc', 'siGooglesearchconsole', si, {name: 'Search Console'});
fromSI('chrome', 'siGooglechrome', si, {name: 'Chrome'});
fromSI('vk', 'siVk', si, {name: 'ВКонтакте'});
fromSI('telegram', 'siTelegram', si, {name: 'Telegram'});
fromSI('whatsapp', 'siWhatsapp', si, {name: 'WhatsApp'});
fromSI('mailru', 'siMaildotru', si, {name: 'Почта Mail.ru', bg: '#005FF9'});
fromSI('redmine', 'siRedmine', si, {name: 'Redmine'});
fromSI('jira', 'siJira', si, {name: 'Jira'});
fromSI('confluence', 'siConfluence', si, {name: 'Confluence', bg: '#1868DB'});
fromSI('notion', 'siNotion', si, {name: 'Notion', bg: '#FFFFFF', fg: '#111'});
fromSI('slack', 'siSlack', si, {name: 'Slack'});
fromSI('zoom', 'siZoom', si, {name: 'Zoom'});
fromSI('github', 'siGithub', si, {name: 'GitHub', bg: '#24292F'});
fromSI('gitlab', 'siGitlab', si, {name: 'GitLab'});
fromSI('figma', 'siFigma', si, {name: 'Figma', bg: '#1E1E1E'});
fromSI('trello', 'siTrello', si, {name: 'Trello'});
fromSI('asana', 'siAsana', si, {name: 'Asana'});
fromSI('airtable', 'siAirtable', si, {name: 'Airtable'});
fromSI('dropbox', 'siDropbox', si, {name: 'Dropbox'});
fromSI('youtube', 'siYoutube', si, {name: 'YouTube'});
fromSI('postgres', 'siPostgresql', si, {name: 'PostgreSQL'});
fromSI('docker', 'siDocker', si, {name: 'Docker'});
fromSI('grafana', 'siGrafana', si, {name: 'Grafana'});
fromSI('hubspot', 'siHubspot', si, {name: 'HubSpot'});
fromSI('miro', 'siMiro', si, {name: 'Miro', bg: '#FFD02F', fg: '#050038'});
fromSI('openai', 'siOpenai', si, {name: 'ChatGPT', bg: '#10A37F'});
fromSI('yandexcloud', 'siYandexcloud', si, {name: 'Yandex Cloud'});
// --- drawn lettermarks / glyphs (no official SVG reachable offline) ---
const L = (id, name, bg, svg) => icons.push({id, name, bg, svg, source: 'drawn', real: false});
L('onec', '1С', '#FFD21E', txt('1С', 250, '#D32027', 262, 800));
L('mts', 'МТС', '#E30611', `<ellipse cx="256" cy="256" rx="170" ry="140" fill="#fff"/>` + txt('МТС', 112, '#E30611', 262, 800));
L('sber', 'СберБанк', 'url(#sber)', `<circle cx="256" cy="256" r="122" fill="none" stroke="#fff" stroke-width="40"/><path d="M196 262l42 42 86-98" fill="none" stroke="#fff" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>`);
L('bitrix', 'Битрикс24', '#2FC6F6', txt('Б24', 210, '#fff', 262, 800));
L('amocrm', 'amoCRM', '#1B6BFF', txt('amo', 190, '#fff', 262, 800));
L('metrika', 'Яндекс Метрика', '#FFFFFF', [['#FC3F1D', 96, 250, 130], ['#FFCC00', 190, 180, 200], ['#3B7BFF', 284, 120, 260], ['#8A3FFC', 378, 70, 310]].map(([c, x, y, h]) => `<rect x="${x - 24}" y="${y + 70}" width="60" height="${h}" rx="30" fill="${c}"/>`).join(''));
L('wordstat', 'Яндекс Вордстат', '#FC3F1D', `<circle cx="224" cy="224" r="118" fill="none" stroke="#fff" stroke-width="38"/><path d="M314 314l96 96" stroke="#fff" stroke-width="44" stroke-linecap="round"/><rect x="172" y="236" width="30" height="46" rx="8" fill="#fff"/><rect x="214" y="200" width="30" height="82" rx="8" fill="#fff"/><rect x="256" y="168" width="30" height="114" rx="8" fill="#fff"/>`);
L('gtrends', 'Google Trends', '#FFFFFF', `<path d="M96 346l112-112 70 70 138-150" fill="none" stroke="#4285F4" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/><path d="M340 154h86v86" fill="none" stroke="#EA4335" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>`);
L('dion', 'Dion', 'url(#dion)', `<path d="M118 150a40 40 0 0 1 40-40h196a40 40 0 0 1 40 40v152a40 40 0 0 1-40 40H236l-80 64v-64h-0a40 40 0 0 1-38-40z" fill="#fff"/>` + txt('D', 190, '#5B3BEA', 228, 800));
L('kontur', 'Контур', '#1E7BEA', txt('К', 300, '#fff', 266, 700));
L('sbis', 'СБИС', '#F1493D', txt('СБИС', 132, '#fff', 262, 800));
L('tbank', 'Т-Банк', '#FFDD2D', `<path d="M256 84l140 40v120c0 80-58 140-140 180-82-40-140-100-140-180V124z" fill="#1C1C1C"/>` + txt('Т', 220, '#FFDD2D', 252, 800));
L('ozon', 'Ozon', '#005BFF', txt('ozon', 168, '#fff', 262, 800));
L('wb', 'Wildberries', 'url(#wb)', txt('WB', 210, '#fff', 262, 800));
L('avito', 'Авито', '#FFFFFF', `<circle cx="196" cy="196" r="62" fill="#04E061"/><circle cx="326" cy="196" r="62" fill="#0099F7"/><circle cx="196" cy="326" r="62" fill="#965EEB"/><circle cx="326" cy="326" r="62" fill="#FF4053"/>`);
L('hh', 'hh.ru', '#D6001C', txt('hh', 250, '#fff', 250, 800));
L('drweb', 'Dr.Web', '#3E9B3C', txt('Dr.', 150, '#fff', 200, 800) + txt('Web', 150, '#fff', 330, 800));
L('astra', 'Astra Linux', '#0B5CAD', `<path d="M256 84l54 110 120 16-88 84 22 120-108-58-108 58 22-120-88-84 120-16z" fill="#fff"/>`);
L('myoffice', 'МойОфис', '#12A0DE', txt('Мой', 120, '#fff', 200, 800) + txt('Офис', 120, '#fff', 322, 800));
L('yandex', 'Яндекс', '#FC3F1D', txt('Я', 330, '#fff', 270, 700));
L('kaspersky', 'Kaspersky', '#006D5C', `<path d="M170 120h56v108l92-108h72L280 252l114 140h-74l-94-118v118h-56z" fill="#fff"/>`);
L('prices', 'Цены конкурентов', 'url(#slate)', `<path d="M110 270V120h150l142 142a30 30 0 0 1 0 42L304 402a30 30 0 0 1-42 0z" fill="none" stroke="#fff" stroke-width="34" stroke-linejoin="round"/><circle cx="186" cy="196" r="24" fill="#fff"/><path d="M262 270l60 60M322 270l-60 60" stroke="#fff" stroke-width="0"/>`);
L('rutube', 'Rutube', '#100943', txt('R', 300, '#fff', 266, 800));

const defs = `<defs>
<linearGradient id="sber" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#1FA83B"/><stop offset="1" stop-color="#8CD440"/></linearGradient>
<linearGradient id="dion" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8A6BFF"/><stop offset="1" stop-color="#4A2BD8"/></linearGradient>
<linearGradient id="wb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D612B8"/><stop offset="1" stop-color="#5A1180"/></linearGradient>
<linearGradient id="slate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5A6B86"/><stop offset="1" stop-color="#262E3D"/></linearGradient>
<linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".20"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>`;
const wrap = (ic) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">${defs}<rect width="512" height="512" rx="116" fill="${ic.bg}"/>${ic.svg}<rect width="512" height="512" rx="116" fill="url(#gloss)"/><rect x="2" y="2" width="508" height="508" rx="114" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="4"/></svg>`;

const fontCss = (f, r) => `@font-face{font-family:"Inter Tight";font-weight:100 900;src:url(file://${path.resolve('public/fonts', f)}) format("woff2");unicode-range:${r}}`;
const html = `<html><head><style>${fontCss('InterTight-var.woff2', 'U+0000-00FF')}${fontCss('InterTight-cyr.woff2', 'U+0400-045F,U+0490-0491,U+2116')}body{margin:0;background:transparent}div{width:512px;height:512px;position:absolute;left:0;top:0}</style></head><body>${icons.map((ic, i) => `<div id="i${i}" style="visibility:${i ? 'hidden' : 'visible'}">${wrap(ic)}</div>`).join('')}</body></html>`;
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 512, height: 512}});
fs.writeFileSync('/tmp/claude-0/icons.html', html);
await page.goto('file:///tmp/claude-0/icons.html');
await page.evaluate(() => document.fonts.ready);
for (let i = 0; i < icons.length; i++) {
  await page.evaluate((k) => document.querySelectorAll('div').forEach((d, j) => (d.style.visibility = j === k ? 'visible' : 'hidden')), i);
  await page.evaluate(() => document.fonts.load('800 100px "Inter Tight"', 'Яндекс1С'));
  await page.screenshot({path: path.join(OUT, icons[i].id + '.png'), omitBackground: true});
  fs.writeFileSync(path.join(OUT, icons[i].id + '.svg'), wrap(icons[i]));
}
await browser.close();
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(icons.map(({id, name, source, real}) => ({id, name, source, real})), null, 1));
console.log(icons.length, 'icons;', icons.filter((i) => !i.real).map((i) => i.id).join(','));
