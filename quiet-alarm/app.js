{
const $ = s => document.querySelector(s), app = $('#app'), flow = $('#flow');
const KEY = 'quiet-alarm-1';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ymd = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const back = n => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d) };
const toDate = s => { const [y, m, d] = s.split('-'); return new Date(y, m - 1, d) };
const since = s => Math.round((toDate(ymd()) - toDate(s)) / 864e5);
const nice = s => { const [, m, d] = s.split('-'); return +d + '.' + +m };

/* ---------- saved state: written after every single answer ---------- */
const V = [1, 3, 5, 7, 9]; // the five difficulty / loudness levels, kept on a 0-10 scale
const near = r => V.reduce((a, v, i) => Math.abs(v - r) < Math.abs(V[a] - r) ? i : a, 0);
const fresh = () => ({ v: 1, t: 0, on: false, al: { n: '', c: COLORS[2] }, why: [], ladder: STEPS.map(([id, x, r]) => ({ id, x, r, ok: 0 })), days: {}, les: 0, talks: 0, climbs: [], sos: [], labs: [], weeks: [], prizes: [], ask: {}, help: [], pts: 0, spent: 0, log: [], own: [], eq: {}, lvl: 1, x2: 0, draft: null });
const load = j => { const s = { ...fresh(), ...j }; if (!j.log) s.log = (j.climbs || []).map(c => ({ d: c.d, x: s.ladder.find(l => l.id === c.id)?.x || 'אתגר', c: 20 })); if (!j.lvl) s.lvl = 1 + Math.floor(s.pts / 100); return s };
let S = fresh(), local = true, cloud = false;
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j) S = load(j) } catch { local = false }
let remote = null, pushT = 0;
const send = () => { clearTimeout(pushT); pushT = 0; remote?.set({ t: S.t, json: JSON.stringify(S) }).then(() => cloud = true, () => cloud = false) };
const save = () => {
  S.t = Date.now(); if (S.log.length > 1500) S.log = S.log.slice(-1500);
  for (const k of ['climbs', 'sos', 'labs']) if (S[k].length > 400) S[k] = S[k].slice(-400);
  try { localStorage.setItem(KEY, JSON.stringify(S)); local = true } catch { local = false }
  if (remote && !pushT) pushT = setTimeout(send, 1200);
};
const today = () => S.days[ymd()] ??= {};
const T = s => esc(String(s).replaceAll('{A}', S.al.n || 'האזעקה'));
const coins = () => S.pts - S.spent;
const has = id => S.own.includes(id);
const say = m => { const t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(say.t); say.t = setTimeout(() => t.className = '', 2600) };

/* ---------- successes, coins, levels ---------- */
let gifts = [];
// Every success is logged for its day. `once` pays coins only the first time that day.
const win = (x, c, once) => {
  const d = today(); if (once) { if (d['p_' + once]) c = 0; d['p_' + once] = 1 }
  S.log.push({ d: ymd(), x, c }); d.s = (d.s || 0) + 1; S.pts += c;
  while (S.lvl < 1 + Math.floor(S.pts / 100)) {
    S.lvl++; const free = SHOP.filter(i => i.k !== 'card' && i.p <= 80 && !has(i.id)), g = free[Math.floor(Math.random() * free.length)];
    if (g) { S.own.push(g.id); gifts.push(g) } else { S.pts += 30; gifts.push(null) }
  }
  save(); return c;
};

/* ---------- drawings ---------- */
const I = { back: 'M9 5l7 7-7 7', coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.500a4.500 4.500 0 0 0-4.500 4.500', bag: 'M6 9h12l1 12H5zM9 9V6a3 3 0 0 1 6 0v3', star: 'M12 2l3 7 7 .6-5.300 4.700 1.600 7.200L12 17.700 5.700 21.500l1.600-7.200L2 9.600 9 9z', ok: 'M4 13l5 5L20 6', x: 'M6 6l12 12M18 6L6 18' };
const ic = (k, f) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" ${f ? 'style="fill:currentColor"' : ''}><path d="${I[k]}"/></svg>`;
const K = '#2b3a55';
// Clothes from the shop, drawn on the same 100x100 body.
const WEAR = {
  cap: '<path d="M22 36q4-24 30-24t27 24z" fill="#ff6b6b"/><path d="M70 31q22 0 25 8-14 3-29-1z" fill="#e14b4b"/>',
  glasses: `<path d="M27 47h20v7a10 10 0 0 1-20 0zM53 47h20v7a10 10 0 0 1-20 0zM46 49h8" fill="${K}" stroke="${K}" stroke-width="3"/><path d="M31 50l6 7M57 50l6 7" stroke="#fff" stroke-width="2.500" opacity=".7"/>`,
  phones: '<path d="M16 58V48a34 34 0 0 1 68 0v10" fill="none" stroke="#7a5cff" stroke-width="6"/><rect x="8" y="50" width="14" height="22" rx="7" fill="#5b3fe0"/><rect x="78" y="50" width="14" height="22" rx="7" fill="#5b3fe0"/>',
  crown: '<path d="M28 30l-4-24 15 11L50 2l11 15L76 6l-4 24z" fill="#ffd23f"/><circle cx="50" cy="22" r="4" fill="#ff6b6b"/><path d="M28 30h44" stroke="#e0a800" stroke-width="5"/>',
  scarf: '<path d="M20 78q30 18 60 0l2 9q-32 18-64 0z" fill="#ff8a3d"/><path d="M66 86l8 18-11 2-6-17z" fill="#e8702a"/>',
  cape: '<path d="M24 40Q-2 80 4 104q46-14 92 0 6-24-20-64z" fill="#e8455f"/>'
};
const pal = (mood = 1, w = 200, c = S.al.c, eq = S.eq) => {
  const e = mood === 0 ? `<path d="M32 55q6 5 12 0M56 55q6 5 12 0" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>` : [38, 62].map(x => `<ellipse cx="${x}" cy="53" rx="7.500" ry="9" fill="${K}"/><circle cx="${x + 2.5}" cy="49.500" r="3" fill="#fff"/><circle cx="${x - 2}" cy="57" r="1.500" fill="#fff"/>`).join('');
  const m = mood === 2 ? `<path d="M40 66h20q-1 12-10 12t-10-12z" fill="${K}"/><path d="M44 74q6-4 12 0-3 4-6 4t-6-4z" fill="#ff8fa3"/>` : `<path d="M42 67q8 7 16 0" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`;
  return `<svg class="pal m${mood}" viewBox="-8 -4 116 116" width="${w}" height="${w}" aria-hidden="true"><ellipse cx="50" cy="106" rx="30" ry="5" fill="${K}" opacity=".15"/><g class="body">${eq.back ? WEAR[eq.back] : ''}<path d="M36 90v10M64 90v10" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M17 66q-12 2-13-10M83 66q12 2 13-10" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/><circle cx="27" cy="25" r="10" fill="${c}"/><circle cx="73" cy="25" r="10" fill="${c}"/><circle cx="27" cy="25" r="10" fill="#000" opacity=".12"/><circle cx="73" cy="25" r="10" fill="#000" opacity=".12"/><rect x="14" y="20" width="72" height="74" rx="35" fill="${c}"/><ellipse cx="38" cy="30" rx="12" ry="5" fill="#fff" opacity=".5" transform="rotate(-20 38 30)"/><ellipse cx="26" cy="66" rx="6" ry="4" fill="#ff7b93" opacity=".55"/><ellipse cx="74" cy="66" rx="6" ry="4" fill="#ff7b93" opacity=".55"/>${e}${m}${eq.neck ? WEAR[eq.neck] : ''}${eq.face ? WEAR[eq.face] : ''}${eq.head ? WEAR[eq.head] : ''}</g></svg>`;
};
const WORLD = {
  meadow: ['#8fdcff', '#e6f9ff', '#8ddb6d', '#6cc750', '<circle cx="320" cy="90" r="34" fill="#ffe27a"/><g fill="#fff"><ellipse cx="80" cy="130" rx="42" ry="17"/><ellipse cx="108" cy="118" rx="28" ry="18"/><ellipse cx="290" cy="210" rx="36" ry="13"/></g>'],
  beach: ['#6fd3f5', '#fff1cf', '#ffe09a', '#f7cb6b', '<circle cx="80" cy="110" r="36" fill="#fff3b0"/><path d="M-900 470h2200v110H-900z" fill="#38b6d8"/><path d="M-900 500h2200" stroke="#fff" stroke-width="5" stroke-dasharray="60 40" opacity=".7"/>'],
  snow: ['#a9d8ff', '#f4fbff', '#ffffff', '#dfeefb', '<path d="M-900 560L-600 300l200 200 190-240L20 480l130-210 180 240 170-200 300 250z" fill="#c4e0f7"/><g fill="#fff"><circle cx="60" cy="140" r="5"/><circle cx="150" cy="90" r="4"/><circle cx="250" cy="170" r="6"/><circle cx="340" cy="110" r="4"/><circle cx="110" cy="250" r="5"/><circle cx="310" cy="280" r="5"/></g>'],
  space: ['#6a7bff', '#c9b8ff', '#ffb4d9', '#ff94c8', '<circle cx="310" cy="130" r="38" fill="#ffd98a"/><ellipse cx="310" cy="132" rx="62" ry="11" fill="none" stroke="#fff" stroke-width="5"/><g fill="#fff"><circle cx="60" cy="110" r="4"/><circle cx="140" cy="180" r="3"/><circle cx="200" cy="80" r="4"/><circle cx="90" cy="270" r="3"/><circle cx="260" cy="260" r="3"/></g>']
};
const world = (id = S.eq.world) => { const w = WORLD[id] || WORLD.meadow; return `<svg class="bg" viewBox="0 0 400 780" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${w[0]}"/><stop offset=".75" stop-color="${w[1]}"/></linearGradient></defs><path d="M-900-600h2200v1400H-900z" fill="url(#sky)"/>${w[4]}<path d="M-900 560Q-300 490 200 545t1100-10v300H-900z" fill="${w[2]}"/><path d="M-900 650q700-50 1100-10t1100-20v220H-900z" fill="${w[3]}"/></svg>` };
const FACE = ['M12 29Q20 20 28 29', 'M13 28Q20 24 27 28', 'M13 26H27', 'M12 24Q20 30 28 24', 'M11 23Q20 36 29 23'];
const FC = ['#ffb3a7', '#ffd0a1', '#ffe58f', '#c9eda0', '#93dfa4'];
const face = i => `<svg viewBox="0 0 40 40" width="46" height="46" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="${FC[i]}"/><circle cx="14" cy="16" r="2.600" fill="${K}"/><circle cx="26" cy="16" r="2.600" fill="${K}"/><path d="${FACE[i]}" fill="none" stroke="${K}" stroke-width="2.800" stroke-linecap="round"/></svg>`;
const coin = n => `<bdi class="coin">${ic('coin')}${n}</bdi>`;

/* ---------- shop ---------- */
const SHOP = [
  { id: 'surf', k: 'game', n: 'גולש הגלים', s: 'גולשים על הדחף עד שהוא משתנה', p: 60 },
  { id: 'clouds', k: 'game', n: 'ענני מחשבות', s: 'נותנים למחשבות לעבור', p: 60 },
  { id: 'voices', k: 'game', n: 'קולות מצחיקים', s: 'אומרים את הדאגה בקול של ברווז', p: 40 },
  { id: 'x2', k: 'card', n: 'קלף כפול', s: 'האתגר הבא שווה פי שניים', p: 15 },
  { id: 'cap', k: 'head', n: 'כובע', p: 40 }, { id: 'glasses', k: 'face', n: 'משקפי שמש', p: 60 }, { id: 'scarf', k: 'neck', n: 'צעיף', p: 50 }, { id: 'phones', k: 'head', n: 'אוזניות', p: 80 }, { id: 'cape', k: 'back', n: 'גלימת גיבור', p: 120 }, { id: 'crown', k: 'head', n: 'כתר', p: 200 },
  { id: 'beach', k: 'world', n: 'עולם הים', p: 80 }, { id: 'snow', k: 'world', n: 'עולם השלג', p: 120 }, { id: 'space', k: 'world', n: 'עולם החלל', p: 180 }
];
const item = i => {
  const own = has(i.id), on = S.eq[i.k] === i.id, m = coins() - i.p;
  const pic = WEAR[i.id] ? pal(1, 92, S.al.c, { [i.k]: i.id }) : WORLD[i.id] ? `<span class="wld">${world(i.id).replaceAll('sky', 'sky-' + i.id)}</span>` : `<span class="wld gm">${{ surf: '<svg viewBox="0 0 90 60"><path d="M0 40q22-34 45-8t45-4v32H0z" fill="#38b6d8"/><path d="M34 20l26 8" stroke="#ff8a3d" stroke-width="6" stroke-linecap="round"/><circle cx="46" cy="10" r="7" fill="#ffd23f"/></svg>', clouds: '<svg viewBox="0 0 90 60"><path d="M22 46a13 13 0 0 1 2-26 18 18 0 0 1 34-3 14 14 0 0 1 9 29z" fill="#fff"/></svg>', voices: '<svg viewBox="0 0 90 60"><circle cx="42" cy="28" r="19" fill="#ffd23f"/><path d="M57 24l20 4-20 8z" fill="#ff8a3d"/><circle cx="46" cy="22" r="3" fill="#2b3a55"/></svg>', x2: '<svg viewBox="0 0 90 60"><rect x="26" y="4" width="38" height="52" rx="8" fill="#7a5cff"/><text x="45" y="38" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" direction="ltr">x2</text></svg>' }[i.id]}</span>`;
  const btn = own ? (i.k === 'game' ? `<button data-a="go:${i.id}">לשחק</button>` : `<button data-a="wear:${i.id}" class="${on ? 'on' : ''}">${on ? 'להוריד' : 'לשים'}</button>`) : i.id === 'x2' && S.x2 ? '<span class="soft">מחכה לאתגר הבא</span>' : `<button data-a="buy:${i.id}" class="${m < 0 ? 'far' : 'yes'}">${coin(i.p)}</button>`;
  return `<div class="it">${pic}<b>${i.n}</b>${i.s ? `<small>${i.s}</small>` : ''}${btn}</div>`;
};

/* ---------- today's short plan ---------- */
const used = () => Object.keys(S.days).filter(d => d < ymd()).length; // days before today
const suggest = () => { const o = S.ladder.filter(l => l.ok < 3).sort((a, b) => a.r - b.r); return o[0] };
const weekDue = () => { const w = S.weeks.at(-1); return w ? since(w.d) >= 7 : used() >= 3 };
const plan = () => {
  const n = used(), d = S.days[ymd()] || {}, s = suggest(), P = [{ k: 'check', on: d.mood != null, b: S.al.n ? `היי! אני ${S.al.n}. איך היה היום?` : '', c: 5 }];
  const les = { k: 'lesson', on: d.les, b: 'יש לי משהו קטן להראות לך', c: 10 }, talk = { k: 'talk', on: d.talk, b: 'בוא נשחק. מדברים בקול!', c: 10 };
  if (d.week || weekDue()) P.push({ k: 'week', on: d.week, b: 'עבר שבוע! בוא נראה מה השתנה', c: 15 });
  else if (S.les < 24 && (n < 3 || n % 2 === 0)) P.push(les); else P.push(talk);
  if (n === 1 || n === 2) P.push(talk);
  if (n >= 2 && s) P.push({ k: 'climb:' + s.id, on: d.climb, b: 'אתגר קטן: ' + s.x, c: 20 });
  return P;
};

/* ---------- screens ---------- */
let scr = 'home', picked = null, wk = 0;
const head = (t, to = 'bag') => `<header><button class="rnd" data-a="to:${to}" aria-label="חזרה">${ic('back')}</button><h1 tabindex="-1">${t}</h1><button class="pill" data-a="to:shop" aria-label="החנות, ${coins()} מטבעות">${coin(coins())}</button></header>`;
const tile = (a, t, s, c) => `<button class="tile" data-a="${a}" style="background:${c}"><b>${t}</b>${s ? `<span>${s}</span>` : ''}</button>`;
const SCREENS = {
  home() {
    const P = plan(), nx = P.find(p => !p.on), n = (S.days[ymd()] || {}).s || 0;
    return `<div class="home">${world()}<div class="top"><button class="pill" data-a="to:shop" aria-label="החנות, ${coins()} מטבעות">${coin(coins())}</button><button class="pill lv" data-a="to:way" aria-label="רמה ${S.lvl}"><span>רמה ${S.lvl}</span><i><u style="width:${S.pts % 100}%"></u></i></button><button class="rnd" data-a="to:bag" aria-label="התיק שלי">${ic('bag')}</button></div>
    <div class="mid"><h1 class="bub" tabindex="-1">${nx ? T(nx.b) : n ? `זהו להיום! הצלחת ב-${n} דברים` : 'זהו להיום!'}</h1>${pal(nx ? 1 : 2, 230)}</div>
    <div class="bot"><div class="dots" role="img" aria-label="${P.filter(p => p.on).length} מתוך ${P.length}">${P.map(p => `<span class="${p.on ? 'on' : ''}">${ic('star', 1)}</span>`).join('')}</div>
    <button class="go" data-a="${nx ? nx.k : 'to:way'}">${nx ? (P[0].on ? 'ממשיכים' : 'מתחילים') : 'לראות את ההצלחות שלי'}</button>
    <div class="two"><button data-a="did">הצלחתי!</button><button data-a="sos">קשה לי עכשיו</button></div></div></div>`;
  },
  bag() {
    return `${head('התיק שלי', 'home')}<div class="tiles">${tile('to:way', 'ההצלחות שלי', '', '#ffe58f')}${tile('to:shop', 'החנות', '', '#ffc7de')}${tile('to:tool', 'הכלים שלי', '', '#b8e6ff')}${used() >= 2 || S.climbs.length ? tile('to:lad', 'האתגרים שלי', '', '#cdeeb0') : ''}${tile('to:team', 'מי עוזר לי', '', '#dccdff')}</div><p class="soft c">${local || cloud ? 'הכול נשמר לבד, גם באמצע.' : 'השמירה לא עובדת בדפדפן הזה. כדאי לבקש עזרה ממבוגר.'}</p><button class="txt" data-a="settings">הגדרות</button>`;
  },
  way() {
    const base = new Date(); base.setDate(base.getDate() - base.getDay() - wk * 7);
    const W = [...Array(7)].map((_, i) => { const d = new Date(base); d.setDate(d.getDate() + i); return ymd(d) }), cnt = d => S.days[d]?.s || S.log.filter(l => l.d === d).length;
    if (!W.includes(picked)) picked = W.includes(ymd()) ? ymd() : W[6];
    const L = S.log.filter(l => l.d === picked), sum = W.reduce((a, d) => a + cnt(d), 0), all = Object.values(S.days).reduce((a, d) => a + (d.s || 0), 0) || S.log.length, D = [...Array(14)].map((_, i) => S.days[back(13 - i)]?.loud);
    return `${head('ההצלחות שלי')}<section class="box"><div class="wk"><button class="rnd" data-a="wk:1" aria-label="שבוע קודם">${ic('back')}</button><b>${nice(W[0])} עד ${nice(W[6])}</b><button class="rnd flip" data-a="wk:-1" aria-label="שבוע הבא" ${wk ? '' : 'disabled'}>${ic('back')}</button></div>
    <div class="days">${W.map((d, i) => { const n = cnt(d); return `<button data-a="day:${d}" aria-pressed="${d === picked}" aria-label="יום ${'אבגדהוש'[i]}, ${n} הצלחות"><span class="col">${n > 6 ? `<em>${n}</em>` : ''}${ic('star', 1).repeat(Math.min(6, n))}</span><b>${'אבגדהוש'[i]}'</b></button>` }).join('')}</div>
    <p class="c">${sum ? `<b>${sum}</b> הצלחות השבוע, <b>${all}</b> בסך הכול` : 'כאן יופיעו הכוכבים שלך'}</p></section>
    <section class="box"><h2>${picked === ymd() ? 'היום' : nice(picked)}</h2>${L.length ? L.map(l => `<p class="li">${ic('star', 1)}<span>${T(l.x)}</span>${l.c ? `<bdi dir="ltr">+${l.c}</bdi>` : ''}</p>`).join('') : '<p class="soft">אין כאן כוכבים, וזה בסדר גמור.</p>'}</section>
    ${D.filter(v => v != null).length > 2 ? `<section class="box"><h2>${T('כמה {A} הפריע')}</h2><div class="cols" role="img" aria-label="שבועיים אחרונים">${D.map(v => `<i class="${v == null ? 'no' : ''}" style="height:${(v || 0) * 10}%"></i>`).join('')}</div><div class="row sp soft"><span>לפני שבועיים</span><span>היום</span></div></section>` : ''}`;
  },
  shop() {
    const g = (t, f) => `<h2>${t}</h2><div class="shop">${SHOP.filter(f).map(item).join('')}</div>`;
    return `${head('החנות', 'home')}${g('כלים שהם משחקים', i => i.k === 'game' || i.k === 'card')}${g('לדמות שלי', i => WEAR[i.id])}${g('עולמות', i => WORLD[i.id])}
    <h2>הפתעות מהבית</h2><p class="soft">מסכמים עם ההורים: סרט, גלידה, לבחור ארוחה.</p><div class="shop">${S.prizes.map((p, i) => `<div class="it"><b>${esc(p.x)}</b>${p.got ? `<span class="soft">קיבלתי ב-${nice(p.got)}</span>` : `<button data-a="prize:${i}" class="${coins() < p.p ? 'far' : 'yes'}">${coin(p.p)}</button><button class="txt" data-a="delprize:${i}">למחוק</button>`}</div>`).join('')}<button class="it add" data-a="newprize">להוסיף הפתעה</button></div>`;
  },
  tool() {
    const G = SHOP.filter(i => i.k === 'game' && has(i.id));
    return `${head('הכלים שלי')}<div class="tiles">${tile('sos', 'קשה לי עכשיו', '', '#ffd3c9')}${tile('delay', 'לחכות רגע', 'בא לך לנגב או לירוק?', '#b8e6ff')}${tile('wash', 'לשטוף ידיים?', '', '#cdeeb0')}${tile('breath', 'נשימה איטית', '', '#dccdff')}${G.map(i => tile('go:' + i.id, i.n, '', '#ffe58f')).join('')}${S.les >= 6 ? tile('sort', 'עובדה או אזעקה?', '', '#ffc7de') : ''}${S.les >= 3 ? tile('labs', 'ניסויים', '', '#fff') : ''}${S.les ? tile('book', 'מה למדתי', '', '#fff') : ''}</div>`;
  },
  lad() {
    const o = [...S.ladder].sort((a, b) => a.r - b.r), now = o.filter(l => l.ok < 3), mine = o.filter(l => l.ok >= 3), c = l => `<button class="stp" data-a="step:${l.id}"><span>${T(l.x)}</span><span class="st" aria-label="${Math.min(3, l.ok)} מתוך 3">${[0, 1, 2].map(i => `<i class="${i < l.ok ? 'on' : ''}">${ic('star', 1)}</i>`).join('')}</span></button>`;
    return `${head('האתגרים שלי')}<p>בוחרים אחד. אחרי 3 פעמים הוא שלך.</p>${now.slice(0, 3).map(c).join('') || '<p class="box">כל האתגרים שלך!</p>'}${now.length > 3 ? `<details><summary>בהמשך (${now.length - 3})</summary>${now.slice(3).map(c).join('')}</details>` : ''}${mine.length ? `<details><summary>כבר שלי (${mine.length})</summary>${mine.map(c).join('')}</details>` : ''}<button data-a="newstep">להמציא אתגר</button>`;
  },
  team() {
    return `${head('מי עוזר לי')}<p>אני עוזר לך להתאמן. אנשים אמיתיים עוזרים עוד יותר.</p>
    <details><summary>המשפחה שלי</summary><p>מה יעזור לך? סמן ותראה להם.</p>${HELPERS.map((h, i) => `<label class="ck"><input type="checkbox" data-c="help:${i}" ${S.help.includes(i) ? 'checked' : ''}><span>${h}</span></label>`).join('')}</details>
    ${TEAM.map((t, i) => `<details><summary>${t[0]}</summary><p>${t[2]}</p><b>מה בא לך לשאול?</b>${t[3].map((q, j) => `<label class="ck"><input type="checkbox" data-c="ask:${i}-${j}" ${S.ask[i + '-' + j] ? 'checked' : ''}><span>${q}</span></label>`).join('')}</details>`).join('')}
    <button data-a="report">הדף שלי לפגישה</button>
    <section class="box"><h2>מתי מספרים למבוגר עוד היום?</h2><p>כשקשה לאכול או לשתות, כשכואב לבלוע, כשנחנקים או משתעלים בבליעה, או כשהכול נהיה קשה מאוד פתאום.</p><p>יש מחשבות לפגוע בעצמך? מספרים למבוגר עכשיו. אפשר גם לדבר עם ער"ן, בלי להגיד שם: <a href="tel:1201"><b>1201</b></a>. בסכנה או כשקשה לנשום: <a href="tel:101"><b>101</b></a>.</p><p class="soft">האפליקציה לא שולחת הודעות לאף אחד. צריך לספר בעצמך.</p></section>`;
  }
};
const draw = top => { app.className = 's-' + scr; app.innerHTML = S.on ? SCREENS[scr]() : ''; if (top) { scrollTo(0, 0); app.querySelector('h1')?.focus({ preventScroll: true }) } };

/* ---------- one question per screen ---------- */
let F = null, tick = 0;
const stop = () => { clearInterval(tick); tick = 0 };
// k = a name under which an unfinished flow is kept and later resumed on the same day
const open = (steps, x = {}, k) => {
  F = { steps, i: 0, x, k }; const d = S.draft; if (k && d?.k === k && d.d === ymd() && d.i < steps.length) { F.i = d.i; F.x = { ...x, ...d.x } }
  flow.hidden = false; app.inert = true; show();
};
const close = () => { stop(); F = null; flow.hidden = true; flow.innerHTML = ''; app.inert = false; draw() };
const done = () => { if (S.draft?.k === F.k) S.draft = null; F.fin = 1 }; // called by the step that pays, before win()
const show = () => {
  stop(); F.need = null; F.after = null; const v = F.steps[F.i](F.x), n = F.steps.length;
  flow.innerHTML = `<div class="wrap"><div class="row"><button class="rnd" data-a="${F.i && !F.fin && !F.once ? 'prev' : 'close'}" aria-label="${F.i && !F.fin && !F.once ? 'חזרה' : 'לסגור'}" ${S.on || F.i ? '' : 'style="visibility:hidden"'}>${ic(F.i && !F.fin && !F.once ? 'back' : 'x')}</button><span class="bar"><i style="width:${(F.i + 1) / n * 100}%"></i></span></div>${v}</div>`;
  flow.scrollTop = 0; const h = flow.querySelector('h1,h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } F.after?.();
};
const next = () => {
  if (!F) return; if (++F.i >= F.steps.length) { if (gifts.length) return gift(); return close() }
  if (F.k && !F.fin) { S.draft = { k: F.k, d: ymd(), i: F.i, x: F.x }; save() } show();
};
const gift = () => { const g = gifts.shift(); F = { steps: [() => `<div class="cen"><h1>עלית לרמה ${S.lvl}!</h1>${pal(2, 200, S.al.c, g && WEAR[g.id] ? { [g.k]: g.id } : S.eq)}<p class="big">${g ? `קיבלת מתנה: ${g.n}` : 'קיבלת 30 מטבעות'}</p>${g ? '<p>היא מחכה לך בחנות.</p>' : ''}</div>${end('יש!')}`], i: 0, x: {}, fin: 1 }; show() };
const end = (t = 'הלאה', dis = false, a = 'next') => `<div class="end"><button class="go" data-a="${a}" ${dis ? 'disabled' : ''}>${t}</button></div>`;
const opts = (k, arr, cls = '', v = x => T(x)) => `<div class="opts ${cls}">${arr.map((c, i) => `<button data-a="pick:${k}:${i}" aria-pressed="${F.x[k] === i}">${v(c, i)}</button>`).join('')}</div>`;
const ask = (h, k, arr, cls, v) => () => `<h1>${T(h)}</h1>${opts(k, arr, cls, v)}`; // tapping an answer moves on
const LV = ['בכלל לא', 'קצת', 'בינוני', 'הרבה', 'ממש הרבה'], HARD = ['קל', 'די קל', 'בינוני', 'קשה', 'ממש קשה'];
const lev = (h, k, w = LV) => ask(h, k, w, 'faces', (t, i) => face(4 - i) + `<span>${t}</span>`);
const need = (...k) => { F.need = k; return !k.every(q => F.x[q] != null && F.x[q] !== '') };
const refresh = () => { if (F.need) { const g = flow.querySelector('.go'); if (g) g.disabled = !F.need.every(q => F.x[q] != null && F.x[q] !== '') } };
const yay = (t, p, c) => `<div class="cen">${pal(2, 200)}<h1>${T(t)}</h1><p>${T(p)}</p>${c ? `<p class="big">${coin('+' + c)}</p>` : ''}</div>${end('יופי')}`;
const card = (t, b = 'הלאה', m = 1) => () => `<div class="cen">${pal(m, 150)}<p class="say">${T(t)}</p></div>${end(b)}`;
const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const unlock = () => { const g = flow.querySelector('.go'); if (g) g.disabled = false };
const timer = (sec, fn) => { const e = Date.now() + sec * 1e3, f = () => { const l = Math.max(0, Math.ceil((e - Date.now()) / 1e3)), c = $('.clock'); if (c) c.textContent = clock(l); if (!l) { stop(); fn?.() } }; tick = setInterval(f, 250); f() };

const ONB = [
  () => `<div class="cen">${pal(1, 230)}<h1>היי!</h1><p class="say">אני שומר עליך. לפעמים אני מצפצף סתם, בעיקר על הפה. בוא נתאמן ביחד, כמה דקות ביום.</p></div>${end('בוא')}`,
  x => `<div class="cen" id="pv">${pal(1, 150)}</div><h1>איך תקרא לי?</h1><div class="opts">${NAMES.map(n => `<button data-a="name:${n}">${n}</button>`).join('')}</div><input type="text" id="n" data-f="n" maxlength="14" placeholder="או שם אחר" aria-label="שם אחר" value="${esc(x.n || '')}">${end('זה השם', need('n'))}`,
  x => `<div class="cen">${pal(2, 190)}</div><h1>${esc(x.n)}! ואיזה צבע?</h1><div class="clr">${COLORS.map((c, i) => `<button data-a="color:${i}" aria-label="צבע ${i + 1}" aria-pressed="${S.al.c === c}" style="background:${c}"></button>`).join('')}</div>${end('מתחילים', false, 'start')}`
];

const DID = ['עניתי בקול', 'בלעתי והמשכתי', 'לא ניגבתי ולא בדקתי', 'חיכיתי לפני ששטפתי ידיים', 'דיברתי עם מישהו', 'משהו אחר'];
const SILLY = ['ברווז', 'רובוט', 'זמר אופרה', 'קריין כדורגל', 'ענק ישנוני', 'חייזר'];
const FLOWS = {
  check() {
    const eat = used() % 3 === 0;
    open([ask('איך היה לך היום?', 'mood', ['ממש לא טוב', 'לא משהו', 'ככה ככה', 'טוב', 'מעולה'], 'faces', (t, i) => face(i) + `<span>${t}</span>`), lev('כמה {A} הפריע היום?', 'loud'),
    ...(eat ? [ask('איך היה לאכול ולשתות?', 'eat', ['רגיל', 'קצת קשה', 'ממש קשה, או כואב'])] : []),
    x => {
      done(); Object.assign(today(), { mood: x.mood, loud: V[x.loud] }, x.eat != null && { eat: x.eat }); const c = win('סיפרתי איך היה היום', 5, 'check');
      return x.eat === 2 ? `<h1>את זה מספרים למבוגר עוד היום</h1><p class="say">תראה להורה את המסך ותגיד: "היה לי ממש קשה לאכול או לשתות". כדאי שגם רופא יבדוק.</p>${end('אני הולך לספר')}` : yay('תודה שסיפרת', x.mood < 2 ? 'יש ימים כאלה. אני איתך.' : x.loud > 2 ? 'יום רועש. נבחר היום משהו קל.' : 'כיף לשמוע.', c);
    }], {}, 'check');
  },
  lesson(i = S.les, again) {
    const l = CAMPS[Math.floor(i / 3)].l[i % 3];
    open([...l[1].split('\n\n').map((t, j) => () => `<div class="cen">${pal(j % 2 ? 2 : 1, 130)}${j ? '' : `<h1>${T(l[0])}</h1>`}<p class="say">${T(t)}</p></div>${end('הלאה')}`),
    x => { x.ok = l[4]; x.why = l[5]; return `<h1>${T(l[2])}</h1>${opts('q', l[3])}<p class="box" id="fb" aria-live="polite" hidden></p>${end('הלאה', true)}` },
    () => { done(); let c = 0; if (!again) { S.les++; today().les = 1; c = win('למדתי: ' + l[0], 10, 'les') } return yay(S.les === 24 && !again ? 'סיימת את כל השיעורים!' : 'עכשיו אתה יודע', again ? 'טוב להיזכר.' : 'עוד צעד קטן.', c) }], {}, again ? '' : 'lesson' + i);
  },
  talk() {
    const kind = S.talks % 3, lv = Math.min(3, Math.floor(S.talks / 6));
    const tip = ['אפשר לשתות לגימה לפני שמתחילים.', 'היום מתחילים בלי מים.', 'היום עונים במשפט שלם.', 'היום משחקים מול מישהו, או מול מראה.'][lv];
    const fin = x => { done(); S.talks++; today().talk = 1; return yay('הקול שלך עבד!', 'דיברת עם הפה בדיוק כמו שהוא.', win(kind ? 'דיברתי בקול במשחק' : `עניתי בקול על ${x.v || 0} שאלות`, 10, 'talk')) };
    const go = t => card(t + '\n\nבולעים פעם אחת רגיל, ומדברים. ' + tip, 'מוכן');
    const mix = a => [...a].sort(() => Math.random() - .5);
    if (kind === 0) open([go('אני שואל, אתה עונה בקול.'), ...mix(QUESTIONS).slice(0, 5).map(t => () => { F.once = 1; return `<div class="cen">${pal(2, 120)}<p class="say big">${t}</p></div><div class="end"><button class="go" data-a="ans:1">עניתי בקול</button><button data-a="ans:0">הפעם לא יצא</button></div>` }), fin]);
    else if (kind === 1) open([go('קוראים סיפור קצר בקול.'), () => `<p class="say">${STORIES[Math.floor(S.talks / 3) % STORIES.length]}</p>${end('קראתי')}`, card('מה קרה אחר כך? תמציא סוף ותספר בקול.', 'סיפרתי', 2), fin]);
    else open([go('שוברי שיניים! לאט, רגיל, מהר.'), ...mix(TWISTERS).slice(0, 3).map(t => () => `<div class="cen">${pal(2, 120)}<p class="say big">${t}</p></div>${end('אמרתי')}`), fin]);
  },
  climb(id) {
    const l = S.ladder.find(a => a.id === id); if (!l) return;
    open([() => `<div class="cen">${pal(1, 150)}<p class="say big">${T(l.x)}</p></div>${end('אני מנסה')}<button class="txt" data-a="easier:${id}">קשה לי מדי היום</button>`,
    ask('עם מי?', 'who', WHO), lev('כמה זה מרגיש קשה?', 'r0', HARD), ask('מה {A} אומר שיקרה?', 'fear', FEARS),
    () => { F.after = () => { const s = Date.now(); tick = setInterval(() => { const c = $('.clock'); if (c) c.textContent = clock(Math.floor((Date.now() - s) / 1e3)) }, 500) }; return `<div class="cen">${pal(2, 130)}<p class="say big">${T(l.x)}</p><p>בלי להחזיק רוק, לנגב או לבדוק. אם יש תחושה, היא באה איתנו.</p><p class="clock">0:00</p></div>${end('עשיתי!')}` },
    lev('כמה קשה היה בסוף?', 'r1', HARD), x => ask(`ומה ש-{A} אמר, קרה?`, 'real', ['לא', 'קצת', 'כן'])(), ask('הצלחת בלי להחזיק, לנגב או לבדוק?', 'kept', ['כן', 'חלק מהזמן', 'הפעם לא']),
    x => {
      done(); if (x.kept === 0) l.ok++; S.climbs.push({ d: ymd(), id, who: x.who, fear: x.fear, r0: V[x.r0], r1: V[x.r1], real: x.real, kept: x.kept }); today().climb = 1;
      const pay = S.climbs.filter(c => c.d === ymd()).length <= 4 ? 20 : 0, c = win(x.kept === 2 ? 'ניסיתי: ' + l.x : l.x, pay * (S.x2 ? 2 : 1)); S.x2 = 0; save();
      return yay(l.ok === 3 && x.kept === 0 ? 'האתגר הזה שלך!' : 'איזה אומץ!', l.ok >= 3 ? 'אפשר לעבור לאתגר הבא.' : x.kept === 2 ? 'לנסות זה האימון. בפעם הבאה אפשר קצר יותר.' : x.real === 0 ? '{A} אמר שיקרה משהו, וזה לא קרה.' : x.r1 < x.r0 ? 'בסוף זה היה קל יותר מאשר בהתחלה.' : 'היה קשה, ועשית את זה בכל זאת.', c);
    }], {}, 'climb' + id);
  },
  step(id) { const l = S.ladder.find(a => a.id === id); open([() => `<div class="cen">${pal(1, 130)}<p class="say big">${T(l.x)}</p><p class="soft">${HARD[near(l.r)]}</p></div><div class="end"><button class="go" data-a="climb:${id}">לנסות עכשיו</button><button data-a="rerate:${id}">לשנות כמה זה קשה</button><button class="txt" data-a="delstep:${id}">להוריד מהרשימה</button></div>`]) },
  newstep() { open([x => `<h1>מה האתגר?</h1><textarea id="sx" data-f="x" rows="3" maxlength="100" placeholder="למשל: להזמין לבד פלאפל" aria-label="האתגר">${esc(x.x || '')}</textarea>${end('הלאה', need('x'))}`, lev('כמה זה קשה?', 'r', HARD), x => { F.fin = 1; S.ladder.push({ id: 'u' + Date.now(), x: x.x.trim(), r: V[x.r], ok: 0 }); save(); return yay('נוסף!', 'הוא מחכה לך באתגרים.') }]) },
  newprize() { open([x => `<h1>איזו הפתעה?</h1><p>מסכמים עליה עם ההורים.</p><input type="text" id="px" data-f="x" maxlength="50" aria-label="ההפתעה" placeholder="למשל: סרט עם אבא" value="${esc(x.x || '')}">${end('הלאה', need('x'))}`, ask('כמה מטבעות?', 'p', ['100', '250', '500', '1000']), x => { F.fin = 1; S.prizes.push({ x: x.x.trim(), p: [100, 250, 500, 1000][x.p] }); save(); return yay('נוסף לחנות', 'עכשיו אוספים.') }]) },
  did() { open([ask('במה הצלחת?', 'w', DID), x => x.w === 5 ? `<h1>מה הצליח?</h1><input type="text" id="dx" data-f="x" maxlength="80" aria-label="מה הצליח" value="${esc(x.x || '')}">${end('לשמור', need('x'))}` : lev('כמה זה היה קשה?', 'h', HARD)(), x => { done(); const d = today(); d.did = (d.did || 0) + 1; return yay('כל הכבוד!', 'שמרתי לך כוכב.', win(x.w === 5 ? x.x.trim() : DID[x.w], d.did <= 6 ? 5 : 0)) }]) },
  sos() {
    const n = S.sos.filter(s => s.d === ymd()).length;
    open([() => `<div class="cen">${pal(1, 170)}<h1>אני כאן</h1><p class="say">${T(n >= 4 ? 'כבר עשינו את זה היום כמה פעמים, ואתה מכיר את הדרך. רוצה לנסות הפעם לבד, בלי הטלפון?' : 'זה {A} שמצפצף. לא נעים, וזה עובר ומשתנה.')}</p></div>${end('בוא')}`, lev('כמה זה חזק?', 'a'), ask('תגיד לו בקול:', 't', TALKBACK), card('עכשיו בולעים פעם אחת, רגיל. ואומרים משהו בקול, אפילו רק "טוב".\n\nלא צריך לבדוק.', 'עשיתי'), lev('וכמה זה חזק עכשיו?', 'b'),
    x => { done(); S.sos.push({ d: ymd(), a: V[x.a], b: V[x.b] }); return yay('עשית את זה', 'ועכשיו חוזרים למה שעשית קודם.', win('{A} צפצף, ואני המשכתי', 5, 'sos')) }]);
  },
  wash() { open([() => `<h1>אחד מאלה נכון עכשיו?</h1><div class="opts">${WASHOK.map(w => `<button data-a="washyes">${w}</button>`).join('')}<button data-a="washno" class="yes">${T('לא, זה {A}')}</button></div>`]) },
  delay() {
    open([lev('כמה חזק בא לך?', 'a'), ask('כמה זמן נחכה?', 'm', ['דקה', '3 דקות', '5 דקות', '10 דקות']),
    x => { F.after = () => timer([60, 180, 300, 600][x.m], () => { unlock(); say('הגעת!') }); return `<div class="cen">${pal(1, 170)}<p class="clock"></p><p class="say">בינתיים עושים משהו אחר. רק להשאיר את המסך פתוח.</p></div>${end('חיכיתי', true)}<button class="txt" data-a="next">לא הספקתי עד הסוף</button>` },
    lev('וכמה בא לך עכשיו?', 'b'), x => { done(); return yay('חיכית!', x.b < x.a ? 'זה נחלש בלי שעשית מה שהוא רצה.' : 'זה עוד כאן, וגם אתה.', win('חיכיתי לפני שעשיתי מה ש-{A} רצה', 10, 'delay')) }]);
  },
  sort() {
    const Q = [['יש לי רוק בפה', 1, 'לכולם יש, כל הזמן.'], ['אם אבלע, משהו נורא יקרה', 0, 'זאת נבואה, לא משהו שראית.'], ['כולם מסתכלים לי על הפה', 0, 'אי אפשר לדעת מה כולם עושים.'], ['כשמדברים יוצאות לפעמים טיפות', 1, 'וזה קורה לכולם.'], ['אני חייב להיות בטוח שהפה נקי', 0, 'אף אחד לא בטוח לגמרי, וזה בסדר.'], ['לא נעים לי עכשיו', 1, 'הרגשות שלך אמיתיים.']].sort(() => Math.random() - .5).slice(0, 5);
    open([...Q.map(q => x => { x.ok = 1 - q[1]; x.why = q[2]; x.q = null; x.qok = 0; F.once = 1; return `<h1>עובדה או אזעקה?</h1><p class="say big">"${q[0]}"</p>${opts('q', ['עובדה', 'אזעקה'], 'duo')}<p class="box" id="fb" hidden aria-live="polite"></p>${end('הבא', true)}` }), () => { done(); return yay('בלש אמיתי', 'בפעם הבאה תשאל: עובדה או אזעקה?', win('שיחקתי עובדה או אזעקה', 5, 'sort')) }]);
  },
  breath() { open([() => { F.after = () => { const s = Date.now(); tick = setInterval(() => { const t = (Date.now() - s) / 1e3, c = t % 10, e = $('#br'); if (!e) return; e.textContent = t > 60 ? 'יפה מאוד' : c < 4 ? 'שואפים' : 'נושפים לאט'; $('#bc').setAttribute('r', c < 4 ? 40 + c / 4 * 45 : 85 - (c - 4) / 6 * 45); if (t > 60) stop() }, 50) }; return `<div class="cen"><svg viewBox="0 0 200 200" width="260" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="#e4f6ff"/><circle id="bc" cx="100" cy="100" r="40" fill="#5cc3f2"/></svg><h1 id="br">שואפים</h1></div>${end('סיום')}` }]) },
  labs() { open([() => `<h1>איזה ניסוי?</h1><div class="opts">${LABS.map(l => `<button data-a="lab:${l[0]}">${l[1]}</button>`).join('')}</div>`]) },
  lab(id) {
    const l = LABS.find(a => a[0] === id);
    open([card(l[2], 'הבנתי'), ask(l[3], 'g', l[4]), () => { if (l[6]) F.after = () => timer(l[6], unlock); return `<div class="cen">${pal(1, 130)}<p class="say">${l[6] ? T(l[2]) : 'עכשיו לבדוק באמת. אפשר לסגור ולחזור אחר כך.'}</p>${l[6] ? '<p class="clock"></p>' : ''}</div>${end('בדקתי', !!l[6])}` }, ask('מה קרה באמת?', 'r', l[4]),
    x => { done(); S.labs.push({ d: ymd(), id, g: x.g, r: x.r }); return yay(x.g === x.r ? 'ניחשת נכון!' : 'הפתעה!', l[5], win('עשיתי ניסוי: ' + l[1], 10, 'lab' + id)) }], {}, 'lab' + id);
  },
  book() { open([() => `<h1>מה למדתי</h1><div class="opts">${CAMPS.flatMap(c => c.l).slice(0, S.les).map((l, i) => `<button data-a="read:${i}">${T(l[0])}</button>`).join('')}</div>`]) },
  week() {
    const q = WEEK.map((w, i) => ask(w[0], 'w' + i, w[1]));
    open([...(S.why.length ? [] : [x => ask('מה הכי תרצה שיהיה קל יותר?', 'y', WHYS)()]), ...q, ask('היו לך השבוע מחשבות לפגוע בעצמך?', 'safe', ['לא', 'כן', 'לא רוצה לענות']),
    x => {
      done(); if (x.y != null) S.why = [x.y]; const a = [0, 1, 2, 3, 4].map(i => x['w' + i]), s = a.reduce((m, v) => m + v), p = S.weeks.at(-1); S.weeks.push({ d: ymd(), s, a }); today().week = 1; const c = win('סיימתי שבוע שלם', 15, 'week');
      if (x.safe) return `<h1>${x.safe === 1 ? 'טוב שסיפרת' : 'בסדר לא לענות כאן'}</h1><p class="say">${x.safe === 1 ? 'עכשיו הולכים להורה או למבוגר אחר ואומרים: "יש לי מחשבות לפגוע בעצמי, ואני צריך עזרה".' : 'אם יש משהו כזה, מספרים עוד היום למבוגר שסומכים עליו.'}\n\nאני לא יכול לספר במקומך. אפשר לדבר עם ער"ן בכל שעה, בלי להגיד שם. בסכנה מתקשרים ל-101.</p><div class="end"><a class="go" href="tel:1201">להתקשר ל-1201</a><button data-a="next">הבנתי</button></div>`;
      return yay(!p ? 'שבוע ראשון!' : s < p.s ? 'השבוע היה שקט יותר' : s === p.s ? 'כמו בשבוע שעבר' : 'היה שבוע רועש', (s >= 10 ? 'זה תופס עכשיו הרבה מקום. כדאי להראות להורים את "הדף שלי לפגישה" וללכת יחד למישהו שמבין בזה.' : 'נבדוק שוב בעוד שבוע.'), c);
    }], {}, 'week');
  },
  report() { open([() => `<h1>הדף שלי לפגישה</h1><pre class="box">${esc(report())}</pre>${end('להעתיק', false, 'copyrep')}`]) },
  settings() { open([() => `<h1>הגדרות</h1><label>השם של הדמות<input type="text" id="rn" maxlength="14" value="${esc(S.al.n)}"></label><button data-a="rename">לשמור שם</button><h2>מעבר לטלפון אחר</h2><button data-a="backup">להעתיק קוד גיבוי</button><label>להדביק קוד כאן<textarea id="bk" rows="2" autocomplete="off"></textarea></label><button data-a="restore">להחזיר מהקוד</button><button class="txt" data-a="wipe">למחוק הכול</button>`]) },

  /* ---------- games bought in the shop ---------- */
  surf() {
    if (!has('surf')) return;
    open([card('הדחף הוא גל. לא עוצרים אותו, גולשים עליו.\n\nמזיזים את האצבע ימינה ושמאלה ואוספים כוכבים.', 'לגלוש', 2),
    x => {
      F.after = () => {
        const c = $('#cv'), g = c.getContext('2d'), W = c.width = c.clientWidth * 2, H = c.height = c.clientHeight * 2, s = Date.now(); let px = W / 2, tx = px, st = []; x.n = 0;
        const mv = e => { tx = (e.clientX - c.getBoundingClientRect().left) * 2 }; c.onpointerdown = c.onpointermove = mv;
        const star = (X, Y) => { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 26, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(X + r * Math.cos(a), Y + r * Math.sin(a)) } g.fill() };
        tick = setInterval(() => {
          const t = (Date.now() - s) / 1e3, amp = H * (.05 + .13 * Math.sin(Math.min(1, t / 60) * Math.PI)), y = X => H * .62 + amp * Math.sin(X / W * 5 + t * 1.6);
          px += (tx - px) * .15; px = Math.max(50, Math.min(W - 50, px)); if (Math.random() < .035) st.push([60 + Math.random() * (W - 120), -30]);
          g.fillStyle = '#c9f0ff'; g.fillRect(0, 0, W, H); g.fillStyle = '#38b6d8'; g.beginPath(); g.moveTo(0, H); for (let X = 0; X <= W; X += 16) g.lineTo(X, y(X)); g.lineTo(W, H); g.fill();
          g.fillStyle = '#ffb800'; st = st.filter(o => { o[1] += H / 130; if (Math.abs(o[0] - px) < 62 && Math.abs(o[1] - y(px) + 60) < 70) { x.n++; return false } star(...o); return o[1] < y(o[0]) });
          const Y = y(px), a = Math.atan2(y(px + 30) - y(px - 30), 60); g.save(); g.translate(px, Y - 6); g.rotate(a); g.fillStyle = '#ff8a3d'; g.beginPath(); g.ellipse(0, 0, 74, 12, 0, 0, 7); g.fill(); g.fillStyle = S.al.c; g.beginPath(); g.arc(0, -52, 40, 0, 7); g.fill(); g.fillStyle = K; g.beginPath(); g.arc(-13, -58, 6, 0, 7); g.arc(13, -58, 6, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = K; g.beginPath(); g.arc(0, -46, 13, .3, 2.8); g.stroke(); g.restore();
          const e = $('#sc'); if (e) e.textContent = `${x.n} כוכבים, עוד ${Math.max(0, Math.ceil(60 - t))} שניות`; if (t >= 60) { stop(); next() }
        }, 30);
      }; return `<p class="c" id="sc"></p><canvas id="cv" aria-label="משחק גלישה"></canvas><button class="txt" data-a="next">לסיים</button>`
    }, x => { done(); return yay('גלשת עד החוף!', `אספת ${x.n} כוכבים. הגל עלה, ירד, ואתה נשארת.`, win('גלשתי על הגל', 5, 'surf')) }]);
  },
  clouds() {
    if (!has('clouds')) return; const Q = ['יש לי משהו בפה', 'אולי זה מגעיל', 'מה אם יסתכלו עליי', 'מה יש לאכול?', 'אני חייב לבדוק', 'איזה שיר נתקע לי', 'אולי נכנסה לי טיפה'];
    open([card('מחשבות הן כמו עננים. לא מגרשים אותן ולא רודפים אחריהן.\n\nנוגעים בענן, אומרים "מחשבה", ונותנים לו להמשיך.', 'להסתכל'),
    x => { F.after = () => { const s = Date.now(); x.n = 0; for (const b of flow.querySelectorAll('.cl')) b.onclick = () => { if (!b.dataset.on) { b.dataset.on = 1; x.n++; b.classList.add('seen') } }; tick = setInterval(() => { const t = (Date.now() - s) / 1e3; flow.querySelectorAll('.cl').forEach((b, i) => { b.style.left = -45 + (t - i * 5) * 11 + '%' }); if (t > 45) { stop(); next() } }, 40) }; return `<div class="skyb">${Q.map((q, i) => `<button class="cl" style="top:${6 + i * 37 % 78}%">${q}</button>`).join('')}</div><button class="txt" data-a="next">לסיים</button>` },
    x => { done(); return yay('כולם עברו', `שמת לב ל-${x.n} מחשבות, ולא היית צריך לעשות איתן כלום.`, win('נתתי למחשבות לעבור', 5, 'clouds')) }]);
  },
  voices() {
    if (!has('voices')) return; const v = [...SILLY].sort(() => Math.random() - .5).slice(0, 3), w = ['אוי ואבוי, יש לי משהו בפה!', 'חייבים לבדוק, חייבים לבדוק!', 'כולם מסתכלים לי על הפה!'];
    open([...v.map((s, i) => () => `<div class="cen">${pal(2, 130)}<h1>בקול של ${s}:</h1><p class="say big">"${w[i]}"</p></div>${end('אמרתי')}`), () => { done(); return yay('איזה הופעה!', 'אותה מחשבה, והיא כבר נשמעת פחות רצינית.', win('אמרתי דאגה בקול מצחיק', 5, 'voices')) }]);
  }
};
const report = () => {
  const d7 = [...Array(7)].map((_, i) => S.days[back(i)]).filter(Boolean), l = d7.map(d => d.loud).filter(v => v != null), w = S.weeks.at(-1), f = S.weeks[0], N = S.al.n, A = s => s.replaceAll('{A}', N);
  const c = S.climbs.filter(x => since(x.d) < 14), q = TEAM.flatMap((t, i) => t[3].filter((_, j) => S.ask[i + '-' + j]).map(x => '• ' + t[0] + ': ' + x)), out = ['תאריך: ' + nice(ymd()), 'השם שנתתי לאזעקה: ' + N];
  out.push(l.length ? `כמה זה הפריע השבוע, בממוצע: ${(l.reduce((a, b) => a + b) / l.length).toFixed(1)} מתוך 10 (ימים שסימנתי: ${l.length})` : 'עוד אין סימונים מהשבוע האחרון', `הצלחות השבוע: ${d7.reduce((a, d) => a + (d.s || 0), 0)}`);
  if (w) { out.push('', `סיכום שבועי אחרון (${nice(w.d)}): ${w.s} מתוך 20` + (f !== w ? `. בהתחלה (${nice(f.d)}): ${f.s}` : '')); w.a.forEach((v, i) => out.push('• ' + A(WEEK[i][0]) + ' ' + WEEK[i][1][v])) }
  const ea = d7.filter(d => d.eat > 0).length; if (ea) out.push(`ימים שהיה קשה לאכול או לשתות: ${ea}`);
  out.push('', `אתגרים בשבועיים האחרונים: ${c.length}`); c.slice(-6).forEach(x => out.push(`• ${S.ladder.find(a => a.id === x.id)?.x || 'אתגר שהוסר'}: קושי ${x.r0} לפני, ${x.r1} אחרי`));
  const hard = S.ladder.filter(a => a.ok < 3).sort((a, b) => b.r - a.r).slice(0, 3); if (hard.length) out.push('', 'הכי קשה לי עכשיו:', ...hard.map(a => '• ' + a.x));
  if (S.why.length) out.push('', 'מה חשוב לי:', ...S.why.map(i => '• ' + WHYS[i])); if (q.length) out.push('', 'רציתי לשאול:', ...q); if (S.help.length) out.push('', 'מה יעזור לי בבית:', ...S.help.map(i => '• ' + HELPERS[i]));
  out.push('', 'אלה סימונים שלי מהאפליקציה, לא אבחון.'); return out.join('\n');
};
const copy = (t, m) => (navigator.clipboard?.writeText(t) ?? Promise.reject()).then(() => say(m), () => { const r = document.createElement('textarea'); r.value = t; flow.querySelector('.wrap').append(r); r.select(); say('ההעתקה נחסמה. הטקסט מסומן למטה.') });

/* ---------- actions ---------- */
let wipeAsk = 0, lock = 0;
const ACT = {
  to(k) { scr = k; picked = null; wk = 0; draw(1) }, next, prev() { F.i--; show() }, close() { if (gifts.length) gift(); else close() },
  day(d) { picked = d; draw() }, wk(n) { wk = Math.max(0, wk + +n); picked = null; draw() },
  start() { S.al.n = F.x.n.trim(); S.on = true; save(); close(); scr = 'home'; draw(1); navigator.storage?.persist?.().catch(() => { }) },
  name(n) { F.x.n = n; $('#n').value = n; refresh() }, color(i) { S.al.c = COLORS[i]; show() },
  pick(k, i, b) {
    if (lock) return; i = +i; const x = F.x; if (k === 'q' && x.qok) return; x[k] = i; for (const o of b.parentNode.children) o.setAttribute('aria-pressed', o === b);
    if (k === 'q') { const ok = i === x.ok, fb = $('#fb'); fb.hidden = false; fb.innerHTML = ok ? 'נכון! ' + T(x.why) : 'כמעט. נסה תשובה אחרת.'; if (ok) { x.qok = 1; unlock() } return }
    lock = 1; setTimeout(() => { lock = 0; if (F?.x === x) next() }, 220);
  },
  read: i => FLOWS.lesson(+i, true), ans(v) { F.x.v = (F.x.v || 0) + +v; next() }, go: id => FLOWS[id](),
  easier(id) { const l = S.ladder.find(a => a.id === id); l.r = Math.min(9, l.r + 2); S.draft = null; save(); const s = suggest(); if (s && s.id !== id) FLOWS.climb(s.id); else { close(); say('בסדר גמור. אפשר גם מחר.') } },
  rerate(id) { open([lev('כמה זה קשה?', 'r', HARD), x => { S.ladder.find(a => a.id === id).r = V[x.r]; F.fin = 1; save(); return yay('שיניתי', 'האתגרים מסודרים מהקל לקשה.') }]) },
  washyes() { open([card('אז שוטפים פעם אחת, עם סבון, בערך 20 שניות. וזהו.', 'שטפתי')]) }, washno() { FLOWS.delay() },
  delstep(id) { S.ladder = S.ladder.filter(a => a.id !== id); save(); close() },
  buy(id) { const i = SHOP.find(a => a.id === id); if (has(id) || (id === 'x2' && S.x2)) return; if (coins() < i.p) return say(`חסרים עוד ${i.p - coins()} מטבעות`); S.spent += i.p; if (id === 'x2') S.x2 = 1; else { S.own.push(id); if (i.k !== 'game') S.eq[i.k] = id } save(); draw(); say(i.k === 'game' ? 'שלך! מחכה לך גם ב"הכלים שלי"' : 'שלך!') },
  wear(id) { const i = SHOP.find(a => a.id === id); if (S.eq[i.k] === id) delete S.eq[i.k]; else S.eq[i.k] = id; save(); draw() },
  prize(i) { const p = S.prizes[i]; if (p.got) return; if (coins() < p.p) return say(`חסרים עוד ${p.p - coins()} מטבעות`); p.got = ymd(); S.spent += p.p; save(); draw(); say('מגיע לך! תראה להורים.') }, delprize(i) { S.prizes.splice(i, 1); save(); draw() },
  copyrep: () => copy(report(), 'הועתק'), backup: () => copy(btoa(unescape(encodeURIComponent(JSON.stringify(S)))), 'הקוד הועתק. שמור אותו בהודעה לעצמך.'),
  restore() { try { const j = JSON.parse(decodeURIComponent(escape(atob($('#bk').value.trim())))); if (j.v !== 1 || !Array.isArray(j.ladder)) throw 0; S = load(j); save(); close(); say('הכול חזר') } catch { say('הקוד לא תקין') } },
  rename() { const n = $('#rn').value.trim(); if (n) { S.al.n = n; save(); close() } },
  wipe(...a) { const b = a.at(-1); if (!wipeAsk) { wipeAsk = 1; b.textContent = 'בטוח? לחיצה נוספת מוחקת הכול, ואי אפשר להחזיר'; return } wipeAsk = 0; S = fresh(); save(); close(); open(ONB) }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [k, ...a] = b.dataset.a.split(':'); if (k !== 'wipe') wipeAsk = 0; if (ACT[k]) ACT[k](...a, b); else FLOWS[k]?.(...a) });
document.addEventListener('input', e => { const k = e.target.dataset.f; if (k && F) { F.x[k] = e.target.value.trim() ? e.target.value : ''; refresh() } });
document.addEventListener('change', e => { const [k, v] = (e.target.dataset.c || '').split(':'); if (k === 'ask') S.ask[v] = e.target.checked; else if (k === 'help') S.help = e.target.checked ? [...S.help, +v] : S.help.filter(i => i !== +v); else return; save() });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && F && S.on) ACT.close() });
let day = ymd(); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (pushT) send() } else if (ymd() !== day) { day = ymd(); if (!F) draw() } });

/* ---------- start ---------- */
const boot = d => { if (SCREENS[d?.scr]) scr = d.scr; draw(); if (!S.on) open(ONB) };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ scr })); hot?.ready ? hot.ready(boot) : boot(hot?.data);
// Signed-in viewers also get a private copy that follows them between devices. The copy with more successes wins.
(async () => {
  if (!window.claude?.use) return;
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
  const id = await user.id(); if (!id) return;
  const doc = db.doc('data/users/' + id + '/state'), s = await doc.get(); if (s.metadata?.fromCache) return;
  if (s.exists) { const r = load(JSON.parse(s.data().json)); if (r.on && (!S.on || r.pts > S.pts || (r.pts === S.pts && r.t > S.t))) { S = r; try { localStorage.setItem(KEY, JSON.stringify(S)) } catch { } if (F?.steps === ONB) close(); else if (!F) draw() } }
  remote = doc; if (S.on) send();
})().catch(() => { });
}
