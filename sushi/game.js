// 鼠鼠迴轉食堂 闖關版（/sushi/）。食物圖與資料共用 ../v2/foods.js（從舊版 ../game.js 抽出），
// 天竺鼠用 ../v2/img/ 的去背圖。舊版 ../game.js 不動。
(function(){
  'use strict';
  const F = window.GP_FOODS;
  const $ = id => document.getElementById(id);
  const W = 800, H = 500, CX = 400, BELT_Y = 385, SLOT = [400, 560, 700, 830];
  const canvas = $('cv'), ctx = canvas.getContext('2d');

  // ---------- 存檔 ----------
  const SAVE_KEY = 'gp_sushi2';
  const SV = { pig: 'lulu', stars: {}, best: {}, book: {}, mute: false };
  try { Object.assign(SV, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) {}
  function save(){ try { localStorage.setItem(SAVE_KEY, JSON.stringify(SV)); } catch (e) {} }

  // ---------- 角色 ----------
  const PIGS = {
    lulu:  { n: '小露露', tag: '穩重', trait: '吃錯時麻痺時間只有一半，最適合第一次玩。', stunMul: 0.5 },
    jin:   { n: '小金', tag: '貪吃', trait: '能吃的東西吃下去，每樣多 3 分。', eatBonus: 3 },
    huang: { n: '小黃', tag: '衝第一', trait: '連擊加分上限從 10 分變成 15 分，越連越多。', comboCap: 15 },
    nini:  { n: '小妮妮', tag: '謹慎', trait: '不能吃的東西踢掉，每樣多 5 分。', kickBonus: 5 }
  };
  const PIG_IDS = ['lulu', 'jin', 'huang', 'nini'];
  // 存檔欄位型別不對（手改、舊格式）就退回預設，免得標題頁出錯
  ['stars', 'best', 'book'].forEach(k => { const v = SV[k]; if (!v || typeof v !== 'object' || Array.isArray(v)) SV[k] = {}; });
  if (!PIGS[SV.pig]) SV.pig = 'lulu';
  SV.mute = SV.mute === true;
  const pigSrc = (p, pose) => '../v2/img/' + p + '_' + pose + '.webp';

  // ---------- 關卡 ----------
  const KID_GOOD = ['hay', 'pepper', 'carrot', 'apple', 'lettuce', 'cucumber'];
  const KID_BAD = ['chocolate', 'candy', 'onion', 'bread'];
  const N1 = ['hay', 'pepper', 'lettuce', 'cucumber', 'carrot', 'broccoli', 'apple', 'strawberry', 'chocolate', 'onion', 'candy', 'bread'];
  const N16 = F.FOODS.filter(f => !f.adv).map(f => f.id);
  const ALL = F.FOODS.map(f => f.id);
  const KIDS = [
    { id: 'k1', name: '第一次顧店', plates: 8, foods: ['hay', 'pepper', 'carrot', 'apple', 'chocolate', 'candy'], badP: 0.3 },
    { id: 'k2', name: '菜變多了', plates: 10, foods: KID_GOOD.concat(KID_BAD), badP: 0.35 },
    { id: 'k3', name: '客人好多', plates: 12, foods: KID_GOOD.concat(KID_BAD), badP: 0.4 },
    { id: 'k4', name: '小小店長', plates: 15, foods: KID_GOOD.concat(KID_BAD), badP: 0.45 }
  ];
  // stars：1～3 星的分數門檻（依機器人模擬校準：小朋友約 1 星、一般約 2 星、熟手 3 星）
  const NORM = [
    { id: 'n1', name: '開店第一天', time: 30, foods: N1, badP: 0.3, suppP: 0, stars: [170, 330, 650], desc: '常見的菜，加上四種不能吃的。' },
    { id: 'n2', name: '保健食品上架', time: 40, foods: N16, badP: 0.36, suppP: 0.08, stars: [240, 460, 900], desc: '保健食品吃了分數加倍。' },
    { id: 'n3', name: '轉盤加速', time: 40, foods: N16, badP: 0.36, suppP: 0.08, wait: 1.6, stars: [170, 450, 900], desc: '盤子不等人：轉到面前 1.6 秒沒處理就會轉走。' },
    { id: 'n4', name: '長得很像', time: 45, foods: ALL, badP: 0.44, suppP: 0.07, stars: [200, 410, 850], desc: '11 種容易搞混的食物上桌：冰山生菜、辣椒、大蒜……' },
    { id: 'n5', name: '尖峰時段', time: 50, foods: ALL, badP: 0.44, suppP: 0.07, wait: 1.3, stars: [220, 440, 950], desc: '全部食物，盤子 1.3 秒就轉走。' },
    { id: 'n6', name: '大胃王決賽', time: 60, foods: ALL, badP: 0.46, suppP: 0.07, wait: 1.05, stars: [260, 380, 1150], desc: '60 秒、全部食物、轉盤最快。' }
  ];
  const TRACK = { kids: KIDS, norm: NORM };

  // 兒童模式的簡短說法（念出來和顯示用）
  const KID_TIP = {
    hay: '牧草是天竺鼠每天都要吃的主食。', pepper: '甜椒有很多維他命 C，可以吃。', carrot: '紅蘿蔔可以吃，但是一次一點點。',
    apple: '蘋果可以吃，要先把籽拿掉。', lettuce: '蘿蔓生菜可以吃。', cucumber: '小黃瓜水水的，可以吃。',
    chocolate: '巧克力對天竺鼠有毒，不能吃。', candy: '糖果太甜了，天竺鼠不能吃。', onion: '洋蔥會讓天竺鼠生病，不能吃。', bread: '麵包會讓天竺鼠肚子脹脹的，不能吃。'
  };
  const isBad = f => f.cat === 'm' || f.cat === 'x';
  const CAT_TXT = { g: '可以吃', s: '保健食品', m: '不能吃', x: '劇毒' };
  const CAT_COL = { g: '#5E8C4A', s: '#4E7AB0', m: '#D68A3C', x: '#C05040' };

  // ---------- 圖片 ----------
  const IMG = {};
  const foodSrc = id => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="300" height="300">' + F.ART[id] + '</svg>');
  F.FOODS.forEach(f => { const im = new Image(); im.src = foodSrc(f.id); IMG[f.id] = im; });
  const POSES = ['front', 'eat', 'pop', 'grr', 'q34', 'sick', 'wheek'];
  const PIMG = {};
  function loadPig(p){
    if (PIMG[p]) return;
    PIMG[p] = {};
    POSES.forEach(po => { if (po === 'sick' && p !== 'huang') return; const im = new Image(); im.src = pigSrc(p, po); PIMG[p][po] = im; });
  }

  // ---------- 聲音：音樂與音效（WebAudio 即時合成，沿用舊版音色） ----------
  const Snd = (function(){
    let ac = null, master = null, music = null, sfx = null, noiseBuf = null, timer = null, nextT = 0, step = 0, bpm = 108, musicVol = 0.55;
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    const MEL = [[76,0,79,76,84,0,79,0],[81,0,84,81,76,0,72,0],[77,0,81,77,84,0,81,0],[79,0,83,79,86,83,79,0],
                 [76,79,84,0,88,0,84,79],[81,84,88,0,84,0,81,0],[77,81,86,0,81,0,77,74],[79,0,83,0,86,83,79,0]];
    const BASS = [48,45,41,43,48,45,50,43];
    const CHORD = [[60,64,67],[57,60,64],[57,60,65],[59,62,67],[60,64,67],[57,60,64],[57,62,65],[59,62,67]];
    function ensure(){
      if (ac) return true;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ac = new AC();
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = 0.3;
      master = ac.createGain(); master.gain.value = SV.mute ? 0 : 0.9; master.connect(lp); lp.connect(ac.destination);
      music = ac.createGain(); music.gain.value = musicVol; music.connect(master);
      sfx = ac.createGain(); sfx.gain.value = 0.8; sfx.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return true;
    }
    function tone(dest, type, f, t, peak, decay, attack){
      const o = ac.createOscillator(), a = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(peak, t + (attack || 0.006));
      a.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      o.connect(a); a.connect(dest); o.start(t); o.stop(t + decay + 0.05);
      return o;
    }
    function kalimba(dest, m, t, vol){ const f = hz(m); tone(dest, 'sine', f, t, 0.30 * vol, 0.75); tone(dest, 'sine', f * 3, t, 0.06 * vol, 0.12); tone(dest, 'sine', f * 5.4, t, 0.025 * vol, 0.05); }
    function bass(m, t){ const f = hz(m); tone(music, 'sine', f, t, 0.34, 0.42, 0.012); tone(music, 'triangle', f * 2, t, 0.07, 0.2, 0.012); }
    function comp(ch, t){ ch.forEach(m => tone(music, 'triangle', hz(m), t, 0.035, 0.22, 0.01)); }
    function noise(dest, t, peak, decay, type, freq){
      const s = ac.createBufferSource(); s.buffer = noiseBuf;
      const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq;
      const a = ac.createGain(); a.gain.setValueAtTime(peak, t); a.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      s.connect(f); f.connect(a); a.connect(dest); s.start(t); s.stop(t + decay + 0.02);
    }
    function thump(dest, t, peak){ const o = tone(dest, 'sine', 130, t, peak, 0.16, 0.004); o.frequency.exponentialRampToValueAtTime(48, t + 0.14); }
    function schedule(){
      if (!ac) return;
      while (nextT < ac.currentTime + 0.14) {
        const bar = Math.floor(step / 8) % 8, s = step % 8, t = nextT;
        const n = MEL[bar][s]; if (n) kalimba(music, n, t, 1);
        if (s === 0 || s === 4) bass(BASS[bar], t); else if (s === 6) bass(BASS[bar] + 7, t);
        if (s === 2 || s === 6) comp(CHORD[bar], t);
        noise(music, t, (s % 2 ? 0.05 : 0.028), 0.045, 'highpass', 6000);
        if (s === 2 || s === 6) tone(music, 'sine', 820, t, 0.07, 0.06, 0.002);
        if (s === 0 || s === 4) thump(music, t, 0.22);
        nextT += 60 / bpm / 2; step++;
      }
    }
    return {
      unlock(){ if (!ensure()) return; if (ac.state !== 'running') ac.resume(); },
      startMusic(b, vol){
        if (!ensure()) return; this.stopMusic(true);
        bpm = b || 108; musicVol = vol || 0.55; step = 0; nextT = ac.currentTime + 0.06;
        music.gain.cancelScheduledValues(ac.currentTime); music.gain.setValueAtTime(musicVol, ac.currentTime);
        timer = setInterval(schedule, 25); schedule();
      },
      stopMusic(silent){
        if (timer) { clearInterval(timer); timer = null; }
        if (ac && !silent) { const t = ac.currentTime; music.gain.cancelScheduledValues(t); music.gain.setValueAtTime(music.gain.value, t); music.gain.linearRampToValueAtTime(0.0001, t + 0.25); }
      },
      hurry(){ bpm = 132; },
      pause(){ if (ac && ac.state === 'running') ac.suspend(); },
      resume(){ if (ac && ac.state !== 'running') ac.resume(); },
      tick(hi){ if (!ensure()) return; tone(sfx, 'sine', hi ? 1046 : 784, ac.currentTime, 0.18, 0.18, 0.003); },
      eat(supp){ if (!ac) return; const t = ac.currentTime; kalimba(sfx, supp ? 91 : 88, t, 0.9); kalimba(sfx, supp ? 96 : 91, t + 0.07, 0.9); },
      kick(ok){ if (!ac) return; const t = ac.currentTime; noise(sfx, t, 0.22, 0.16, 'bandpass', 1400); thump(sfx, t, 0.4); if (ok) kalimba(sfx, 84, t + 0.06, 0.7); },
      bad(severe){ if (!ac) return; const t = ac.currentTime;
        [[58,0],[55,0.16]].concat(severe ? [[51,0.34],[46,0.54]] : []).forEach(x => { tone(sfx, 'triangle', hz(x[0]), t + x[1], 0.26, 0.3, 0.01); tone(sfx, 'sine', hz(x[0]) * 1.03, t + x[1], 0.12, 0.3, 0.01); }); },
      nope(){ if (!ac) return; const t = ac.currentTime; tone(sfx, 'triangle', hz(67), t, 0.2, 0.18, 0.01); tone(sfx, 'triangle', hz(64), t + 0.12, 0.2, 0.22, 0.01); },
      miss(){ if (!ac) return; const t = ac.currentTime; noise(sfx, t, 0.12, 0.25, 'lowpass', 900); },
      star(i){ if (!ensure()) return; kalimba(sfx, [84, 88, 91][i] || 96, ac.currentTime, 1); },
      finish(){ if (!ac) return; const t = ac.currentTime + 0.3; [72,76,79,84].forEach((m, i) => kalimba(sfx, m, t + i * 0.13, 1)); },
      setMute(v){ if (ac) { const t = ac.currentTime; master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(v ? 0 : 0.9, t, 0.03); } }
    };
  })();

  // ---------- 念食物名字（兒童模式；系統語音，沒有中文語音就不念） ----------
  const Voice = {
    ok: 'speechSynthesis' in window, v: null,
    pick(){ if (!this.ok) return; const vs = speechSynthesis.getVoices();
      this.v = vs.find(v => /zh[-_]TW/i.test(v.lang)) || vs.find(v => /zh[-_](HK|Hant)/i.test(v.lang)) || vs.find(v => /^zh/i.test(v.lang)) || null; },
    say(t){
      if (!this.ok || SV.mute) return;
      try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-TW'; if (this.v) u.voice = this.v; u.rate = 0.95; u.pitch = 1.1; speechSynthesis.speak(u); } catch (e) {}
    },
    stop(){ if (this.ok) try { speechSynthesis.cancel(); } catch (e) {} }
  };
  if (Voice.ok) { Voice.pick(); speechSynthesis.onvoiceschanged = () => Voice.pick(); }

  // ---------- 遊戲狀態 ----------
  let S = null, track = 'norm', lvIdx = 0, paused = false, animId = null, lt = 0;
  const elTip = $('tip'), bEat = $('bEat'), bKick = $('bKick');

  function pickFood(prev){
    const L = S.lv, pool = L.foods.map(id => F.byId[id]);
    const good = pool.filter(f => f.cat === 'g'), supp = pool.filter(f => f.cat === 's'), bad = pool.filter(isBad);
    const wRand = arr => { let tot = arr.reduce((s, i) => s + i.w, 0), r = Math.random() * tot; for (const i of arr) { r -= i.w; if (r <= 0) return i; } return arr[arr.length - 1]; };
    for (let k = 0; k < 6; k++) {
      const r = Math.random(), sp = supp.length ? (L.suppP || 0) : 0;
      const f = r < sp ? wRand(supp) : r < sp + L.badP ? wRand(bad) : wRand(good);
      if (!prev || f.id !== prev) return f;
    }
    return wRand(good);
  }
  function pushItem(x){
    const last = S.queue[S.queue.length - 1];
    S.queue.push({ food: pickFood(last && last.food.id), x: x, wait: 0, tried: false });
  }

  function newState(){
    const L = TRACK[track][lvIdx];
    return { lv: L, kids: track === 'kids', pig: SV.pig, running: true, over: false, countdown: 1.5, time: L.time || 0,
      score: 0, combo: 0, maxCombo: 0, served: 0, mistakes: 0, queue: [], fx: [], floats: [], stun: 0, stunDur: 0,
      pose: 'front', poseT: 0, shakeT: 0, log: [], lastAdv: 0, stunSevere: false, bubble: null, belt: 0, beltTarget: 0, screenShake: 0, newBook: [], hurried: false,
      stats: { eatOk: 0, kickOk: 0, eatBad: 0, kickBad: 0, miss: 0 } };
  }

  function setTip(txt, cls){ elTip.textContent = txt; elTip.className = cls || ''; }
  // 直放時提示下面列最近處理的 4 盤（橫放藏起來）
  function logAdd(f, ok, label){
    S.log.unshift({ f, ok, label }); if (S.log.length > 4) S.log.pop();
    paintLog();
  }
  function paintLog(){
    $('log').innerHTML = (S ? S.log : []).map(l => '<li class="' + (l.ok ? '' : 'ng') + '"><img src="' + IMG[l.f.id].src + '" alt=""><div><b>' + l.f.n + '　' + l.label + '</b><br><span>' +
      (S.kids ? (KID_TIP[l.f.id] || l.f.tip) : l.f.tip) + '</span></div></li>').join('');
  }
  function addFloat(t, c){ S.floats.push({ t, c, age: 0, dur: 0.9, x: 610 + (Math.random() - .5) * 50 }); }
  function setPose(p, t){ S.pose = p; S.poseT = t; }
  function collect(f){
    if (SV.book[f.id]) return;
    SV.book[f.id] = 1; S.newBook.push(f.id); save();
  }
  function announce(){
    const a = S.queue[0];
    if (S.kids && a) Voice.say(a.food.n);
  }

  function act(type){
    if (!S || !S.running || paused || S.countdown > 0 || S.stun > 0 || S.over) return;
    const it = S.queue[0]; if (!it) return;
    if (S.kids && (Math.abs(it.x - CX) > 30 || performance.now() - S.lastAdv < 250)) return;   // 小朋友常連點，第二下不要算到下一盤
    const f = it.food, bad = isBad(f), right = (type === 'eat') !== bad;
    const P = PIGS[S.pig];

    if (S.kids) {
      if (!right) {           // 兒童模式：搖頭提示，盤子留著，亮起正確的按鈕
        if (!it.tried) { S.mistakes++; it.tried = true; }
        S.shakeT = 0.55; setPose('front', 0);
        S.bubble = { t: bad ? '不能吃！' : '可以吃喔！', c: bad ? '#C05040' : '#5E8C4A', age: 0 };
        Snd.nope();
        Voice.say(bad ? f.n + '不能吃，把它踢掉。' : f.n + '可以吃喔，按吃。');
        setTip(KID_TIP[f.id] || f.tip, bad ? 'bad' : 'good');
        (bad ? bKick : bEat).classList.add('hint'); (bad ? bEat : bKick).classList.remove('hint');
        updateHUD(); return;
      }
      bEat.classList.remove('hint'); bKick.classList.remove('hint');
    }
    const fixed = S.kids && it.tried;

    S.queue.shift();
    if (type === 'eat') {
      S.fx.push({ food: f, type: 'eat', t: 0, dur: 0.18 });
      if (bad) {
        const d = (f.cat === 'x' ? 1.0 : 0.5) * (P.stunMul || 1);
        S.stun = d; S.stunDur = d; S.stunSevere = f.cat === 'x'; S.combo = 0; S.screenShake = 0.25; S.stats.eatBad++;
        setPose(PIMG[S.pig].sick ? 'sick' : 'grr', d); Snd.bad(f.cat === 'x');
        setTip(f.n + '：' + f.tip, 'bad');
        logAdd(f, false, f.cat === 'x' ? '❌ 吃到劇毒' : '❌ 吃錯了');
      } else {
        const cap = P.comboCap || 10;
        const gain = S.kids ? 0 : f.sc + (P.eatBonus || 0) + Math.min(S.combo, cap);
        S.score += gain; S.combo++; S.stats.eatOk++;
        setPose('eat', 0.38); Snd.eat(f.cat === 's');
        if (!S.kids) addFloat('+' + gain, f.cat === 's' ? '#4E7AB0' : '#5E8C4A'); else addFloat('好吃！', '#5E8C4A');
        if (!it.tried) collect(f);
        setTip((S.kids ? (KID_TIP[f.id] || f.tip) : f.n + '：' + f.tip), 'good');
        logAdd(f, true, fixed ? '✅ 改對了' : '✅ 吃對');
      }
    } else {
      S.fx.push({ food: f, type: 'kick', t: 0, dur: 0.55 });
      setPose('q34', 0.24);
      if (bad) {
        const cap = P.comboCap || 10;
        const gain = S.kids ? 0 : f.sc + (P.kickBonus || 0) + Math.min(S.combo, cap);
        S.score += gain; S.combo++; S.stats.kickOk++;
        addFloat(S.kids ? '踢得好！' : '踢得好 +' + gain, '#D68A3C'); Snd.kick(true);
        if (!it.tried) collect(f);
        setTip(S.kids ? (KID_TIP[f.id] || f.tip) : f.n + '：' + f.tip, 'good');
        logAdd(f, true, fixed ? '✅ 改對了' : '✅ 踢掉');
      } else {
        S.combo = 0; S.stats.kickBad++;
        addFloat('可惜！這個能吃', '#8A6238'); Snd.kick(false);
        setTip(f.n + '：' + f.tip + '（這個可以吃）', 'bad');
        logAdd(f, false, '❌ 踢掉能吃的');
      }
    }
    if (S.combo > S.maxCombo) S.maxCombo = S.combo;
    if (!S.kids && S.combo > 0 && S.combo % 5 === 0 && S.pose === 'eat') setPose('pop', 0.5);
    S.served++;
    advance();
  }

  function advance(){
    S.beltTarget += 1; S.lastAdv = performance.now();
    const cur = S;
    if (S.kids && S.served >= S.lv.plates) { S.running = false; setTimeout(() => { if (S === cur) finish(); }, 650); updateHUD(); return; }
    if (!S.kids || S.served + S.queue.length < S.lv.plates) pushItem(SLOT[SLOT.length - 1] + 140);
    if (S.queue[0]) S.queue[0].wait = 0;
    setTimeout(() => { if (S === cur && S.running) announce(); }, 220);
    updateHUD();
  }

  function missFront(){
    const it = S.queue.shift(); if (!it) return;
    S.fx.push({ food: it.food, type: 'miss', t: 0, dur: 0.45 });
    S.combo = 0; S.stats.miss++;
    addFloat('轉走了…', '#8A6238'); Snd.miss();
    setTip(it.food.n + (isBad(it.food) ? ' 溜走了，下次記得踢掉。' : ' 轉走了，下次要快一點。'), 'bad');
    logAdd(it.food, false, '💨 轉走了');
    advance();
  }

  function starsNow(){
    if (!S) return 0;
    if (S.kids) return S.mistakes === 0 ? 3 : S.mistakes <= 2 ? 2 : 1;
    const t = S.lv.stars; return S.score >= t[2] ? 3 : S.score >= t[1] ? 2 : S.score >= t[0] ? 1 : 0;
  }

  function updateHUD(){
    if (!S) return;
    const L = S.lv;
    if (S.kids) {
      $('hTime').textContent = '🍽 ' + Math.min(S.served + (S.running ? 1 : 0), L.plates) + '/' + L.plates;
      $('hTime').className = 'tm';
      const st = starsNow(); $('hKids').innerHTML = '★'.repeat(st) + '<i>' + '★'.repeat(3 - st) + '</i>';
      $('hScore').textContent = '';
    } else {
      $('hTime').textContent = '⏱ ' + Math.max(0, S.time).toFixed(1);
      $('hTime').className = 'tm' + (S.time <= 5 && S.running ? ' low' : '');
      const top = L.stars[2];
      $('hFill').style.width = Math.min(100, S.score / top * 100) + '%';
      $('hMeter').querySelectorAll('.mk').forEach((m, i) => m.classList.toggle('on', S.score >= L.stars[i]));
      $('hScore').textContent = '🏆 ' + S.score;
    }
    const off = !S.running || S.countdown > 0 || S.stun > 0;
    bEat.classList.toggle('off', off); bKick.classList.toggle('off', off);
  }

  function update(dt){
    S.queue.forEach((it, i) => { const tx = SLOT[Math.min(i, SLOT.length - 1)]; it.x += (tx - it.x) * Math.min(1, dt * 16); });
    for (let i = S.fx.length - 1; i >= 0; i--) { S.fx[i].t += dt; if (S.fx[i].t > S.fx[i].dur) S.fx.splice(i, 1); }
    for (let i = S.floats.length - 1; i >= 0; i--) { S.floats[i].age += dt; if (S.floats[i].age > S.floats[i].dur) S.floats.splice(i, 1); }
    if (S.bubble) { S.bubble.age += dt; if (S.bubble.age > 1.6) S.bubble = null; }
    if (S.shakeT > 0) S.shakeT = Math.max(0, S.shakeT - dt);
    S.belt += (S.beltTarget - S.belt) * Math.min(1, dt * 16);
    if (!S.running) return;
    if (S.countdown > 0) {
      const before = S.countdown; S.countdown -= dt;
      if (before > 0.5 && S.countdown <= 0.5) Snd.tick(true);
      if (S.countdown <= 0) { Snd.startMusic(S.kids ? 96 : 108, S.kids ? 0.3 : 0.55); announce(); }
      updateHUD(); return;
    }
    if (S.stun > 0) S.stun = Math.max(0, S.stun - dt);
    if (S.screenShake > 0) S.screenShake = Math.max(0, S.screenShake - dt);
    if (S.poseT > 0) { S.poseT -= dt; if (S.poseT <= 0) S.pose = 'front'; }
    if (!S.kids) {
      S.time -= dt;
      if (S.time <= 10 && !S.hurried) { S.hurried = true; Snd.hurry(); }
      const a = S.queue[0];
      if (S.lv.wait && a && Math.abs(a.x - CX) < 30 && S.stun <= 0) { a.wait += dt; if (a.wait >= S.lv.wait) missFront(); }
      if (S.time <= 0) { S.time = 0; S.running = false; finish(); }
    }
    updateHUD();
  }

  // ---------- 繪製 ----------
  function rr(x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawScene(){
    ctx.fillStyle = '#FFF3E0'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FBE6CC';
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(50 + i * 100 + (j % 2) * 50, 120 + j * 80, 7, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#7A4E2E'; ctx.fillRect(0, 0, W, 14);
    for (let i = 0; i < 5; i++) {
      const x = i * 160 + 6;
      ctx.fillStyle = '#C05040'; rr(x, 10, 148, 62, 12); ctx.fill();
      ctx.fillStyle = '#FFF8F0'; ctx.beginPath(); ctx.arc(x + 74, 44, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#C05040'; ctx.beginPath(); ctx.arc(x + 68, 40, 2.6, 0, Math.PI * 2); ctx.arc(x + 80, 40, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 74, 48, 3.4, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  function drawBelt(){
    const y = BELT_Y;
    ctx.fillStyle = '#8A6238'; ctx.fillRect(0, y - 62, W, 14);
    ctx.fillStyle = '#5C4A3A'; ctx.fillRect(0, y - 48, W, 96);
    ctx.fillStyle = '#6E5A48';
    const off = ((S ? S.belt : 0) * 150) % 75;
    for (let x = -75; x < W + 150; x += 75) { rr(x - off + 8, y - 42, 59, 84, 8); ctx.fill(); }
    ctx.fillStyle = '#B07A4A'; ctx.fillRect(0, y + 48, W, H - y - 48);
    ctx.fillStyle = '#9C6A3E'; ctx.fillRect(0, y + 48, W, 8);
    ctx.strokeStyle = 'rgba(255,216,138,.95)'; ctx.lineWidth = 5; ctx.setLineDash([14, 10]);
    rr(CX - 84, y - 56, 168, 112, 22); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1;
  }
  function drawPlate(x, y, s){
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, y + 30 * s, 62 * s, 15 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFF8F0'; ctx.strokeStyle = '#7A4E2E'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y + 24 * s, 62 * s, 17 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#E6C9A8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y + 23 * s, 44 * s, 10 * s, 0, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1;
  }
  function drawFood(f, x, y, size, rot, alpha){
    const im = IMG[f.id]; if (!im || !im.naturalWidth) return;
    ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.translate(x, y); if (rot) ctx.rotate(rot);
    ctx.drawImage(im, -size / 2, -size / 2, size, size); ctx.restore();
  }
  function drawQueue(){
    for (let i = S.queue.length - 1; i >= 0; i--) {
      const it = S.queue[i];
      const k = Math.max(0, Math.min(1, (it.x - CX) / 160)), s = 1 - 0.3 * k;
      drawPlate(it.x, BELT_Y, s);
      drawFood(it.food, it.x, BELT_Y - 22 * s, 112 * s, 0, 1);
    }
    const a = S.queue[0];
    if (a && Math.abs(a.x - CX) < 40) {
      if (S.lv.wait && S.running && S.countdown <= 0) {      // 剩餘時間圈
        const p = Math.max(0, 1 - a.wait / S.lv.wait);
        ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.arc(CX, BELT_Y - 22, 70, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = p > 0.5 ? '#5E8C4A' : p > 0.25 ? '#D68A3C' : '#C05040';
        ctx.beginPath(); ctx.arc(CX, BELT_Y - 22, 70, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); ctx.stroke();
        ctx.lineWidth = 1; ctx.lineCap = 'butt';
      }
      const fs = S.kids ? 28 : 24;
      ctx.font = 'bold ' + fs + 'px "Noto Sans TC",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const tw = ctx.measureText(a.food.n).width + 36;
      ctx.fillStyle = '#FFF8F0'; ctx.strokeStyle = '#7A4E2E'; ctx.lineWidth = 3;
      rr(CX - tw / 2, 447, tw, fs + 16, (fs + 16) / 2); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = '#7A4E2E'; ctx.fillText(a.food.n, CX, 447 + (fs + 16) / 2 + 1);
    }
  }
  // 天竺鼠：以正面圖的高度定比例（各姿勢同一比例），腳藏在吧台後面
  const PIG_H = 236, PIG_BOTTOM = 346;
  function pigScale(){ const fr = PIMG[S.pig] && PIMG[S.pig].front; return fr && fr.naturalHeight ? PIG_H / fr.naturalHeight : 0; }
  function pigImg(pose){ const set = PIMG[S.pig] || {}; const im = set[pose]; return im && im.naturalWidth ? im : set.front; }
  function mouthPos(){
    const k = pigScale();
    if (S.pose === 'eat') { const im = pigImg('eat'); return [CX + 28, PIG_BOTTOM - im.naturalHeight * k * 0.42]; }
    return [CX, PIG_BOTTOM - PIG_H * 0.36];
  }
  function drawPig(){
    const k = pigScale(); if (!k) return;
    const im = pigImg(S.pose); if (!im || !im.naturalWidth) return;
    const w = im.naturalWidth * k, h = im.naturalHeight * k, now = performance.now();
    let x = CX - w / 2, y = PIG_BOTTOM - h, flip = false;
    if (S.pose === 'eat') x = CX + 28 - w * 0.93;               // 嘴巴對準盤子上方
    if (S.pose === 'q34') { flip = true; x -= 18; }             // 轉身把盤子推走
    if (S.pose === 'pop') y -= Math.sin(Math.max(0, S.poseT) / 0.5 * Math.PI) * 46;
    if (S.stun > 0) x += Math.sin(now / 28) * 7;
    if (S.shakeT > 0) x += Math.sin(now / 45) * 12 * (S.shakeT / 0.55);
    if (S.pose === 'front' && !(S.stun > 0) && !(S.shakeT > 0)) y += Math.sin(now / 420) * 2.5;
    ctx.save();
    if (flip) { ctx.translate(x + w / 2, 0); ctx.scale(-1, 1); ctx.translate(-(x + w / 2), 0); }
    ctx.drawImage(im, x, y, w, h);
    ctx.restore();
    if (S.stun > 0) { ctx.fillStyle = 'rgba(143,191,106,.28)'; ctx.beginPath(); ctx.ellipse(CX, PIG_BOTTOM - h * 0.55, w * 0.5, h * 0.48, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  function drawFx(){
    for (const e of S.fx) {
      const p = e.t / e.dur;
      if (e.type === 'eat') {
        const m = mouthPos(), x = CX + (m[0] - CX) * p, y = (BELT_Y - 22) + (m[1] - (BELT_Y - 22)) * p;
        drawFood(e.food, x, y, 112 * (1 - 0.75 * p), 0, 1);
      } else if (e.type === 'kick') {
        const x = CX - 620 * p, y = (BELT_Y - 22) - 520 * p + 560 * p * p;
        drawFood(e.food, x, y, 112, -p * 9, 1 - p * 0.3);
        if (p < 0.35) {
          ctx.strokeStyle = '#C05040'; ctx.lineWidth = 6; ctx.lineCap = 'round';
          for (let k = 0; k < 3; k++) { const a = -2.6 + k * 0.5; ctx.beginPath(); ctx.moveTo(360 + Math.cos(a) * 30, BELT_Y - 30 + Math.sin(a) * 30); ctx.lineTo(360 + Math.cos(a) * 58, BELT_Y - 30 + Math.sin(a) * 58); ctx.stroke(); }
          ctx.lineWidth = 1; ctx.lineCap = 'butt';
        }
      } else {                                                   // 轉走：沿輸送帶往左滑出去
        const x = CX - 480 * p;
        drawPlate(x, BELT_Y, 1); drawFood(e.food, x, BELT_Y - 22, 112, 0, 1 - p * 0.6);
      }
    }
  }
  function drawStun(){
    if (!(S.stun > 0)) return;
    const w = 210, cx = 136, p = S.stun / S.stunDur;
    ctx.fillStyle = '#FFF8F0'; ctx.strokeStyle = '#7A4E2E'; ctx.lineWidth = 3;
    rr(cx - w / 2 - 12, 150, w + 24, 84, 16); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
    ctx.font = 'bold 22px "Noto Sans TC",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#C05040'; ctx.fillText(S.stunSevere ? '劇毒！肚子好痛' : '吃錯了！肚子痛', cx, 172);
    ctx.font = 'bold 17px "Noto Sans TC",sans-serif'; ctx.fillStyle = '#7A4E2E';
    ctx.fillText('麻痺中 ' + S.stun.toFixed(1) + ' 秒・按鍵無效', cx, 198);
    ctx.fillStyle = '#EBD9C4'; rr(cx - w / 2, 214, w, 10, 5); ctx.fill();
    ctx.fillStyle = '#C05040'; rr(cx - w / 2, 214, Math.max(10, w * p), 10, 5); ctx.fill();
  }
  function drawBubble(){
    const b = S.bubble; if (!b) return;
    const a = b.age < 1.3 ? 1 : 1 - (b.age - 1.3) / 0.3;
    ctx.globalAlpha = Math.max(0, a);
    ctx.font = 'bold 34px "Zen Maru Gothic","Noto Sans TC",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(b.t).width + 44, x = 610, y = 150;
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = b.c; ctx.lineWidth = 5;
    rr(x - tw / 2, y - 34, tw, 68, 30); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - tw / 2 + 20, y + 20); ctx.lineTo(x - tw / 2 - 24, y + 52); ctx.lineTo(x - tw / 2 + 50, y + 32); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = b.c; ctx.fillText(b.t, x, y + 1);
    ctx.globalAlpha = 1; ctx.lineWidth = 1;
  }
  function drawFloats(){
    for (const f of S.floats) {
      const p = f.age / f.dur;
      ctx.globalAlpha = 1 - p * p;
      ctx.font = 'bold 32px "Baloo 2","Noto Sans TC",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 6; ctx.strokeStyle = '#FFF8F0'; ctx.lineJoin = 'round';
      const y = 250 - p * 46;
      ctx.strokeText(f.t, f.x, y); ctx.fillStyle = f.c; ctx.fillText(f.t, f.x, y);
      ctx.globalAlpha = 1; ctx.lineWidth = 1;
    }
    if (!S.kids && S.combo >= 3) {
      ctx.font = 'bold 26px "Baloo 2","Noto Sans TC",sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 5; ctx.strokeStyle = '#FFF8F0'; ctx.strokeText('連擊 ×' + S.combo, 24, 110);
      ctx.fillStyle = '#D68A3C'; ctx.fillText('連擊 ×' + S.combo, 24, 110); ctx.lineWidth = 1;
    }
  }
  function drawCountdown(){
    if (!(S.countdown > 0)) return;
    ctx.fillStyle = 'rgba(255,244,232,.55)'; ctx.fillRect(0, 0, W, H);
    ctx.font = 'bold 72px "Baloo 2","Noto Sans TC",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 10; ctx.strokeStyle = '#FFF8F0'; ctx.lineJoin = 'round';
    const t = S.countdown > 0.5 ? '預備…' : '開始！';
    ctx.strokeText(t, CX, 230); ctx.fillStyle = '#C05040'; ctx.fillText(t, CX, 230); ctx.lineWidth = 1;
  }
  function render(){
    ctx.save();
    if (S && S.screenShake > 0) { const k = S.screenShake * 30; ctx.translate((Math.random() - .5) * k, (Math.random() - .5) * k); }
    drawScene();
    if (S) { drawPig(); drawBelt(); drawQueue(); drawFx(); drawStun(); drawBubble(); drawFloats(); drawCountdown(); }
    ctx.restore();
  }
  function loop(ts){
    if (!$('play').classList.contains('on')) { animId = null; return; }
    const dt = Math.min(0.1, (ts - lt) / 1000); lt = ts;
    if (S && !paused) update(dt);
    render();
    animId = requestAnimationFrame(loop);
  }

  // 畫布塞進 #cvbox，維持 8:5，依螢幕密度放大避免模糊
  function fit(){
    const box = $('cvbox'), bw = box.clientWidth, bh = box.clientHeight;
    if (!bw || !bh) return;
    const s = Math.min(bw / W, bh / H), cw = Math.floor(W * s), ch = Math.floor(H * s);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    if (!animId) render();
  }
  window.addEventListener('resize', () => requestAnimationFrame(fit));

  // ---------- 畫面切換 ----------
  function show(id){ document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id)); }
  function ov(id, on){ $(id).classList.toggle('on', !!on); }
  const starStr = n => '★'.repeat(n) + '<i>' + '★'.repeat(3 - n) + '</i>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const chip = id => { const f = F.byId[id]; return '<span class="chip c-' + f.cat + '"><img src="' + IMG[id].src + '" alt="">' + esc(f.n) + '<em>' + CAT_TXT[f.cat] + '</em></span>'; };
  const trackStars = t => TRACK[t].reduce((s, l) => s + (SV.stars[l.id] || 0), 0);
  const unlocked = (t, i) => i === 0 || (SV.stars[TRACK[t][i - 1].id] || 0) >= 1;

  function paintTitle(){
    $('pigs').innerHTML = PIG_IDS.map(p => '<button class="pig' + (SV.pig === p ? ' on' : '') + '" data-p="' + p + '"><img src="' + pigSrc(p, 'front') + '" alt=""><b>' + PIGS[p].n + '</b><span>' + PIGS[p].tag + '</span></button>').join('');
    const P = PIGS[SV.pig];
    $('trait').innerHTML = '<b>' + P.n + '・' + P.tag + '</b>：' + P.trait + '<br><span style="font-size:12px;color:var(--hint)">特長只在正式營業有效；兒童模式四隻都一樣。</span>';
    $('stNorm').textContent = '★ ' + trackStars('norm') + '/18';
    $('stKids').textContent = '★ ' + trackStars('kids') + '/12';
    paintBookN(); paintMute();
  }
  function paintBookN(){
    const n = Object.keys(SV.book).filter(id => F.byId[id]).length, all = F.FOODS.length;
    $('bookN').innerHTML = n + '/' + all + (n >= all ? ' <span class="badge">🏅 營養師</span>' : '');
  }
  function paintMute(){ $('goMute').textContent = SV.mute ? '🔇 聲音關' : '🔊 聲音開'; }
  $('pigs').addEventListener('click', e => {
    const b = e.target.closest('.pig'); if (!b) return;
    SV.pig = b.dataset.p; save(); paintTitle();
  });
  $('goMute').addEventListener('click', () => { SV.mute = !SV.mute; save(); Snd.setMute(SV.mute); if (SV.mute) Voice.stop(); paintMute(); });

  function openLevels(t){
    track = t; show('levels');
    $('lvTitle').textContent = t === 'kids' ? '🧒 兒童模式' : '🍣 正式營業';
    $('lvSum').textContent = '★ ' + trackStars(t) + '/' + TRACK[t].length * 3;
    const firstOpen = TRACK[t].findIndex((l, i) => unlocked(t, i) && !SV.stars[l.id]);
    $('lvList').innerHTML = TRACK[t].map((l, i) => {
      const lock = !unlocked(t, i), st = SV.stars[l.id] || 0;
      const sub = t === 'kids' ? '顧好 ' + l.plates + ' 盤' : l.time + ' 秒' + (SV.best[l.id] ? '・最高 ' + SV.best[l.id] + ' 分' : '');
      return '<button class="lv' + (lock ? ' lock' : '') + (i === firstOpen ? ' next' : '') + '" data-i="' + i + '"' + (lock ? ' aria-disabled="true"' : '') + '>' +
        '<div class="n">第 ' + (i + 1) + ' 關</div><b>' + esc(l.name) + '</b><div class="s">' + starStr(st) + '</div><div class="bs">' + sub + '</div></button>';
    }).join('');
  }
  $('lvList').addEventListener('click', e => {
    const b = e.target.closest('.lv'); if (!b || b.classList.contains('lock')) return;
    openIntro(+b.dataset.i);
  });
  $('lvBack').addEventListener('click', () => { show('title'); paintTitle(); });
  $('goNorm').addEventListener('click', () => openLevels('norm'));
  $('goKids').addEventListener('click', () => openLevels('kids'));

  function openIntro(i){
    lvIdx = i;
    const L = TRACK[track][i], P = PIGS[SV.pig];
    const prev = i > 0 ? TRACK[track][i - 1].foods : [];
    const fresh = L.foods.filter(id => prev.indexOf(id) < 0);
    let h = '<button class="ib xb" data-close="ovIntro" aria-label="關閉">✕</button><h2>第 ' + (i + 1) + ' 關・' + esc(L.name) + '</h2>';
    if (track === 'kids') {
      h += '<div class="goal">把 <b>' + L.plates + '</b> 盤食物處理完，不計時，慢慢來。<br>能吃的按 <b style="color:var(--green)">😋 吃</b>，不能吃的按 <b style="color:var(--red)">🦶 踢掉</b>。<br>' +
           '<span class="gs">★★★</span> 全部答對　<span class="gs">★★</span> 錯 1～2 次　<span class="gs">★</span> 做完就有</div>';
    } else {
      h += '<p>' + esc(L.desc) + '</p><div class="goal">' + L.time + ' 秒內拿到 <b>' + L.stars[0] + '</b> 分過關<br>' +
           '<span class="gs">★</span> ' + L.stars[0] + '　<span class="gs">★★</span> ' + L.stars[1] + '　<span class="gs">★★★</span> ' + L.stars[2] + '<br>' +
           '<span style="font-size:13px">上桌：' + P.n + '（' + P.tag + '）：' + esc(P.trait) + '</span></div>';
    }
    h += '<div style="font-size:13.5px;color:var(--hint);margin-top:8px">' + (i === 0 ? '這關會出現的食物' : fresh.length ? '這關新出現的食物' : '食物和上一關一樣') + '</div>';
    if (fresh.length) h += '<div class="chips">' + fresh.map(chip).join('') + '</div>';
    h += '<div class="btns stick"><button class="btn main" id="introGo">開始</button></div>';
    $('introBody').innerHTML = h; ov('ovIntro', 1);
    $('introGo').addEventListener('click', () => { ov('ovIntro', 0); startLevel(); });
  }

  // ---------- 開局、結算 ----------
  function startLevel(){
    ['ovPause', 'ovResult', 'ovIntro'].forEach(id => ov(id, 0));
    loadPig(SV.pig);
    Snd.unlock(); Snd.tick(false);
    if (track === 'kids') Voice.say('開店囉！');                 // iOS 要在按鈕的手勢裡先念一次，之後才念得出來
    S = newState(); paused = false;
    SLOT.forEach((x, i) => pushItem(x + 60 * i + 200));
    bEat.classList.remove('hint'); bKick.classList.remove('hint');
    const L = S.lv;
    $('hMeter').style.display = S.kids ? 'none' : '';
    $('hKids').style.display = S.kids ? '' : 'none';
    if (!S.kids) $('hMeter').innerHTML = '<div class="f" id="hFill"></div>' + L.stars.map((v, i) => '<span class="mk" style="left:' + (i === 2 ? 96 : v / L.stars[2] * 100) + '%">★</span>').join('');
    setTip(S.kids ? '盤子轉到面前會念名字。能吃就按「吃」，不能吃就按「踢掉」。' : '看清楚轉盤送來的食物：能吃就吃，不能吃就踢掉！', '');
    paintLog(); show('play'); fit(); updateHUD();
    lt = performance.now(); if (!animId) animId = requestAnimationFrame(loop);
  }

  function finish(){
    if (!S || S.over) return;
    S.over = true; S.running = false;
    Snd.stopMusic(); Snd.finish(); Voice.stop();
    bEat.classList.remove('hint'); bKick.classList.remove('hint');
    const L = S.lv, st = starsNow(), id = L.id;
    const firstClear = st >= 1 && !(SV.stars[id] >= 1);
    if (st > (SV.stars[id] || 0)) SV.stars[id] = st;
    let newBest = false;
    if (!S.kids && S.score > (SV.best[id] || 0)) { SV.best[id] = S.score; newBest = true; }
    save(); updateHUD();
    const list = TRACK[track], hasNext = lvIdx + 1 < list.length, nextOpen = hasNext && unlocked(track, lvIdx + 1);
    let h = '<h2>' + (st ? (S.kids ? '顧店完成！' : '過關！') : '差一點！') + '</h2>';
    h += '<div class="rstars">' + [0, 1, 2].map(i => '<span class="' + (i < st ? 'on' : '') + '" style="animation-delay:' + (0.25 + i * 0.35) + 's">★</span>').join('') + '</div>';
    if (S.kids) {
      h += '<div class="rnote">' + (S.mistakes ? '按錯 ' + S.mistakes + ' 次，每一盤最後都處理對了。' : '全部一次就答對！') + '</div>';
    } else {
      h += '<div class="rscore">🏆 ' + S.score + ' 分</div>';
      h += '<div class="rnote">' + (st >= 3 ? '三顆星！' : st ? '再拿 ' + (L.stars[st] - S.score) + ' 分就有 ' + (st + 1) + ' 顆星' : '還差 ' + (L.stars[0] - S.score) + ' 分過關') + (newBest && st ? '・刷新這關最高分' : '') + '</div>';
      const s2 = S.stats;
      h += '<div class="rstat">吃對 ' + s2.eatOk + '・踢對 ' + s2.kickOk + '・吃錯 ' + s2.eatBad + '・踢錯 ' + s2.kickBad + (L.wait ? '・轉走 ' + s2.miss : '') + '・最高連擊 ' + S.maxCombo + '</div>';
    }
    if (S.newBook.length) h += '<div style="font-size:13.5px;color:var(--hint);margin-top:10px">新收進圖鑑（' + S.newBook.length + '）</div><div class="chips">' + S.newBook.map(chip).join('') + '</div>';
    if (firstClear && hasNext) h += '<div class="rnote" style="margin-top:8px">🔓 第 ' + (lvIdx + 2) + ' 關開放了</div>';
    if (firstClear && !hasNext) h += '<div class="rnote" style="margin-top:8px">🎉 ' + (S.kids ? '兒童模式' : '正式營業') + '全部過關！</div>';
    h += '<div class="btns stick">' + (nextOpen ? '<button class="btn main" id="rNext">下一關</button>' : '') +
         '<button class="btn' + (nextOpen ? '' : ' main') + '" id="rRetry">再玩一次</button><button class="btn" id="rList">關卡列表</button></div>';
    const cur = S;
    setTimeout(() => {
      if (S !== cur || !S.over) return;
      $('resBody').innerHTML = h; ov('ovResult', 1);
      for (let i = 0; i < st; i++) setTimeout(() => Snd.star(i), 250 + i * 350);
      if (S.kids) Voice.say(st >= 3 ? '全部答對，好厲害！' : '顧店完成！');
      const go = (id2, fn) => { const b = $(id2); if (b) b.addEventListener('click', () => { ov('ovResult', 0); fn(); }); };
      go('rNext', () => { openLevels(track); openIntro(lvIdx + 1); });
      go('rRetry', () => startLevel());
      go('rList', () => openLevels(track));
    }, 700);
  }

  // ---------- 暫停 ----------
  function pause(){ if (!S || S.over || !S.running || paused) return; paused = true; Snd.pause(); Voice.stop(); ov('ovPause', 1); }
  function resume(){ paused = false; ov('ovPause', 0); lt = performance.now(); Snd.resume(); }
  $('bPause').addEventListener('click', pause);
  $('pResume').addEventListener('click', resume);
  $('pRetry').addEventListener('click', () => { ov('ovPause', 0); Snd.stopMusic(true); Snd.resume(); startLevel(); });
  $('pQuit').addEventListener('click', () => { ov('ovPause', 0); quitPlay(); openLevels(track); });
  function quitPlay(){ if (S) { S.running = false; S.over = true; } paused = false; Snd.stopMusic(true); Snd.resume(); Voice.stop(); }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (S && S.running && !S.over) pause(); else Snd.pause(); }
  });

  // ---------- 輸入 ----------
  document.addEventListener('keydown', e => {
    if (!$('play').classList.contains('on') || !S || !S.running) return;
    if (e.code === 'Escape' || e.code === 'KeyP') { paused ? resume() : pause(); return; }
    const eat = e.code === 'ArrowLeft' || e.code === 'KeyA', kick = e.code === 'ArrowRight' || e.code === 'KeyD';
    if (!eat && !kick) return;
    e.preventDefault(); if (e.repeat) return;
    act(eat ? 'eat' : 'kick');
  });
  function bindBtn(el, type){
    el.addEventListener('pointerdown', e => { e.preventDefault(); act(type); el.classList.add('pressed'); setTimeout(() => el.classList.remove('pressed'), 90); });
    el.addEventListener('contextmenu', e => e.preventDefault());
  }
  bindBtn(bEat, 'eat'); bindBtn(bKick, 'kick');
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  // ---------- 圖鑑 ----------
  function openBook(){
    const got = id => !!SV.book[id];
    const n = F.FOODS.filter(f => got(f.id)).length, all = F.FOODS.length;
    $('bkCount').innerHTML = '<b>' + n + '/' + all + '</b>' + (n >= all ? ' <span class="badge">🏅 食堂營養師</span>' : '');
    const groups = [['g', '✅ 可以吃'], ['s', '💊 保健食品'], ['m', '⚠️ 不能吃'], ['x', '☠️ 劇毒']];
    $('bkBody').innerHTML = groups.map(g => '<div class="bk-g ' + g[0] + '">' + g[1] + '</div><div class="bk">' +
      F.FOODS.filter(f => f.cat === g[0]).map(f => got(f.id)
        ? '<button class="fc" data-id="' + f.id + '"><img src="' + IMG[f.id].src + '" alt="">' + esc(f.n) + '</button>'
        : '<div class="fc lock"><img src="' + IMG[f.id].src + '" alt="">？？？</div>').join('') + '</div>').join('') +
      (n >= all ? '' : '<p style="font-size:12.5px;color:var(--hint);margin-top:12px">兒童模式收得到 10 種；其他要到正式營業才會出現，第 4 關起有 11 種容易搞混的。</p>');
    ov('ovBook', 1);
  }
  $('goBook').addEventListener('click', openBook);
  $('bkClose').addEventListener('click', () => { ov('ovBook', 0); paintBookN(); });
  $('bkBody').addEventListener('click', e => {
    const b = e.target.closest('.fc[data-id]'); if (!b) return;
    const f = F.byId[b.dataset.id];
    $('cardBody').innerHTML = '<button class="ib xb" data-close="ovCard" aria-label="關閉">✕</button><img src="' + IMG[f.id].src + '" alt=""><h2 style="margin:0">' + esc(f.n) + '</h2>' +
      '<span class="k" style="background:' + CAT_COL[f.cat] + '">' + CAT_TXT[f.cat] + '</span><p>' + esc(f.tip) + '</p>' +
      (KID_TIP[f.id] ? '<p style="font-size:13px;color:var(--hint)">給小朋友：' + esc(KID_TIP[f.id]) + '</p>' : '');
    ov('ovCard', 1);
  });
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-close]'); if (c) { ov(c.dataset.close, 0); return; }
    if (e.target.classList && e.target.classList.contains('ov') && e.target.id !== 'ovPause' && e.target.id !== 'ovResult') ov(e.target.id, 0);
  });

  paintTitle();
  PIG_IDS.forEach(loadPig);

  // 供本機自動驗證用
  window.__sushi = { act, get S(){ return S; }, SV, NORM, KIDS, F, open: (t, i) => { track = t; openIntro(i); }, start: (t, i) => { track = t; lvIdx = i; startLevel(); }, finish, save };
})();
