// 天竺鼠小百科・遊戲版《代班保母七日記》引擎。劇情、題目在 story.js；食物圖在 foods.js。
// 圖：img/sprites.json 列出有哪些圖（build_gp.py 產生），沒有的動作退回設定圖視角，沒有的道具／背景用文字代替。
// 聲音：snd/index.json 列出錄好的檔（snd/<id>.m4a），沒有的只顯示文字說明。
(() => {
'use strict';
const S = window.GP_STORY, F = window.GP_FOODS;
const $ = id => document.getElementById(id);
const SKEY = 'gpV2';
const ABORT = { abort: true };
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
};
// 進度 prog 兩種難度分開存（day＝接下來第幾天、days＝每天成績）；保母日記 cards 共用
const newProg = () => ({ day: 1, days: {} });
const defSave = () => ({ mode: 'nini', prog: { lulu: newProg(), nini: newProg() }, cards: {}, mute: false, cleared: false });
let save = (() => {
  try {
    const o = JSON.parse(ls.get(SKEY) || '{}'), s = Object.assign(defSave(), o);
    if (!o.prog && o.days) s.prog[s.mode] = { day: o.day || 1, days: o.days };   // 12/08 以前的存檔只有一份進度：歸到當時的難度
    delete s.day; delete s.days;
    return s;
  } catch (e) { return defSave(); }
})();
const PR = () => save.prog[save.mode];
const store = () => ls.set(SKEY, JSON.stringify(save));
let SPR = {}, SND = new Set();

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PN = id => (S.pigs[id] ? S.pigs[id].name : id);
const TG = () => S.modes[save.mode].pig;
const fill = s => String(s).replace(/\{T\}/g, PN(TG()));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = a => a[Math.random() * a.length | 0];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

// ---------- 流程控制：一次只等一件事；中途離開時把等待中的丟掉 ----------
let run = null, pend = null;
function hold() { return new Promise((res, rej) => { pend = { res, rej }; }); }
function release(v) { const p = pend; pend = null; if (p) p.res(v); }
function kill() {
  if (run) run.dead = true;
  const p = pend; pend = null; if (p) p.rej(ABORT);
  stopTyping(); ambOn = false; pigHandler = null;
  PH.classList.remove('on');   // 訊息輸入到一半被中斷也要收起來（不能等 sleep 醒來才收，會關到下一輪的手機）
}
function sleep(ms) { const tok = run; return new Promise(r => setTimeout(r, ms)).then(() => { if (!tok || tok !== run || tok.dead) throw ABORT; }); }

// ---------- 畫面 ----------
const STG = $('stage'), ACT = $('actors'), PROPS = $('props'), FX = $('fx');
const P = { box: $('panel'), name: $('pName'), text: $('pText'), opts: $('pOpts') };
const PH = $('phone'), PHL = $('phList');
function show(id) { document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id)); }

// 場景：Z＝體型 1.0 的天竺鼠側面身長占背景寬度的比例；depth＝越下面（越近）越大
const GEO = {
  cage: { Z: .5, depth: true, x: [14, 86], y: [50, 82], front: 82, label: '客廳的大籠子' },
  floor: { Z: .48, depth: true, x: [16, 84], y: [52, 82], front: 82, label: '客廳・放風區' },
  vet: { Z: .5, depth: false, x: [25, 75], y: [62, 80], front: 80, label: '特寵醫院・候診室' },
  hut: { Z: .85, depth: false, label: '晚上・小屋門口' },
};
const IDLE = ['front', 'side', 'q34', 'back', 'walk', 'eat', 'sniff', 'relax'];
const FB = { walk: 'side', eat: 'side', wheek: 'front', sleep: 'q34', pop: 'side', sploot: 'q34', freeze: 'side', grr: 'front', shy: 'front', sniff: 'side', pepper: 'side', relax: 'q34', sick: 'q34', towel: 'front', med: 'side', strut: 'side' };
const PROPTXT = { wheel: '🎡 滾輪', ball: '⚪ 滾球', cedar: '🪵 有香味的木屑', saltlick: '🧂 鹽磚', tunnel: '🕳️ 隧道', hut: '🏠 小屋', tile: '⬜ 大理石板', icebottle: '🧊 冰寶特瓶', bowl: '🥣 菜盤', cable: '🔌 電線', slipper: '🩴 拖鞋', pothos: '🪴 黃金葛', choc: '🍫 巧克力', sofa: '🛋️ 沙發底下的縫', box: '📦 紙箱' };
const PHOTO = { photo_1: '芭娜娜在高鐵上睡著了', photo_2: '芭娜娜在飯店吃草', photo_3: '芭娜娜看著窗外的夕陽' };
const CGTXT = { handover: '魯魯提著裝芭娜娜的提籠，站在門口交接', wheek: '四隻擠在籠子邊一起叫', fight: '小黃和小妮妮在小屋門口對峙', home: '魯魯抱著芭娜娜回到家' };
const RURU_HEAD = '<svg viewBox="20 2 60 60" aria-hidden="true"><circle cx="50" cy="32" r="27" fill="#fff8ec" stroke="#4a3424" stroke-width="5"/><text x="50" y="43" text-anchor="middle" font-family="\'Zen Maru Gothic\',sans-serif" font-weight="900" font-size="31" fill="#4a3424">魯</text></svg>';
const RURU_BODY = '<svg viewBox="0 0 100 172" style="height:120px" aria-hidden="true"><g fill="none" stroke="#e9d9bd" stroke-width="5" stroke-linecap="round"><path d="M50 60 Q51 88 50 116"/><path d="M50 116 Q42 138 33 162"/><path d="M50 116 Q58 138 67 162"/><path d="M50 76 Q36 92 26 106"/><path d="M50 76 Q66 64 80 50"/></g><circle cx="50" cy="32" r="27" fill="#fff8ec" stroke="#e9d9bd" stroke-width="5"/><text x="50" y="43" text-anchor="middle" font-family="\'Zen Maru Gothic\',sans-serif" font-weight="900" font-size="31" fill="#4a3424">魯</text></svg>';

let scene = 'cage', ambOn = false, ambT = 0, pigHandler = null;
const A = {};
function sprName(id, pose) {
  let p = pose;
  for (let k = 0; k < 4 && p; k++) { if (SPR[id + '_' + p]) return id + '_' + p; p = FB[p]; }
  return SPR[id + '_side'] ? id + '_side' : null;
}
function depth(y) { const g = GEO[scene] || GEO.cage; return g.depth ? clamp(.75 + .5 * (y - 40) / 45, .7, 1.2) : 1; }
function sizePct(name, y, z) { const g = GEO[scene] || GEO.cage; return SPR[name][0] / 1024 * (z || g.Z) * depth(y) * 100; }

function put(id, x, y, pose) {
  let a = A[id];
  if (!a) {
    const e = el('div', 'act breath'); const img = el('img'); img.alt = PN(id); img.draggable = false;
    e.appendChild(img); ACT.appendChild(e);
    a = A[id] = { id, el: e, img, x, y, pose: 'q34', lock: false, flip: false };
    img.addEventListener('click', ev => { ev.stopPropagation(); onPig(id); });
    e.addEventListener('click', ev => { if (ev.target === e) { ev.stopPropagation(); onPig(id); } });
  }
  a.flip = x > 56;
  a.x = x; a.y = y;
  setPose(id, pose || 'q34');
  return a;
}
function render(a) {
  const nm = sprName(a.id, a.pose);
  if (nm) {
    a.el.classList.remove('ph-pig'); a.img.style.display = '';
    a.el.style.width = sizePct(nm, a.y).toFixed(2) + '%'; a.el.style.height = '';
    if (a.img.dataset.n !== nm) { a.img.src = 'img/' + nm + '.webp'; a.img.dataset.n = nm; }
  } else {
    a.el.classList.add('ph-pig'); a.el.style.width = '20%'; a.el.style.height = '12%'; a.img.style.display = 'none';
    if (!a.el.querySelector('.lab')) a.el.appendChild(el('span', 'lab', PN(a.id)));
  }
  a.el.style.left = a.x + '%'; a.el.style.top = a.y + '%'; a.el.style.zIndex = Math.round(a.y * 10);
  a.el.classList.toggle('flip', a.flip);
}
function setPose(id, pose) { const a = A[id]; if (!a) return; a.pose = pose; a.lock = !IDLE.includes(pose); render(a); }
function anim(id, cls, ms) { const a = A[id]; if (!a) return; a.el.classList.remove(cls); void a.el.offsetWidth; a.el.classList.add(cls); setTimeout(() => a.el.classList.remove(cls), ms || 1000); }
function moveTo(id, x, y, spd, after) {
  const a = A[id]; if (!a) return 0;
  const t = Math.max(.35, Math.hypot(x - a.x, y - a.y) / (spd || 10));
  if (Math.abs(x - a.x) > .5) a.flip = x < a.x;
  a.el.style.transition = `left ${t}s linear, top ${t}s linear, width ${t}s linear`;
  a.x = x; a.y = y; setPose(id, 'walk'); a.busy = true;
  clearTimeout(a.mt);
  a.mt = setTimeout(() => { a.el.style.transition = ''; a.busy = false; if (a.pose === 'walk') setPose(id, after || 'q34'); }, t * 1000);
  return t;
}
function clearActors() { Object.keys(A).forEach(id => { clearTimeout(A[id].mt); A[id].el.remove(); delete A[id]; }); }
function clearProps() { PROPS.innerHTML = ''; moreHuts(); }
// 第三天補的兩間小屋：之後的籠子都在。放在最後面、不吃點擊，天竺鼠一定畫在前面
const HUTS = [[38, 51], [59, 50]];
function moreHuts() {
  if (scene !== 'cage' || !run || !(run.n > 3 || run.huts)) return;
  HUTS.forEach(([x, y]) => { const e = prop('hut', x, y, .68); e.style.zIndex = 2; e.style.pointerEvents = 'none'; });
}
function setBg(b) {
  scene = b; const bg = $('bg');
  clearActors(); clearProps(); FX.innerHTML = '';
  STG.querySelectorAll('.mood,#holdHint,.hand,.salt').forEach(e => e.remove());
  bg.innerHTML = '';
  if (SPR['bg_' + b]) { bg.className = ''; bg.style.backgroundImage = `url(img/bg_${b}.webp)`; }
  else { bg.style.backgroundImage = ''; bg.className = 'ph-' + b; bg.appendChild(el('div', 'bglab', GEO[b].label + '（背景還沒畫）')); }
  ambOn = !!GEO[b].x;
}
function prop(id, x, y, z, label) {
  let e;
  if (SPR[id]) {
    e = el('div', 'prop'); const img = el('img'); img.src = 'img/' + id + '.webp'; img.alt = PROPTXT[id] || id; img.draggable = false; img.style.width = '100%';
    e.appendChild(img); e.style.width = sizePct(id, y, z).toFixed(2) + '%';
  } else e = el('div', 'prop ph', label || PROPTXT[id] || id);
  e.style.left = x + '%'; e.style.top = y + '%'; e.style.zIndex = Math.round(y * 10);
  PROPS.appendChild(e); return e;
}
function hotspot(r) { const e = el('div', 'hot'); e.style.left = (r[0] - r[2] / 2) + '%'; e.style.top = (r[1] - r[3] / 2) + '%'; e.style.width = r[2] + '%'; e.style.height = r[3] + '%'; PROPS.appendChild(e); return e; }
function bubble(id, text, small, ms) {
  const a = A[id]; if (!a) return;
  let b = a.el.querySelector('.bub'); if (!b) { b = el('div', 'bub'); a.el.appendChild(b); }
  b.innerHTML = esc(text) + (small ? `<small>${esc(small)}</small>` : ''); b.style.marginBottom = '';
  clearTimeout(b.t); if (ms) b.t = setTimeout(() => b.remove(), ms);
}
function clearBubbles() { ACT.querySelectorAll('.bub').forEach(b => b.remove()); }
function fx(x, y, text) { const d = el('div', 'fxt', text); d.style.left = x + '%'; d.style.top = y + '%'; FX.appendChild(d); setTimeout(() => d.remove(), 1400); }
function toast(text, ms) { STG.querySelectorAll('.salt').forEach(e => e.remove()); const d = el('div', 'salt', text); STG.appendChild(d); setTimeout(() => d.remove(), ms || 2200); }
function headY(id) { const a = A[id]; return a ? a.y - 16 : 40; }
function showCg(name) {
  const c = $('cg');
  if (!name) { c.classList.remove('on'); c.innerHTML = ''; c.style.backgroundImage = ''; return; }
  c.classList.add('on'); c.innerHTML = '';
  if (SPR['cg_' + name]) c.style.backgroundImage = `url(img/cg_${name}.webp)`;
  else { c.style.backgroundImage = ''; const d = el('div', 'phc'); d.innerHTML = (name === 'handover' || name === 'home' ? RURU_BODY + '<br>' : '') + esc(CGTXT[name] || name) + '<br><small>（插圖還沒畫）</small>'; c.appendChild(d); }
}

// ---------- 活的籠子：沒在玩小遊戲時，四隻自己走動 ----------
function startAmb() { clearInterval(ambT); ambT = setInterval(tickAmb, 1700); }
function tickAmb() {
  if (!ambOn || !GEO[scene].x || Math.random() < .3) return;
  const ids = Object.keys(A).filter(id => !A[id].lock && !A[id].busy);
  if (!ids.length) return;
  const id = rnd(ids), a = A[id], g = GEO[scene], r = Math.random();
  if (r < .55) {
    const x = clamp(a.x + (Math.random() * 36 - 18), g.x[0], g.x[1]);
    const y = clamp(a.y + (Math.random() * 16 - 8), g.y[0], g.y[1]);
    moveTo(id, x, y, 8, rnd(['q34', 'side', 'eat', 'eat', 'front']));
  } else if (r < .92) setPose(id, rnd(['q34', 'side', 'front', 'eat']));
  else if (freeMode) { setPose(id, 'pop'); anim(id, 'pop', 800); setTimeout(() => { if (A[id] && A[id].pose === 'pop') setPose(id, 'q34'); }, 800); }
}
let freeMode = false;

// 點天竺鼠：叫聲；學過那張卡才看得懂牠在說什麼
const REACT = {
  lulu: ['purr', '咕嚕咕嚕……', '嗯，這樣可以。'],
  jin: ['wheek', 'wheek？', '有吃的嗎？有嗎？'],
  huang: ['rumble', 'rrrr……', '這裡我比較大。'],
  nini: ['chatter', '喀、喀', '……不要碰我。'],
  banana: [null, '（聞聞）', '你好。'],
};
const WHEEK_TR = { lulu: '早餐！', jin: '是菜對不對！', huang: '我先！', nini: '……我也要。' };
function onPig(id) {
  if (pigHandler) return pigHandler(id);
  if (P.box.classList.contains('tap') && !freeMode) return release();
  const r = REACT[id]; if (!r) return;
  const known = !r[0] || save.cards[r[0]];
  bubble(id, known ? r[2] : r[1], known && r[0] ? r[1] : '', 1800);
  anim(id, 'hop', 900);
}
async function rush(ids, wait) {
  const g = GEO[scene], xs = [30, 45, 60, 74];
  ids = ids.filter(id => A[id]);
  ids.forEach((id, i) => { moveTo(id, xs[i % 4], g.front || 80, 26, 'wheek'); });
  await sleep(700);
  ids.forEach(id => {
    setPose(id, 'wheek'); anim(id, 'hop', 900);
    bubble(id, save.cards.wheek ? WHEEK_TR[id] || 'wheek！' : 'wheeeek！', save.cards.wheek ? 'wheek！' : '', 2400);
  });
  ids.forEach((id, i) => { const b = A[id] && A[id].el.querySelector('.bub'); if (b) b.style.marginBottom = (i % 2 ? 34 : 0) + 'px'; });
  play('wheek_all');
  if (wait) await sleep(wait);
}

// ---------- 聲音 ----------
function play(id) {
  if (save.mute || !SND.has(id)) return;
  try { const au = new Audio('snd/' + id + '.m4a'); au.play().catch(() => {}); } catch (e) {}
}

// ---------- 對話區 ----------
let typing = null;
function stopTyping() { if (typing) { clearTimeout(typing.t); typing = null; } }
function typeInto(e, text) {
  stopTyping();
  const ch = Array.from(text); let i = 0;
  return new Promise(res => {
    const fin = () => { e.textContent = text; typing = null; res(); };
    typing = { t: 0, fin };
    const tick = () => { if (!typing || typing.fin !== fin) return; i++; e.textContent = ch.slice(0, i).join(''); if (i >= ch.length) { typing = null; res(); } else typing.t = setTimeout(tick, 22); };
    tick();
  });
}
function panel(name, cls) { P.name.textContent = name || ''; P.text.className = cls || ''; P.text.innerHTML = ''; P.opts.innerHTML = ''; P.box.classList.remove('tap'); P.box.scrollTop = 0; }
function addBtn(text, fn, cls, parent) { const b = el('button', cls || '', text); b.type = 'button'; b.addEventListener('click', e => { e.stopPropagation(); fn(b); }); (parent || P.opts).appendChild(b); return b; }
async function tapWait() { P.box.classList.add('tap'); try { await hold(); } finally { P.box.classList.remove('tap'); } }
async function say(who, text, extra) {
  text = fill(text);
  const nm = who === 'narr' ? '' : (who in S.cast ? S.cast[who] : PN(who));
  panel(nm, who === 'narr' ? 'narr' : 'me');
  if (extra) extra();
  await typeInto(P.text, text);
  await tapWait();
}
function updScore() { $('gScore').textContent = (run ? run.score : 0) + ' 分'; }
function mark(ok, pts) { run.tot++; if (ok) run.ok++; run.score += pts != null ? pts : (ok ? 10 : 4); updScore(); }
function gain(card) {
  if (!card || !S.cards[card]) return;
  if (!run.cards.includes(card)) run.cards.push(card);
  if (!save.cards[card]) { save.cards[card] = Date.now(); store(); toast('📒 保母日記多了一頁：' + S.cards[card].t, 2000); }
}

async function quiz(q) {
  clearBubbles(); panel('', '');
  let html = q.html || '';
  if (q.alt) html += `<div class="clue">🔊 ${esc(q.alt)}</div>`;
  html += `<div class="q">${esc(fill(q.q))}</div>`;
  P.text.innerHTML = html;
  const why = el('div', 'why');
  let first = true, done = false, gotOk = false;
  if (q.snd) { play(q.snd); if (SND.has(q.snd)) addBtn('🔊 再聽一次', () => play(q.snd), 'sndb'); }
  const bs = [];
  q.o.forEach((o, i) => {
    const b = addBtn(fill(o[0]), () => {
      if (done || b.classList.contains('no')) return;
      if (q.once) {
        done = true; gotOk = !!o[1];
        bs.forEach((x, j) => { x.disabled = true; if (q.o[j][1]) x.classList.add('sel'); });
        if (!o[1]) b.classList.add('no');
        why.className = 'why ' + (o[1] ? 'ok' : 'bad');
        const c = S.cards[q.card];
        why.textContent = (o[1] ? '答對了。' : `答案是「${q.o.find(x => x[1])[0]}」。`) + (c ? c.d : '');
        P.opts.appendChild(why); mark(o[1], o[1] ? 10 : 0); release(); return;
      }
      if (o[1]) {
        done = true; gotOk = first; b.classList.add('sel'); bs.forEach(x => x.disabled = true);
        why.className = 'why ok'; why.textContent = o[2] || (S.cards[q.card] ? S.cards[q.card].d : '答對了。');
        P.opts.appendChild(why); mark(first); release();
      } else {
        b.classList.add('no'); why.className = 'why bad'; why.textContent = o[2] || '再想想看。';
        P.opts.appendChild(why);
        if (first) { first = false; run.slips++; }
        if (q.scare) scare();
      }
      P.box.scrollTop = P.box.scrollHeight;
    });
    bs.push(b);
  });
  await hold();
  if (q.card && (gotOk || !q.once)) gain(q.card);
  if (q.sub && A[q.sub[0]]) { bubble(q.sub[0], fill(q.sub[1])); anim(q.sub[0], 'hop', 900); }
  P.box.scrollTop = P.box.scrollHeight;
  await tapWait();
  clearBubbles();
  return gotOk;
}
function scare() {
  run.slips++;
  const id = A[TG()] ? TG() : Object.keys(A)[0]; if (!id) return;
  const prev = A[id].pose; setPose(id, 'freeze'); A[id].el.classList.add('shiver'); fx(A[id].x, headY(id), '！');
  setTimeout(() => { if (A[id]) { A[id].el.classList.remove('shiver'); if (A[id].pose === 'freeze') setPose(id, prev); } }, 1500);
}
const normO = it => it.o.map((t, i) => [t, i === it.a, i === it.a ? (S.cards[it.card] ? S.cards[it.card].d : '') : null]);

// ---------- 手機訊息（魯魯） ----------
let phWait = false, phFast = false;
async function phone(list, card) {
  panel('', ''); P.box.scrollTop = 0; PH.classList.add('on'); $('phTop').innerHTML = RURU_HEAD + '<span>魯魯</span>'; $('phNext').textContent = ''; phFast = false;
  for (const m of list) {
    const ty = el('div', 'typing', '魯魯正在輸入…'); PHL.appendChild(ty); PHL.scrollTop = PHL.scrollHeight;
    await sleep(phFast ? 120 : 380 + (typeof m === 'string' ? Math.min(800, m.length * 28) : 400));
    ty.remove();
    const b = el('div', 'm');
    if (typeof m === 'string') b.textContent = m;
    else if (SPR[m.img]) b.innerHTML = `<img src="img/${m.img}.webp" alt="${esc(PHOTO[m.img] || '照片')}">`;
    else { b.classList.add('ph'); b.textContent = '📷 照片：' + (PHOTO[m.img] || '') + '（還沒畫）'; }
    PHL.appendChild(b); PHL.scrollTop = PHL.scrollHeight;
  }
  if (card) { const c = el('div', 'm ph', '📒 ' + S.cards[card].t + '：' + S.cards[card].d); PHL.appendChild(c); gain(card); PHL.scrollTop = PHL.scrollHeight; }
  $('phNext').textContent = '點一下繼續 ▾'; phWait = true;
  try { await hold(); } finally { phWait = false; PH.classList.remove('on'); }
}
PH.addEventListener('click', e => { e.stopPropagation(); if (phWait) release(); else phFast = true; });

// ---------- 步驟 ----------
async function step(st) {
  if (Array.isArray(st)) return say(st[0], st[1]);
  if ('bg' in st) { setBg(st.bg); }
  if (st.place) for (const [id, v] of Object.entries(st.place)) put(id, v[0], v[1], v[2]);
  if ('cg' in st) showCg(st.cg);
  if (st.pose) for (const [id, p] of Object.entries(st.pose)) setPose(id, p);
  if (st.msg) await phone(st.msg, st.card);
  if (st.wheek) await rush(st.wheek === true ? Object.keys(A) : st.wheek, 1300);
  if (st.snd) { play(st.snd); await say('narr', st.alt, () => { if (SND.has(st.snd)) addBtn('🔊 再聽一次', () => play(st.snd), 'sndb'); }); }
  if (st.sub) { bubble(st.sub[0], fill(st.sub[1])); anim(st.sub[0], 'hop', 900); await say(st.sub[0], '「' + fill(st.sub[1]) + '」'); clearBubbles(); }
  if (st.quiz) await quiz(st.quiz);
  if (st.game) { const g = GAMES[st.game]; document.body.dataset.g = st.game; const keep = ambOn; ambOn = false; try { await g(st); } finally { document.body.dataset.g = ''; ambOn = keep && !!GEO[scene].x; } }
  if (st.free) await free(st.free);
  if (st.trust) { document.body.dataset.g = 'trust'; try { await trust(st.trust); } finally { document.body.dataset.g = ''; } }
  if (st.diary) return diary();
  if (st.ending) return ending();
}

async function free(text) {
  freeMode = true; ambOn = true; panel('', 'narr'); P.text.textContent = text;
  const row = el('div', 'row'); P.opts.appendChild(row);
  addBtn('🛍️ 搖塑膠袋', async b => { b.disabled = true; if (SPR.hand_bag) { const h = prop('hand_bag', 86, 52, .7); h.classList.add('shake'); setTimeout(() => h.remove(), 2600); } const ids = Object.keys(A).filter(id => !A[id].lock); await rush(ids).catch(() => {}); setTimeout(() => { ids.forEach(id => { if (A[id]) { setPose(id, 'q34'); } }); b.disabled = false; }, 2400); }, '', row);
  addBtn('到晚上 →', () => release(), 'go', row);
  try { await hold(); } finally { freeMode = false; clearBubbles(); }
}

// ---------- 小遊戲 ----------
const GAMES = {};

GAMES.idpig = async st => {
  clearBubbles();
  for (const id of st.order) {
    let first = true;
    panel('魯魯', 'me');
    P.text.innerHTML = `<div class="clue">${esc(S.idClues[id])}</div><div>是哪一隻？點畫面上的牠。</div>`;
    pigHandler = pid => {
      if (pid === id) {
        pigHandler = null; mark(first);
        const t = el('div', 'nt', PN(id)); A[id].el.appendChild(t); anim(id, 'hop', 900); release();
      } else { if (first) run.slips++; first = false; bubble(pid, '……', '不是我', 1300); toast('不是這隻，再對一下線索。', 1500); }
    };
    try { await hold(); } finally { pigHandler = null; }
  }
  gain(st.card);
  await say('narr', '四隻都對上了。小露露短毛、小金蓬蓬的、小黃金橘色、小妮妮是泰迪。');
};

GAMES.plate = async st => {
  const sel = new Set(); let first = true;
  panel('', '');
  P.text.innerHTML = '<div class="q">配今天的菜盤：挑三樣</div><div class="hintl">提示：維生素 C 要夠，甜的最多一樣。</div>';
  const grid = el('div', 'foods'); P.opts.appendChild(grid);
  const why = el('div', 'why');
  let go;
  S.plate.forEach(f => {
    const b = addBtn('', () => {
      if (sel.has(f.id)) sel.delete(f.id); else if (sel.size < 3) sel.add(f.id);
      b.classList.toggle('sel', sel.has(f.id)); go.disabled = sel.size !== 3;
    }, '', grid);
    b.innerHTML = F.svg(f.id) + esc(f.n);
  });
  go = addBtn('端上桌', () => release(), 'go'); go.disabled = true;
  for (;;) {
    await hold();
    const ch = S.plate.filter(f => sel.has(f.id)), bad = [];
    ch.filter(f => f.x).forEach(f => bad.push(f.x));
    if (!ch.some(f => f.v)) bad.push('這盤沒有維生素 C 高的菜。天竺鼠自己做不出維生素 C，甜椒、花椰菜、香菜都很適合。');
    if (ch.filter(f => f.s).length > 1) bad.push('紅蘿蔔、蘋果都偏甜，一盤最多一樣當點心。');
    if (!bad.length) {
      mark(first); gain(st.card);
      let t = '這盤可以。' + S.cards.vitc.d;
      if (ch.some(f => f.s)) { gain('sweet'); t += ' 甜的那樣只能少量，當點心。'; }
      if (ch.some(f => f.ca)) { gain('calcium'); t += ' ' + S.cards.calcium.d; }
      why.className = 'why ok'; why.textContent = t; P.opts.appendChild(why);
      grid.querySelectorAll('button').forEach(b => b.disabled = true); go.remove();
      const bowl = el('div', 'prop bowlp'); bowl.innerHTML = ch.map(f => F.svg(f.id)).join(''); bowl.style.left = '50%'; bowl.style.top = '88%'; bowl.style.zIndex = 880; PROPS.appendChild(bowl);
      Object.keys(A).forEach((id, i) => moveTo(id, [36, 46, 56, 66][i % 4], 80, 18, 'eat'));
      play('munch_pepper');
      setTimeout(() => { if (A.jin) bubble('jin', '喀滋喀滋', '', 1600); }, 900);
      P.box.scrollTop = P.box.scrollHeight;
      await tapWait(); bowl.remove(); return;
    }
    if (first) run.slips++;
    first = false; why.className = 'why bad'; why.textContent = bad.join(' '); P.opts.appendChild(why);
    P.box.scrollTop = P.box.scrollHeight;
  }
};

GAMES.belt = async () => {
  await say('narr', '早餐輸送帶開動了。四隻輪流坐到前面，送來的東西你決定給不給。');
  const pigs = ['lulu', 'jin', 'huang', 'nini']; let ok = 0;
  for (let i = 0; i < S.belt.length; i++) {
    const f = F.byId[S.belt[i]], pig = pigs[i % 4], good = f.cat === 'g';
    if (A[pig]) moveTo(pig, 50, 82, 22, 'q34');
    panel('', '');
    P.text.innerHTML = `<div class="q">輪到${esc(PN(pig))}。送來的是：${esc(f.n)}（${i + 1}/${S.belt.length}）</div><div class="bigfood">${F.svg(f.id)}</div>`;
    const row = el('div', 'row'); P.opts.appendChild(row);
    addBtn('給牠吃', () => release(true), '', row); addBtn('拿走', () => release(false), '', row);
    const give = await hold();
    const right = give === good; if (right) ok++;
    mark(right, right ? 5 : 0); if (!right) run.slips++;
    P.opts.innerHTML = '';
    const why = el('div', 'why ' + (right ? 'ok' : 'bad'), (right ? '對。' : '不對。') + f.n + '：' + f.tip); P.text.appendChild(why);
    if (give && good) { setPose(pig, 'eat'); bubble(pig, save.cards.wheek ? '好吃。' : '喀滋喀滋', '', 1500); }
    else if (give) { bubble(pig, '……？', '', 1500); }
    P.box.scrollTop = P.box.scrollHeight;
    await tapWait();
    if (A[pig]) moveTo(pig, 30 + Math.random() * 40, 60 + Math.random() * 12, 14);
  }
  if (ok >= 7) gain('nofood');
  await say('narr', `輸送帶停了。十樣裡判斷對 ${ok} 樣。` + (ok >= 7 ? '' : '筆記裡有「不能吃的」那一頁，可以再翻翻。'));
};

// 找東西（第三天籠子、第六天放風區）：點出不該在那裡的
async function findGame(intro, items) {
  let last = null, tip = null, idle = 0;
  const left = () => items.filter(it => it.bad && !it.found);
  const info = () => {
    panel('', '');
    P.text.innerHTML = `<div class="q">${esc(intro)}</div><div class="hintl">還有 ${left().length} 個</div>`;
    if (tip) P.text.appendChild(tip);
    if (last) P.text.appendChild(last);
  };
  // 提示：剩下的只有「點背景」的熱區（看不出能點），或 15 秒沒進展，就講明＋讓那一處發亮（12/08 使用者：不知道小屋可以按）
  const nudge = () => {
    const it = left()[0]; if (!it || it.nudged) return;
    it.nudged = true; it.els.forEach(e => e.classList.add('pulse'));
    tip = el('div', 'hintl tip', '提示：' + (it.hint || `再找找「${it.name}」。`)); info();
  };
  const hit = (it) => {
    idle = 0;
    if (it.found) return;
    if (it.bad) {
      it.found = true; it.els.forEach(e => { e.classList.remove('pulse'); e.classList.add(it.hot ? 'found' : 'gone'); });
      mark(!it.tried); gain(it.card);
      last = el('div', 'why ok', it.name + '：' + it.why);
      if (tip && it.nudged) tip = null;
      if (it.onFind) it.onFind();
    } else {
      if (!it.tried) { it.tried = true; run.tot++; run.slips++; updScore(); it.els.forEach(e => e.classList.add('tried')); }
      last = el('div', 'why bad', it.name + '：' + it.why);
    }
    info();
    const rest = left();
    if (!rest.length) return release();
    if (rest.every(x => x.hot)) nudge();
  };
  items.forEach(it => {
    it.els = it.hot ? it.hot.map(hotspot) : [prop(it.id, it.x, it.y)];
    it.els.forEach(e => e.addEventListener('click', ev => { ev.stopPropagation(); hit(it); }));
  });
  info();
  const timer = setInterval(() => { if (++idle >= 15) { idle = 0; nudge(); } }, 1000);
  try { await hold(); } finally { clearInterval(timer); }
  P.text.appendChild(el('div', 'hintl', '全部找到了。'));
  await tapWait();
}

GAMES.hazard = async () => {
  const keep = Object.values(A).map(a => [a.id, a.x, a.y]);
  await say('narr', '先把四隻抱到旁邊的圍欄，再來檢查籠子。');
  clearActors();
  await findGame('點出籠子裡不該放的東西。另外數數看：四隻住在這裡，有什麼東西不夠？', [
    { id: 'wheel', x: 30, y: 78, bad: 1, card: 'wheel', name: '滾輪', why: S.cards.wheel.d },
    { id: 'ball', x: 52, y: 86, bad: 1, card: 'wheel', name: '滾球', why: '滾球也是倉鼠的玩具。天竺鼠背長、腳短，關在球裡滾很容易受傷。' },
    { id: 'cedar', x: 82, y: 82, bad: 1, card: 'bedding', name: '有香味的木屑', why: S.cards.bedding.d },
    { id: 'saltlick', x: 62, y: 62, bad: 1, card: 'salt', name: '鹽磚', why: S.cards.salt.d },
    { id: 'tunnel', x: 38, y: 62, bad: 0, name: '隧道', why: '隧道沒問題，牠們很喜歡鑽。' },
    { hot: [[17, 36, 22, 20], [77, 34, 22, 20]], bad: 1, card: 'huts', name: '小屋只有兩間', hint: '四隻天竺鼠，籠子裡卻只有兩間小屋。點小屋看看。', why: S.cards.huts.d + ' 你又放了兩間進去。',
      onFind: () => { run.huts = true; moreHuts(); } },
  ]);
  clearProps();
  keep.forEach(([id, x, y]) => put(id, x, y));
  await say('narr', '籠子整理好了。四隻回到籠子裡，馬上各自挑了一間小屋鑽進去聞。');
};

GAMES.cool = async st => {
  const O = [
    ['拉上窗簾，不讓太陽直接照到籠子', 1],
    ['在籠子裡放一塊大理石板', 1],
    ['寶特瓶裝水冰過，用毛巾包著放進籠子', 1],
    ['開冷氣，讓房間涼下來', 1],
    ['電扇對著籠子直吹', 0, '電扇不要對著牠們直吹。'],
    ['幫牠們沖冷水降溫', 0, '不要幫天竺鼠沖水，會受驚、毛不容易乾，反而著涼。'],
  ];
  const sel = new Set(); let first = true;
  panel('', '');
  P.text.innerHTML = '<div class="q">31 度，四隻熱到攤平。要怎麼幫牠們降溫？（可以複選）</div>';
  const why = el('div', 'why');
  const bs = O.map((o, i) => addBtn(o[0], b => { if (sel.has(i)) sel.delete(i); else sel.add(i); b.classList.toggle('sel', sel.has(i)); }));
  const go = addBtn('就這樣做', () => release(), 'go');
  for (;;) {
    await hold();
    const wrong = [...sel].filter(i => !O[i][1]), miss = O.filter((o, i) => o[1] && !sel.has(i)).length;
    if (!wrong.length && !miss) {
      mark(first); gain(st.card);
      bs.forEach(b => b.disabled = true); go.remove();
      why.className = 'why ok'; why.textContent = '這樣就對了。' + S.cards.heat.d; P.opts.appendChild(why);
      prop('tile', 44, 80); prop('icebottle', 66, 78);
      Object.keys(A).forEach(id => setPose(id, 'relax'));
      P.box.scrollTop = P.box.scrollHeight;
      await tapWait(); return;
    }
    if (first) run.slips++;
    first = false; why.className = 'why bad';
    why.textContent = wrong.map(i => O[i][2]).join(' ') + (miss ? ` 還有 ${miss} 個該做的沒選。` : '');
    P.opts.appendChild(why); P.box.scrollTop = P.box.scrollHeight;
  }
};

const LISTEN_POSE = { wheek_all: null, purr: ['lulu', 'relax'], chut: ['nini', 'walk'], rumble: ['huang', 'strut'], chatter: ['nini', 'grr'] };
GAMES.listen = async () => {
  for (const it of S.listen) {
    await say('narr', it.ctx);
    const lp = LISTEN_POSE[it.snd];
    if (it.snd === 'wheek_all') { setPose(it.who, 'wheek'); anim(it.who, 'hop', 900); }
    else if (lp && A[lp[0]]) { if (lp[1] === 'walk') moveTo(lp[0], clamp(A[lp[0]].x + 14, 14, 86), A[lp[0]].y, 6); else setPose(lp[0], lp[1]); }
    fx(A[it.who] ? A[it.who].x : 50, headY(it.who), '♪');
    await quiz({ q: '牠在表達什麼？', snd: it.snd, alt: it.alt, o: normO(it).map(o => o[1] ? o : [o[0], false, '再想想牠當下在做什麼。']), card: it.card, sub: [it.who, it.sub] });
    Object.keys(A).forEach(id => { if (A[id].lock) setPose(id, 'q34'); });
  }
};

const poop = n => '<svg viewBox="0 0 110 70">' + Array.from({ length: n }, (_, i) => { const x = 14 + (i % 4) * 26, y = 20 + (i / 4 | 0) * 26, s = n > 4 ? 1 : .55; return `<ellipse cx="${x}" cy="${y}" rx="${9 * s}" ry="${5 * s}" fill="#5b3b22" transform="rotate(${(i * 37) % 60 - 30} ${x} ${y})"/>`; }).join('') + '</svg>';
GAMES.health = async () => {
  ambOn = false;
  await say('narr', '你把小黃輕輕抱出來，照筆記一項一項檢查。');
  await quiz({ html: '<div class="scale">765 g</div><div class="clue">魯魯的筆記：小黃上週 820 g。</div>', q: '小黃的體重？', card: 'weight', o: [
    ['差不多，正常', false, '少了 55 克，大約是體重的 7%。一週掉這麼多不是正常的上下。'],
    ['一週少了 55 克，變輕很多', true, '對。' + S.cards.weight.d],
    ['變重了', false, '765 比 820 少。'],
  ] });
  await quiz({ html: `<div class="poops"><figure>${poop(8)}<figcaption>平常</figcaption></figure><figure>${poop(3)}<figcaption>今天</figcaption></figure></div>`, q: '小黃角落的大便，跟平常比？', o: [
    ['差不多', false, '今天的又小又少。'],
    ['又小又少：吃得少、腸子動得慢', true, '對。大便變小、變少，是吃得少、腸胃變慢的訊號。'],
    ['比較多，很健康', false, '今天的明顯比較少。'],
  ] });
  await quiz({ html: '<div class="clue">你輕輕翻開小黃的嘴唇：上下門牙對齊，長度正常。</div>', q: '牙齒看起來？', card: 'teeth', o: [
    ['正常，這次不是牙齒的問題', true, '對。牙齒太長或歪掉也會讓牠吃不下，所以順便看。' + S.cards.teeth.d],
    ['太長了，自己拿剪刀剪', false, '門牙長度正常；就算真的太長，也要交給醫生處理，不要自己剪。'],
  ] });
  await quiz({ q: '體重變輕、大便又小又少、不來搶菜。現在怎麼辦？', card: 'stasis', o: [
    ['再觀察一兩天', false, '不吃、不大便的天竺鼠，腸胃可能快停了，拖一兩天會很危險。'],
    ['餵牠最愛的蘋果，讓牠有胃口', false, '甜的東西幫不了變慢的腸胃，還會讓腸子裡的細菌更亂。'],
    ['當急症，馬上帶去看特寵醫生', true, S.cards.stasis.d],
  ] });
  setPose('huang', 'sick');
};

GAMES.breeds = async st => {
  const keep = Object.values(A).map(a => [a.id, a.x, a.y, a.pose]);
  clearActors();
  await say('narr', '旁邊的飼主們也抱著提籠在等。有人看你緊張，跟你聊了起來。');
  const pick = shuffle(S.breeds).slice(0, st.n || 4); let ok = 0;
  for (const b of pick) {
    clearProps();
    const has = SPR['br_' + b.id];
    if (has) prop('br_' + b.id, 58, 90, .9);
    else prop('x', 50, 70, 1, '（品種圖還沒畫，先看文字）');
    const others = shuffle(S.breeds.filter(x => x.id !== b.id)).slice(0, 2);
    const o = shuffle([b, ...others]).map(x => [x.name, x === b, x === b ? b.note : null]);
    const got = await quiz({ html: `<div class="clue">別的飼主：「這是我家的。」${has ? '' : '<br>' + esc(b.note.replace(/芭娜娜就是秘魯型。/, ''))}</div>`, q: '你猜牠是什麼品種？', o: o.map(x => x[1] ? x : [x[0], false, '不是喔。']) });
    if (got) ok++;
  }
  clearProps();
  if (ok >= Math.ceil(pick.length / 2)) gain(st.card);
  keep.forEach(([id, x, y, p]) => put(id, x, y, p));
};

GAMES.fence = async st => {
  await findGame('放風前，點出客廳裡會出事的東西。', [
    { id: 'cable', x: 18, y: 82, bad: 1, card: 'floor', name: '電線', why: '天竺鼠什麼都會咬，電線要收好或套起來。' },
    { id: 'pothos', x: 84, y: 62, bad: 1, card: 'floor', name: '黃金葛', why: '黃金葛對天竺鼠有毒，放風區附近的盆栽先移走。' },
    { id: 'choc', x: 66, y: 46, bad: 1, card: 'floor', name: '巧克力', why: '巧克力有毒，吃的東西都先收起來。' },
    { ...(SPR.bg_floor ? { hot: [[19, 21, 36, 12]] } : { id: 'sofa', x: 34, y: 44 }), bad: 1, card: 'floor', name: '沙發底下的縫', hint: '牠們很會鑽縫。點沙發底下看看。', why: '牠們會鑽進去躲，抓不出來；先用東西擋住。' },
    { id: 'slipper', x: 50, y: 86, bad: 0, name: '拖鞋', why: '拖鞋不會怎樣，走路注意別踩到牠們就好。' },
  ]);
  clearProps(); gain(st.card);
};

GAMES.behave = async () => {
  const all = () => Object.keys(A);
  for (const it of S.behave) {
    const who = it.who === 'target' ? TG() : it.who;
    let boxEl = null;
    if (it.act === 'pop') { setPose(who, 'pop'); anim(who, 'pop', 800); setTimeout(() => anim(who, 'pop', 800), 900); }
    if (it.act === 'chin' && A[who]) {
      if (SPR.bg_floor) { moveTo(who, 36, 50, 16, 'side'); await sleep(1100); A[who].flip = true; setPose(who, 'side'); }
      else { boxEl = prop('box', clamp(A[who].x + 12, 10, 90), A[who].y); setPose(who, 'side'); A[who].flip = false; render(A[who]); }
      anim(who, 'rub', 1700);
    }
    if (it.act === 'freeze') { all().forEach(id => setPose(id, 'freeze')); fx(50, 22, '轟——'); }
    if (it.act === 'run' && A[who]) { const a = A[who]; moveTo(who, 70, 64, 20); setTimeout(() => A[who] && moveTo(who, 40, 80, 20), 1100); setTimeout(() => A[who] && moveTo(who, a.x, a.y, 20), 2300); }
    if (it.snd) play(it.snd);
    await say('narr', it.ctx);
    await quiz({ q: it.act === 'freeze' ? '你要怎麼做？' : '這是什麼意思？', alt: it.alt, snd: it.snd, o: normO(it).map(o => o[1] ? o : [o[0], false, '再想想。']), card: it.card, sub: [it.who === 'all' ? TG() : who, it.sub] });
    if (boxEl) boxEl.remove();
    all().forEach(id => { if (A[id].lock) setPose(id, 'q34'); });
  }
};

GAMES.exam = async st => {
  const qs = shuffle(S.exam).slice(0, st.n || 15); let ok = 0;
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const got = await quiz({ q: `（${i + 1}/${qs.length}）` + q.q, o: q.o.map((t, j) => [t, j === q.a]), card: q.card, snd: q.snd, alt: q.alt, once: true });
    if (got) ok++;
  }
  run.exam = ok;
  await say('narr', `期末 ${qs.length} 題，答對 ${ok} 題。`);
};

// ---------- 主線：每天晚上的「伸手」 ----------
const TRUST_GOAL = [40, 34, 28, 20, 15, 9, 2];          // 第 n 天要讓手跟牠的鼻子距離縮到多少（畫面寬 %）
const TRUST_SUB = {
  nini: ['……你是誰。', '那個綠色的是什麼。', '聞起來不壞。', '……今天又是你。', '手不要動喔。', '甜椒。是甜椒。', '……謝謝。'],
  lulu: ['新來的？', '你在等我嗎？', '我聞聞。', '今天的手比較香。', '嗯，可以。', '甜椒要給我的吧。', '以後也拜託了。'],
};
const TRUST_NARR = ['{T}從小屋門口探出頭，盯著你的手看了很久。', '{T}走出小屋，鼻子動個不停。', '{T}走到一半，坐下來聞了聞空氣。', '{T}聞了聞你的指尖，沒有躲。', '{T}在你手邊轉了一圈才回去。', '{T}把下巴靠在你的手指上一下下。', '{T}從你手上咬走了甜椒，喀滋喀滋吃了起來。'];
async function trust(n) {
  const pig = TG(), easy = save.mode === 'lulu', tok = run;
  setBg('hut'); ambOn = false;
  const goal = TRUST_GOAL[n - 1];
  const R = goal + (easy ? 6 : 9);                      // 手在這個距離內移動，牠就會緊張
  const rate = (easy ? .42 : .7) * (1 + Math.min(.6, .08 * run.slips));
  const CX0 = 20, sideHalf = (SPR[pig + '_side'] ? SPR[pig + '_side'][0] : 420) / 1024 * GEO.hut.Z * 100 / 2;
  let cx = CX0, hx = 104, s = 0, calm = 0, win = 0, fails = 0, holding = false, stepping = 0, lvl = -1, started = false, over = false;
  const nose = () => cx + sideHalf * .9;
  const FOOT = SPR.bg_hut ? 70 : 82;
  put(pig, cx, FOOT, 'shy'); A[pig].flip = false; render(A[pig]);
  const hand = SPR.hand_pepper ? el('div', 'hand') : el('div', 'hand ph');
  if (SPR.hand_pepper) { const img = el('img'); img.src = 'img/hand_pepper.webp'; img.alt = '拿著甜椒的手'; hand.appendChild(img); hand.style.width = (SPR.hand_pepper[0] / 1024 * 45).toFixed(1) + '%'; hand.style.top = (FOOT - 24) + '%'; }
  else hand.innerHTML = '<span>🫑</span>';
  hand.style.left = '104%'; STG.appendChild(hand);
  const mood = el('div', 'mood'); mood.style.display = 'none'; STG.appendChild(mood);
  const hint = el('div'); hint.id = 'holdHint'; hint.innerHTML = '<span>按住畫面，手會慢慢伸過去</span>'; STG.appendChild(hint);
  await say('narr', n === 1 ? '晚上，你拿著一片甜椒蹲在籠子前。{T}躲在小屋門口，只看得到牠的臉。' : n === 7 ? '最後一晚。你拿著甜椒蹲在籠子前，{T}已經在小屋門口等你了。' : '晚上，你又拿著甜椒蹲在籠子前。{T}在小屋門口看著你。');
  panel('', 'narr');
  P.text.innerHTML = '按住畫面，手會慢慢伸過去；放開就停。<br>牠僵住、磨牙就先停下來等；牠放鬆了，會自己往前走。' + (easy ? '<br><small>右上角會告訴你牠現在的樣子。</small>' : '');
  const down = e => { if (e.target.closest('button')) return; holding = true; started = true; hint.remove(); e.preventDefault(); };
  const up = () => { holding = false; };
  const ctx = e => e.preventDefault();
  STG.addEventListener('pointerdown', down); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); STG.addEventListener('contextmenu', ctx);
  const kd = e => { if (e.code === 'Space') { holding = true; started = true; hint.remove(); e.preventDefault(); } }, ku = e => { if (e.code === 'Space') holding = false; };
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
  const setLvl = v => {
    if (v === lvl) return; lvl = v; const a = A[pig]; if (!a) return;
    a.el.classList.remove('twitch', 'shiver', 'breath');
    const out = cx > CX0 + 1;
    if (v === 0) { setPose(pig, out ? 'sniff' : 'shy'); a.el.classList.add(out ? 'twitch' : 'breath'); mood.textContent = easy ? '鼻子在動：還可以' : ''; }
    if (v === 1) { setPose(pig, 'freeze'); mood.textContent = easy ? '僵住了：先停下來' : ''; }
    if (v === 2) { setPose(pig, 'grr'); a.el.classList.add('shiver'); mood.textContent = '喀喀喀：在警告你'; play('chatter'); }
    mood.style.display = mood.textContent ? '' : 'none';
  };
  const drawHand = () => { hand.style.left = hx + '%'; };
  let back = 0;
  const retreat = () => {
    fails++; s = 0; calm = 0; win = 0; lvl = -1; holding = false;
    const a = A[pig]; a.el.style.transition = 'left .5s, opacity .5s'; cx = CX0 - 8; a.x = cx; render(a); a.el.style.opacity = '0';
    hx = 104; hand.style.transition = 'left .6s'; drawHand();
    toast(PN(pig) + '躲回小屋了。等牠出來，下次慢一點。', 2600);
    stepping = 2.2;
    back = setTimeout(() => { if (!A[pig]) return; cx = CX0; A[pig].x = cx; render(A[pig]); A[pig].el.style.opacity = '1'; hand.style.transition = ''; setTimeout(() => { if (A[pig]) A[pig].el.style.transition = ''; }, 600); }, 1500);
    if (fails >= 2 && !P.opts.querySelector('.skip')) addBtn('今晚先到這裡', () => { over = 'skip'; release('skip'); }, 'skip');
  };
  let last = performance.now();
  const loop = now => {
    if (over || tok !== run || tok.dead) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (stepping > 0) { stepping -= dt; requestAnimationFrame(loop); return; }
    let d = hx - nose();
    if (holding) {
      hx = Math.max(nose() + 1, hx - 11 * dt); d = hx - nose();
      if (d < R) s += rate * dt * (1 + 1.5 * (R - d) / R);
      calm = 0; win = 0;
    } else {
      s = Math.max(0, s - .32 * dt);
      if (started && s < .25) {
        if (d <= goal + 1.5) { win += dt; if (win >= 1.2) { over = 'win'; release('win'); return; } }
        else if (d <= R + 18 && d - R >= 2) {     // 手在牠注意得到、又還沒進到牠緊張的範圍：牠自己往前走到那條線
          calm += dt;
          if (calm >= (easy ? 1.0 : 1.4)) {
            calm = 0; const stepX = Math.min(8, d - R);
            const a = A[pig]; cx += stepX; a.x = cx; a.el.style.transition = 'left .7s ease-out'; lvl = -1; setPose(pig, 'walk'); a.flip = false; render(a);
            stepping = .75; setTimeout(() => { if (A[pig]) { A[pig].el.style.transition = ''; setLvl(0); } }, 750);
          }
        } else calm = 0;
      }
    }
    if (s >= 1) { setLvl(2); retreat(); requestAnimationFrame(loop); return; }
    setLvl(s < .35 ? 0 : s < .7 ? 1 : 2);
    drawHand();
    requestAnimationFrame(loop);
  };
  drawHand(); setLvl(0); requestAnimationFrame(loop);
  let res;
  try { res = await hold(); }
  finally {
    over = over || 'end';
    STG.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); STG.removeEventListener('contextmenu', ctx);
    window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku);
    hint.remove(); mood.remove();
  }
  if (res === 'win') {
    run.trust = true;
    const a = A[pig]; a.el.classList.remove('shiver', 'twitch');
    if (n === 7) { setPose(pig, 'pepper'); hand.style.transition = 'left .9s ease-in'; hand.style.left = '106%'; /* 甜椒在牠嘴裡了，手收回去 */ play('munch_pepper'); }
    else { setPose(pig, n >= 4 ? 'sniff' : 'q34'); play(easy ? 'purr' : 'wheek_' + pig); }
    a.el.classList.add('breath');
    bubble(pig, TRUST_SUB[pig][n - 1]); anim(pig, 'hop', 900);
    run.score += 20; updScore();
    await say('narr', TRUST_NARR[n - 1]);
  } else {
    run.trust = false;
    if (n === 7) {                                      // 最後一晚沒有明天了：牠如果躲著，先讓牠回到小屋門口
      const a = A[pig]; hand.style.transition = 'left .6s'; hand.style.left = '106%';
      clearTimeout(back); a.el.classList.remove('shiver', 'twitch'); a.el.style.transition = 'left .5s, opacity .5s';
      a.x = CX0 + 8; setPose(pig, 'q34'); a.el.style.opacity = '1'; a.el.classList.add('breath');
      await sleep(700);
      await say('narr', '牠沒有過來，可是也沒有躲回去。');
    } else await say('narr', '今晚就先這樣。明天再試試看。');
  }
  clearBubbles();
}

// ---------- 一天結束：保母日記 ----------
function cardHtml(k, isNew) { const c = S.cards[k]; return `<div class="kc${isNew ? ' new' : ''}"><b>${esc(c.t)}</b>${isNew ? '<span class="ck">今天學到</span>' : ''}<p>${esc(c.d)}</p></div>`; }
function sheet(html) { $('sheet').innerHTML = html; $('ov').classList.add('on'); $('sheet').scrollTop = 0; }
function closeSheet() { $('ov').classList.remove('on'); $('sheet').innerHTML = ''; }
async function diary() {
  const n = run.n;
  PR().days[n] = { score: run.score, ok: run.ok, tot: run.tot, trust: !!run.trust };
  PR().day = Math.max(PR().day, n + 1); store();
  sheet(`<h2 class="maru">第 ${n} 天・保母日記</h2><div class="meta">${esc(S.days[n - 1].title)}</div>
    <div class="stats"><div><b>${run.score}</b>今天的分數</div><div><b>${run.ok}/${run.tot}</b>一次就對</div><div><b>${run.trust ? '成功' : '再試試'}</b>晚上伸手</div></div>
    ${run.cards.length ? run.cards.map(k => cardHtml(k, true)).join('') : '<p class="fine">今天沒有新的一頁。</p>'}
    <div id="dBtns"></div>`);
  const box = $('dBtns');
  const r = await new Promise((res, rej) => {
    pend = { res, rej };
    addBtn(`下一天：第 ${n + 1} 天`, () => release(n + 1), 'btn main', box);
    addBtn('回標題', () => release(0), 'btn', box);
  });
  closeSheet();
  return r;
}

async function ending() {
  const E = S.ending, t = TG();
  showCg(E.cg);
  for (const l of E.lines) await say(l[0], l[1]);
  if (SPR.cg_wheek) showCg('wheek');
  play(SND.has('wheek_' + t) ? 'wheek_' + t : 'wheek_all');
  await say('narr', E.wheek);
  await say(t, save.cards.wheek ? '「wheek！（是你！拿甜椒的人！）」' : '「wheeeek！」');
  for (const l of E.byMode[save.mode]) await say(l[0], l[1]);
  showCg(E.cg);
  for (const l of E.after) await say(l[0], l[1]);
  for (const l of E.reveal[save.mode]) await say(l[0], l[1]);
  PR().days[7] = { score: run.score, ok: run.ok, tot: run.tot, trust: !!run.trust, exam: run.exam };
  PR().day = 8; save.cleared = true; store();
  showCg(null);
  result();
  return -1;
}

function totals() {
  let score = 0, ok = 0, tot = 0, trust = 0;
  Object.values(PR().days).forEach(d => { score += d.score || 0; ok += d.ok || 0; tot += d.tot || 0; if (d.trust) trust++; });
  return { score, ok, tot, trust, acc: tot ? ok / tot : 0 };
}
function result() {
  const t = totals(), title = S.ending.titles.find(x => t.acc >= x[0])[1], nc = Object.keys(save.cards).length;
  $('resBody').innerHTML = `<div class="fine" style="margin-top:20px">七天代班結束（${esc(S.modes[save.mode].name)}・${esc(PN(TG()))}）</div>
    <h1 class="maru">${esc(title)}</h1>
    <div class="stats"><div><b>${t.score}</b>總分</div><div><b>${Math.round(t.acc * 100)}%</b>一次就對</div></div>
    <div class="stats"><div><b>${t.trust}/7</b>伸手成功</div><div><b>${nc}/${S.notebook.length}</b>保母日記</div></div>
    <p class="fine">稱號看「一次就答對」的比例：九成以上鼠語大師、七成五天竺鼠翻譯官、五成五合格鏟屎官。</p>
    <div id="rBtns"></div>`;
  const b = $('rBtns');
  addBtn('看保母日記', book, 'btn main', b);
  addBtn('回標題', title_, 'btn', b);
  show('result');
}
function book() {
  const ks = S.notebook, n = ks.filter(k => save.cards[k]).length;
  sheet(`<h2 class="maru">保母日記</h2><div class="meta">收集了 ${n}/${ks.length} 頁。答對、學會的才會記進來。</div>` +
    ks.map(k => save.cards[k] ? cardHtml(k) : '<div class="kc"><b>？？？</b><p>還沒學到。</p></div>').join('') + '<div id="bBtns"></div>');
  addBtn('關閉', closeSheet, 'btn', $('bBtns'));
}
function notebook() {
  if (run && run.n === 7) return;
  sheet('<h2 class="maru">魯魯的照顧筆記</h2><div class="meta">魯魯留在籠子旁邊的筆記。第七天會收起來。</div>' +
    S.notebook.map(k => `<div class="kc"><b>${esc(S.cards[k].t)}</b>${save.cards[k] ? '<span class="ck">✓ 日記有了</span>' : ''}<p>${esc(S.cards[k].d)}</p></div>`).join('') + '<div id="nBtns"></div>');
  addBtn('關閉', closeSheet, 'btn', $('nBtns'));
}
function menu() {
  sheet('<h2 class="maru">選單</h2><div id="mBtns"></div>');
  const b = $('mBtns');
  const ex = document.body.dataset.g === 'exam';   // 期末考試中不能翻
  addBtn(ex ? '保母日記（考完再看）' : '保母日記', book, 'btn', b).disabled = ex;
  if (run && !run.dead) addBtn('重玩這一天', () => { closeSheet(); startDay(run.n); }, 'btn', b);
  addBtn('回標題', () => { closeSheet(); kill(); title_(); }, 'btn', b);
  addBtn('關閉', closeSheet, 'btn', b);
}
$('ov').addEventListener('click', e => { if (e.target.id === 'ov' && !$('dBtns')) closeSheet(); });

// ---------- 開始一天 ----------
let dayWait = false;
async function runDay(n) {
  const day = S.days[n - 1];
  setBg('cage'); showCg(null); PHL.innerHTML = ''; panel('', ''); updScore();
  $('gDay').textContent = day.title; $('gNote').disabled = n === 7;
  $('dcT').textContent = day.title; $('dcS').textContent = day.sub; $('dayCard').classList.add('on');
  dayWait = true;
  try { await hold(); } finally { dayWait = false; $('dayCard').classList.remove('on'); }
  for (const st of day.steps) { const r = await step(st); if (r !== undefined) return r; }
  return 0;
}
async function startDay(n) {
  kill(); closeSheet(); show('game');
  await new Promise(r => setTimeout(r, 0));   // 讓上一輪被中斷的 finally 先跑完，才不會關掉這一輪的畫面
  try {
    while (n > 0 && n <= 7) { run = { n, score: 0, ok: 0, tot: 0, slips: 0, cards: [], trust: null, dead: false }; n = await runDay(n); }
    if (n === 0 || n > 7) title_();
  } catch (e) { if (e !== ABORT) { console.error(e); toast('出錯了：' + (e.message || e), 4000); } }
}
$('dayCard').addEventListener('click', e => { e.stopPropagation(); if (dayWait) release(); });
P.box.addEventListener('click', e => {
  if (e.target.closest('button')) return;
  if (typing) { const f = typing.fin; clearTimeout(typing.t); f(); return; }
  if (P.box.classList.contains('tap')) release();
});
STG.addEventListener('click', e => { if (P.box.classList.contains('tap') && !e.target.closest('.prop,.hot')) release(); });
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && $('game').classList.contains('on')) {
    if (typing) { const f = typing.fin; clearTimeout(typing.t); f(); e.preventDefault(); return; }
    if (P.box.classList.contains('tap') || dayWait || phWait) { e.preventDefault(); release(); }
  }
});
$('gMenu').onclick = menu; $('gNote').onclick = notebook;
const muteIcon = () => { $('gMute').textContent = save.mute ? '🔇' : '🔊'; };
$('gMute').onclick = () => { save.mute = !save.mute; store(); muteIcon(); };

// ---------- 標題 ----------
function title_() {
  kill(); run = null; show('title');
  const lu = $('lineup'); lu.innerHTML = '';
  ['lulu', 'jin', 'huang', 'nini'].forEach(id => { const n = id + '_front'; if (!SPR[n]) return; const i = el('img'); i.src = 'img/' + n + '.webp'; i.alt = PN(id); i.style.height = Math.round(SPR[n][1] * .25) + 'px'; lu.appendChild(i); });
  const ms = $('modes'); ms.innerHTML = '';
  Object.entries(S.modes).forEach(([k, m]) => {
    const b = el('button', 'mode' + (save.mode === k ? ' on' : '')); b.type = 'button';
    const im = sprName(m.pig, m.pig === 'nini' ? 'shy' : 'front');
    b.innerHTML = (im ? `<img src="img/${im}.webp" alt="">` : '') + `<b>${esc(PN(m.pig))}</b><span>${esc(m.name)}</span>`;
    b.onclick = () => { save.mode = k; store(); title_(); };
    ms.appendChild(b);
  });
  $('modeDesc').textContent = S.modes[save.mode].desc;
  const any = Object.keys(PR().days).length > 0;
  $('bCont').style.display = any ? '' : 'none';
  $('bContSub').textContent = PR().day > 7 ? '七天都玩完了：從第七天再玩一次' : `第 ${PR().day} 天`;
  $('bNew').textContent = any ? '從第一天重新開始' : '開始第一天';
  muteIcon();
}
$('bCont').onclick = () => startDay(Math.min(PR().day, 7));
$('bNew').onclick = () => {
  if (Object.keys(PR().days).length && !confirm('從第一天重新開始？這個難度的進度和成績會清掉，保母日記會留著。')) return;
  save.prog[save.mode] = newProg(); store(); startDay(1);
};
$('bDays').onclick = () => {
  const L = $('dayList'); L.innerHTML = '';
  S.days.forEach(d => {
    const r = PR().days[d.id], b = el('div', 'day');
    b.innerHTML = `<div><b>${esc(d.title)}</b><div class="s">${esc(d.sub)}</div></div><span class="st">${r ? '✓ ' + r.score + ' 分' : ''}</span>`;
    b.onclick = () => startDay(d.id); L.appendChild(b);
  });
  show('days');
};
$('daysBack').onclick = title_;

// ---------- 載入（12/08 使用者：不用測試鎖） ----------
const getJSON = u => fetch(u, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null);
Promise.all([getJSON('img/sprites.json'), getJSON('snd/index.json')]).then(([sp, sd]) => {
  SPR = sp || {}; SND = new Set(Array.isArray(sd) ? sd : []);
  startAmb();
  title_();
});
window.GPDBG = { get run() { return run; }, get save() { return save; }, get pend() { return !!pend; }, release, A, startDay };
})();
