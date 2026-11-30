/* =========================================================
   عادي… ولا يهمك 💛  —  نسخة محسّنة بصريًا
   رسوم رقمية ناعمة + حركة + إضاءة متغيّرة + بيانو هادئ
   (نفس القصة والأحداث وترتيب المشاهد)
   ========================================================= */
(function () {
  "use strict";

  /* ============ الصوت: بيانو ناعم + مؤثرات ============ */
  const Sound = (function () {
    let ctx, master, musicGain, sfxGain, started = false, muted = false, timer = null, step = 0, mood = "neutral", noiseBuf = null;
    function init() {
      if (ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.gain.value = 0.46; musicGain.connect(master);
      sfxGain = ctx.createGain(); sfxGain.gain.value = 0.9; sfxGain.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    function note(freq, t, dur, vol) {
      const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = freq;
      const o2 = ctx.createOscillator(); o2.type = "sine"; o2.frequency.value = freq * 2;
      const g = ctx.createGain(), g2 = ctx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(vol * 0.3, t + 0.02); g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.8);
      o.connect(g); g.connect(musicGain); o2.connect(g2); g2.connect(musicGain);
      o.start(t); o.stop(t + dur + 0.05); o2.start(t); o2.stop(t + dur + 0.05);
    }
    const progNeutral = [[261.63,329.63,392.0,493.88],[220.0,261.63,329.63,392.0],[174.61,220.0,261.63,329.63],[196.0,246.94,293.66,392.0]];
    const progWarm    = [[293.66,369.99,440.0,554.37],[246.94,293.66,369.99,440.0],[196.0,246.94,293.66,392.0],[220.0,277.18,329.63,440.0]];
    const progSad     = [[220.0,261.63,329.63,392.0],[174.61,220.0,261.63,329.63],[196.0,233.08,293.66,349.23],[164.81,196.0,246.94,329.63]];
    function playStep() {
      const t = ctx.currentTime + 0.05;
      const prog = mood === "warm" ? progWarm : mood === "sad" ? progSad : progNeutral;
      const chord = prog[Math.floor(step / 4) % prog.length];
      const idx = step % 4, f = chord[idx];
      note(f, t, 1.7, 0.15);
      if (idx === 0) note(chord[0] / 2, t, 2.3, 0.10);
      if (idx === 2) note(chord[2], t, 1.3, 0.09);
      step++; timer = setTimeout(playStep, 520);
    }
    function start() { init(); if (!ctx || started) return; started = true; playStep(); }
    function setMood(m) {
      mood = m; if (!ctx) return;
      const g = m === "sad" ? 0.28 : m === "warm" ? 0.58 : 0.46;
      musicGain.gain.cancelScheduledValues(ctx.currentTime);
      musicGain.gain.linearRampToValueAtTime(g, ctx.currentTime + 1.2);
    }
    function ding() { init(); if (!ctx) return; const t = ctx.currentTime; [880,1318.5].forEach(function (f,k){ const o=ctx.createOscillator(); o.type="sine"; o.frequency.value=f; const g=ctx.createGain(); const s=t+k*0.11; g.gain.setValueAtTime(0,s); g.gain.linearRampToValueAtTime(0.12,s+0.01); g.gain.exponentialRampToValueAtTime(0.0001,s+0.32); o.connect(g); g.connect(sfxGain); o.start(s); o.stop(s+0.36); }); }
    function tick() { init(); if (!ctx) return; const t=ctx.currentTime; const o=ctx.createOscillator(); o.type="square"; o.frequency.value=1400; const g=ctx.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.045,t+0.005); g.gain.exponentialRampToValueAtTime(0.0001,t+0.05); o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t+0.06); }
    function laugh() { init(); if (!ctx) return; const t=ctx.currentTime; for (let i=0;i<4;i++){ const o=ctx.createOscillator(); o.type="triangle"; o.frequency.value=440+i*55+Math.random()*40; const g=ctx.createGain(); const s=t+i*0.12; g.gain.setValueAtTime(0.0001,s); g.gain.linearRampToValueAtTime(0.085,s+0.02); g.gain.exponentialRampToValueAtTime(0.0001,s+0.14); o.connect(g); g.connect(sfxGain); o.start(s); o.stop(s+0.16);} }
    function sigh() { init(); if (!ctx) return; const t=ctx.currentTime; const src=ctx.createBufferSource(); src.buffer=noiseBuf; const f=ctx.createBiquadFilter(); f.type="lowpass"; f.frequency.setValueAtTime(1300,t); f.frequency.exponentialRampToValueAtTime(280,t+0.5); const g=ctx.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.10,t+0.05); g.gain.exponentialRampToValueAtTime(0.0001,t+0.6); src.connect(f); f.connect(g); g.connect(sfxGain); src.start(t); src.stop(t+0.65); }
    function toggle() { muted = !muted; init(); if (master) master.gain.value = muted ? 0 : 1; return muted; }
    return { start:start, setMood:setMood, ding:ding, tick:tick, laugh:laugh, sigh:sigh, toggle:toggle, isMuted:function(){ return muted; } };
  })();

  /* ============ رسم الشخصيات (رسوم رقمية ناعمة) ============ */
  function faceFeatures(expr, isGirl) {
    let eyes;
    if (expr === "laugh") {
      eyes = '<path d="M98 128 q11 -11 22 0" stroke="#3a2a22" stroke-width="3" fill="none" stroke-linecap="round"/>' +
             '<path d="M140 128 q11 -11 22 0" stroke="#3a2a22" stroke-width="3" fill="none" stroke-linecap="round"/>';
    } else {
      const lash = isGirl ? '<path d="M96 124 l-5 -4 M102 122 l-4 -5 M150 124 l5 -4 M156 122 l4 -5" stroke="#5a3a26" stroke-width="1.6" fill="none" stroke-linecap="round"/>' : '';
      eyes = '<g class="c-eyes">' +
        '<path d="M98 128 q11 -10 22 0 q-11 9 -22 0 Z" fill="#fbf3ea"/>' +
        '<circle cx="109" cy="128" r="5.5" fill="#3a2a22"/><circle cx="111" cy="126" r="1.8" fill="#fff"/>' +
        '<path d="M97 124 q11 -7 23 -1" stroke="#4a3220" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M140 128 q11 -10 22 0 q-11 9 -22 0 Z" fill="#fbf3ea"/>' +
        '<circle cx="151" cy="128" r="5.5" fill="#3a2a22"/><circle cx="153" cy="126" r="1.8" fill="#fff"/>' +
        '<path d="M139 124 q11 -7 23 -1" stroke="#4a3220" stroke-width="2.2" fill="none" stroke-linecap="round"/>' + lash +
        '</g>';
    }
    let b;
    if (expr === "sad") b = '<path d="M100 114 q9 -1 17 3" stroke="#4a3220" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M143 117 q9 -3 17 -1" stroke="#4a3220" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    else if (expr === "surprised") b = '<path d="M100 106 q9 -5 17 0" stroke="#4a3220" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M143 106 q9 -5 17 0" stroke="#4a3220" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    else if (expr === "thinking") b = '<path d="M101 113 q9 -3 17 1" stroke="#4a3220" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M143 112 q9 -4 17 0" stroke="#4a3220" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    else b = '<path d="M100 112 q9 -4 17 0" stroke="#4a3220" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M143 112 q9 -4 17 0" stroke="#4a3220" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    let m;
    if (expr === "laugh") m = '<path d="M112 160 q18 26 36 0 q-18 11 -36 0 Z" fill="#7a3b2e"/><ellipse cx="130" cy="172" rx="11" ry="8" fill="#e8776f"/>';
    else if (expr === "sad") m = '<path d="M116 172 q14 -13 28 0" stroke="#b5654d" stroke-width="3" fill="none" stroke-linecap="round"/>';
    else if (expr === "surprised") m = '<ellipse cx="130" cy="168" rx="6" ry="9" fill="#7a3b2e"/>';
    else if (expr === "thinking") m = '<path d="M118 166 q12 -5 24 2" stroke="#b5654d" stroke-width="3" fill="none" stroke-linecap="round"/>';
    else if (expr === "neutral") m = '<path d="M118 168 h24" stroke="#b5654d" stroke-width="3" fill="none" stroke-linecap="round"/>';
    else m = '<path d="M116 166 q14 12 28 0" stroke="#b5654d" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M117 165 q13 12 26 0 q-13 5 -26 0 Z" fill="#d98a7a" opacity=".5"/>';
    const nose = '<path d="M130 138 q-3 9 -6 11 q5 3 11 1" stroke="#caa07f" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>';
    const blush = '<ellipse cx="100" cy="142" rx="10" ry="6" fill="#f3a6a0" opacity=".42"/><ellipse cx="160" cy="142" rx="10" ry="6" fill="#f3a6a0" opacity=".42"/>';
    return eyes + b + nose + m + blush;
  }

  function BOY(expr) {
    const face = faceFeatures(expr, false);
    return '<svg viewBox="0 0 260 580" class="char-svg" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="bSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8d7b4"/><stop offset="1" stop-color="#eab892"/></linearGradient>' +
        '<linearGradient id="bHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a4326"/><stop offset="1" stop-color="#3e2614"/></linearGradient>' +
        '<linearGradient id="bSweat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f86e0"/><stop offset="1" stop-color="#2c63b8"/></linearGradient>' +
        '<linearGradient id="bJean" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f5e92"/><stop offset="1" stop-color="#2b4570"/></linearGradient>' +
      '</defs>' +
      '<ellipse cx="130" cy="560" rx="84" ry="16" fill="rgba(0,0,0,.18)"/>' +
      '<g class="c-legs">' +
        '<path d="M96 318 Q92 430 100 530 L126 530 Q128 430 124 320 Z" fill="url(#bJean)"/>' +
        '<path d="M136 320 Q134 430 140 530 L166 530 Q172 430 168 318 Z" fill="url(#bJean)"/>' +
        '<path d="M90 528 q-8 18 16 20 l30 0 q8 -2 4 -14 l-14 -10 Z" fill="#2b2b2b"/>' +
        '<path d="M138 528 q-8 18 16 20 l30 0 q8 -2 4 -14 l-14 -10 Z" fill="#2b2b2b"/>' +
        '<path d="M106 340 q-2 90 4 185" stroke="#2b4570" stroke-width="3" fill="none" opacity=".4"/>' +
        '<path d="M150 340 q2 90 -4 185" stroke="#2b4570" stroke-width="3" fill="none" opacity=".4"/>' +
      '</g>' +
      '<g class="c-breath">' +
        '<g class="c-torso">' +
          '<path d="M86 196 Q130 182 174 196 L188 322 Q130 346 72 322 Z" fill="url(#bSweat)"/>' +
          '<path d="M112 196 Q130 214 148 196 L142 210 Q130 222 118 210 Z" fill="#245aa3"/>' +
          '<path d="M104 222 Q108 272 100 316" stroke="#245aa3" stroke-width="3" fill="none" opacity=".35"/>' +
          '<path d="M156 222 Q152 272 160 316" stroke="#245aa3" stroke-width="3" fill="none" opacity=".35"/>' +
        '</g>' +
        '<g class="c-arm-l">' +
          '<path d="M90 204 Q70 244 78 290 Q80 304 94 302 Q102 282 98 250 Q96 224 98 206 Z" fill="url(#bSweat)"/>' +
          '<circle cx="88" cy="302" r="11" fill="url(#bSkin)"/>' +
        '</g>' +
        '<g class="c-arm-r">' +
          '<path d="M170 204 Q190 244 182 290 Q180 304 166 302 Q158 282 162 250 Q164 224 162 206 Z" fill="url(#bSweat)"/>' +
          '<circle cx="172" cy="302" r="11" fill="url(#bSkin)"/>' +
        '</g>' +
        '<g class="c-head">' +
          '<rect x="118" y="168" width="24" height="32" rx="10" fill="url(#bSkin)"/>' +
          '<circle cx="130" cy="118" r="60" fill="url(#bSkin)"/>' +
          '<circle cx="72" cy="122" r="11" fill="url(#bSkin)"/><circle cx="188" cy="122" r="11" fill="url(#bSkin)"/>' +
          '<g class="c-hair">' +
            '<path d="M64 116 C58 56 96 40 130 40 C166 40 204 58 198 116 C196 96 184 84 168 86 C176 98 164 106 150 102 C156 116 136 122 122 114 C124 128 104 128 96 116 C98 114 84 110 84 110 C72 106 66 110 64 116 Z" fill="url(#bHair)"/>' +
            '<path d="M130 40 C120 62 122 86 116 102" stroke="#2e1d12" stroke-width="2" fill="none" opacity=".4"/>' +
          '</g>' +
          face +
        '</g>' +
      '</g>' +
    '</svg>';
  }

  function GIRL(expr) {
    const face = faceFeatures(expr, true);
    return '<svg viewBox="0 0 260 580" class="char-svg" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="gSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8d7b4"/><stop offset="1" stop-color="#eab892"/></linearGradient>' +
        '<linearGradient id="gHijab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8a6dd"/><stop offset="1" stop-color="#9b7fc4"/></linearGradient>' +
        '<linearGradient id="gHijab2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b893d0"/><stop offset="1" stop-color="#8d6fbd"/></linearGradient>' +
        '<linearGradient id="gDress" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a9bf"/><stop offset="1" stop-color="#db7d9b"/></linearGradient>' +
      '</defs>' +
      '<ellipse cx="130" cy="560" rx="82" ry="16" fill="rgba(0,0,0,.18)"/>' +
      '<g class="c-legs">' +
        '<path d="M104 470 q-4 30 0 50 l24 0 q4 -20 0 -50 Z" fill="url(#gSkin)"/>' +
        '<path d="M132 470 q4 30 0 50 l24 0 q-4 -20 0 -50 Z" fill="url(#gSkin)"/>' +
        '<path d="M98 516 q-6 16 14 18 l28 0 q6 -2 4 -12 l-12 -8 Z" fill="#b5654d"/>' +
        '<path d="M130 516 q-6 16 14 18 l28 0 q6 -2 4 -12 l-12 -8 Z" fill="#b5654d"/>' +
      '</g>' +
      '<g class="c-breath">' +
        '<g class="c-torso">' +
          '<path d="M82 200 Q130 186 178 200 L196 472 Q130 500 64 472 Z" fill="url(#gDress)"/>' +
          '<path d="M130 200 L130 478" stroke="#cf7290" stroke-width="2.5" opacity=".4"/>' +
          '<path d="M100 230 Q104 350 96 460" stroke="#cf7290" stroke-width="3" fill="none" opacity=".3"/>' +
          '<path d="M160 230 Q156 350 164 460" stroke="#cf7290" stroke-width="3" fill="none" opacity=".3"/>' +
        '</g>' +
        '<g class="c-arm-l">' +
          '<path d="M86 208 Q66 250 74 300 Q76 314 90 312 Q98 290 94 256 Q92 228 96 210 Z" fill="url(#gDress)"/>' +
          '<circle cx="84" cy="314" r="10" fill="url(#gSkin)"/>' +
        '</g>' +
        '<g class="c-arm-r">' +
          '<path d="M174 208 Q194 250 186 300 Q184 314 170 312 Q162 290 166 256 Q168 228 164 210 Z" fill="url(#gDress)"/>' +
          '<circle cx="176" cy="314" r="10" fill="url(#gSkin)"/>' +
        '</g>' +
        '<g class="c-head">' +
          '<rect x="118" y="168" width="24" height="32" rx="10" fill="url(#gSkin)"/>' +
          '<path d="M58 122 C48 40 96 24 130 24 C166 24 212 40 202 122 C216 176 176 200 150 204 L110 204 C84 200 44 176 58 122 Z" fill="url(#gHijab)"/>' +
          '<circle cx="130" cy="118" r="60" fill="url(#gSkin)"/>' +
          '<circle cx="72" cy="122" r="11" fill="url(#gSkin)"/><circle cx="188" cy="122" r="11" fill="url(#gSkin)"/>' +
          face +
          '<path d="M62 116 C66 58 96 46 130 46 C164 46 194 58 198 116 C190 94 165 88 130 88 C95 88 70 94 62 116 Z" fill="url(#gHijab2)"/>' +
          '<path d="M88 64 q10 60 2 110" stroke="#8d6fbd" stroke-width="3" fill="none" opacity=".35"/>' +
          '<path d="M172 64 q-10 60 -2 110" stroke="#8d6fbd" stroke-width="3" fill="none" opacity=".35"/>' +
        '</g>' +
      '</g>' +
    '</svg>';
  }

  function charSVG(name, expr) { return name === "girl" ? GIRL(expr) : BOY(expr); }

  /* ============ أدوات المشهد ============ */
  const stage = document.getElementById("stage");
  const progressFill = document.getElementById("progressFill");
  const state = { scene: null, beat: 0, chat: [] };
  const game = { studied: false, memories: 0 };
  const ui = {};

  function setProgress(f) { progressFill.style.width = (f * 100) + "%"; }

  function roomHTML() {
    return '<div class="room">' +
      '<div class="wall"></div>' +
      '<div class="window"><div class="sky"></div><div class="celestial"></div></div>' +
      '<div class="shelf"><span></span><span></span><span></span></div>' +
      '<div class="lamp"><div class="lamp-glow"></div><div class="lamp-stem"></div></div>' +
      '<div class="clock"><div class="hand h"></div><div class="hand m"></div><div class="pin"></div></div>' +
      '<div class="desk"></div>' +
      '<div class="books"><i></i><i></i><i></i></div>' +
      '<div class="notebook"></div>' +
      '<div class="cup"><div class="steam"></div></div>' +
    '</div>';
  }
  function phoneHTML(chat) {
    const msgs = chat.map(function (m) {
      if (m.from === "sys") return '<div class="m-sys">' + m.text + '</div>';
      const cls = m.from === "boy" ? "m-me" : "m-her";
      return '<div class="' + cls + '">' + m.text + '</div>';
    }).join("");
    return '<div class="phone"><div class="phone-screen">' + msgs + '</div></div>';
  }

  function buildScene(cfg) {
    stage.innerHTML = "";
    const scene = document.createElement("div");
    scene.className = "scene " + (cfg.bgClass || "");
    if (cfg.soft) scene.classList.add("soft");
    if (cfg.call) scene.classList.add("call-mode");
    const world = document.createElement("div"); world.className = "world";
    if (cfg.room) world.insertAdjacentHTML("beforeend", roomHTML());
    const actors = document.createElement("div"); actors.className = "actors"; world.appendChild(actors);
    const props = document.createElement("div"); props.className = "props"; world.appendChild(props);
    const phoneWrap = document.createElement("div"); phoneWrap.className = "phone-wrap"; world.appendChild(phoneWrap);
    const bubbles = document.createElement("div"); bubbles.className = "bubbles"; world.appendChild(bubbles);
    scene.appendChild(world);
    const time = document.createElement("div"); time.className = "time-banner"; time.style.display = "none"; scene.appendChild(time);
    const dock = document.createElement("div"); dock.className = "dock";
    const cap = document.createElement("div"); cap.className = "caption";
    const actions = document.createElement("div"); actions.className = "actions";
    dock.appendChild(cap); dock.appendChild(actions); scene.appendChild(dock);
    stage.appendChild(scene);
    ui.scene = scene; ui.world = world; ui.actors = actors; ui.props = props;
    ui.phoneWrap = phoneWrap; ui.bubbles = bubbles; ui.time = time; ui.cap = cap; ui.actions = actions;
    ui.cfg = cfg;
  }

  function renderBeat() {
    const cfg = ui.cfg, beat = cfg.beats[state.beat];
    // تغيير الإضاءة حسب الوقت
    ui.scene.classList.remove("t-day", "t-sunset", "t-night");
    if (beat.timeClass) ui.scene.classList.add(beat.timeClass);
    // الشخصيات
    const actors = Object.assign({}, cfg.actors, beat.actors || {});
    const talk = beat.talk || (beat.bubbles && beat.bubbles[0] && beat.bubbles[0].who);
    ui.actors.innerHTML = "";
    Object.keys(actors).forEach(function (name) {
      const a = actors[name];
      const d = document.createElement("div");
      d.className = "actor";
      const cls = [];
      if (a.expr === "laugh") cls.push("is-laughing");
      if (a.expr === "sad") cls.push("is-sad");
      if (talk === name) cls.push("is-talking");
      if (a.boyAnim && name === "boy") cls.push("anim-" + a.boyAnim);
      if (cls.length) d.classList.add.apply(d.classList, cls);
      d.style.left = a.x; d.style.bottom = a.y;
      if (a.flip) d.style.transform = "scaleX(-1)";
      d.innerHTML = charSVG(name, a.expr) + (a.busy ? '<div class="busy">' + a.busy + '</div>' : "");
      ui.actors.appendChild(d);
    });
    // الديكور واللمسات
    ui.props.innerHTML = beat.props || "";
    // التلفون
    if (cfg.phone || beat.phone) ui.phoneWrap.innerHTML = phoneHTML(state.chat);
    else ui.phoneWrap.innerHTML = "";
    // الفقاعات
    ui.bubbles.innerHTML = (beat.bubbles || []).map(function (b) {
      return '<div class="bubble ' + (b.who === "boy" ? "me" : "her") + '"><p>' + b.text + '</p></div>';
    }).join("");
    // شارة الوقت
    if (beat.time) { ui.time.style.display = "block"; ui.time.textContent = beat.time; }
    else ui.time.style.display = "none";
    // الكابشن
    ui.cap.innerHTML = beat.caption || "";
    ui.cap.style.display = beat.caption ? "block" : "none";
    // الأزرار
    ui.actions.innerHTML = "";
    (beat.actions || []).forEach(function (ac) {
      const b = document.createElement("button");
      b.className = "btn " + (ac.cls || "");
      b.textContent = ac.label; b.dataset.act = ac.id;
      b.onclick = ac.fn; ui.actions.appendChild(b);
    });
    // عقارب الساعة
    const clk = ui.world.querySelector(".clock");
    if (clk && beat.clock) { clk.style.setProperty("--h", beat.clock.h + "deg"); clk.style.setProperty("--m", beat.clock.m + "deg"); }
    // مؤثرات صوتية للمشهد
    if (beat.sfx === "ding") Sound.ding();
    else if (beat.sfx === "tick") Sound.tick();
    else if (beat.sfx === "laugh") Sound.laugh();
    else if (beat.sfx === "sigh") Sound.sigh();
    // تمرير شاشة التلفون
    const scr = ui.phoneWrap.querySelector(".phone-screen");
    if (scr) scr.scrollTop = scr.scrollHeight;
    // استدعاء دالة المشهد (لمسات خاصة)
    if (beat.mount) beat.mount();
  }

  function enterBeat(i) {
    state.beat = i;
    const b = ui.cfg.beats[i];
    if (b.chatAdd) state.chat.push.apply(state.chat, b.chatAdd);
    renderBeat();
  }
  function next() { if (state.beat < ui.cfg.beats.length - 1) enterBeat(state.beat + 1); }
  function gotoBeat(i) { enterBeat(i); }
  function addChat(arr) { state.chat.push.apply(state.chat, arr); renderBeat(); }
  function startScene(cfg) {
    state.scene = cfg; state.beat = 0; state.chat = [];
    if (cfg.chat) state.chat.push.apply(state.chat, cfg.chat);
    if (cfg.mood) Sound.setMood(cfg.mood);
    buildScene(cfg); renderBeat();
  }

  /* ============ نوافذ الألعاب ============ */
  const modalRoot = document.getElementById("modalRoot");
  function closeModal(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }

  function openStudy() {
    const ov = document.createElement("div"); ov.className = "overlay";
    ov.innerHTML = '<div class="modal"><h3>ساعده يدرس 📚</h3>' +
      '<p>حل هالسؤال عشان يركز أكثر ويتذكّر إنه رح ينجح:</p>' +
      '<div class="q">كم ناتج ٧ × ٨؟</div>' +
      '<div class="opts"><button data-a="54">٥٤</button><button data-a="56">٥٦</button><button data-a="64">٦٤</button><button data-a="49">٤٩</button></div>' +
      '<p class="fb"></p><button class="btn ghost" data-close>رجوع</button></div>';
    modalRoot.appendChild(ov);
    ov.querySelector("[data-close]").onclick = function () { closeModal(ov); };
    ov.querySelectorAll("[data-a]").forEach(function (b) {
      b.onclick = function () {
        const fb = ov.querySelector(".fb");
        if (b.dataset.a === "56") { fb.textContent = "شاطر! هيك بتنجح 💪"; b.classList.add("right"); Sound.laugh(); game.studied = true; setTimeout(function () { closeModal(ov); }, 950); }
        else { fb.textContent = "غلط… جرّب تاني 🤔"; b.classList.add("wrong"); setTimeout(function () { b.classList.remove("wrong"); }, 400); }
      };
    });
  }

  function openMemories() {
    const mems = [{ emo: "😂", t: "ضحكة سوا" }, { emo: "☕", t: "قهوة عالسطح" }, { emo: "🌙", t: "مشوار بالليل" }];
    const ov = document.createElement("div"); ov.className = "overlay";
    ov.innerHTML = '<div class="modal"><h3>شوف الذكرى 📸</h3><p>جمّع تلات ذكريات حلوة بينه وبينها:</p>' +
      '<div class="cards" id="memCards"></div><p class="count" id="memCount">٠ من ٣</p>' +
      '<button class="btn ghost" data-close>رجوع</button></div>';
    modalRoot.appendChild(ov);
    const cards = ov.querySelector("#memCards"), count = ov.querySelector("#memCount");
    let got = 0;
    mems.forEach(function (m) {
      const c = document.createElement("div"); c.className = "mem-card";
      c.innerHTML = '<div class="emo">' + m.emo + '</div><div class="t">' + m.t + '</div>';
      c.onclick = function () {
        if (c.classList.contains("done")) return;
        c.classList.add("done"); Sound.ding(); got++;
        if (got >= 3) { count.textContent = "جمعت الذكريات! 💛"; game.memories = 3; setTimeout(function () { closeModal(ov); }, 1000); }
        else count.textContent = got + " من ٣";
      };
      cards.appendChild(c);
    });
    ov.querySelector("[data-close]").onclick = function () { closeModal(ov); };
  }

  /* ============ المشاهد (نفس القصة والترتيب) ============ */
  function goIntro() {
    setProgress(0);
    stage.innerHTML = '<div class="scene bg-intro"><div class="intro-card">' +
      '<div class="hearts">💛💬💛</div>' +
      '<h1>عادي… ولا يهمك</h1>' +
      '<p>قصة ولد بيشتاق لبنت، وهي بتنشغل بأشياءها وتتأخر بالرد. هو بيخفي زعله وبيقولها دايمًا «عادي، ولا يهمك»… بس الزعل بيتجمع. شوف القصة، وساعده بلمسات صغيرة!</p>' +
      '<button class="btn primary" id="startBtn">ابدأ القصة ▶</button>' +
      '<p style="font-size:13px;opacity:.7">(موسيقى بيانو هادية + أصوات لطيفة — في زر كتم فوق يمين)</p>' +
      '</div></div>';
    document.getElementById("startBtn").onclick = function () { Sound.start(); goMemory(); };
  }

  function goMemory() {
    setProgress(0.1);
    startScene({
      bgClass: "bg-memory", soft: true, mood: "warm",
      actors: {
        boy: { expr: "laugh", x: "52%", y: "26%" },
        girl: { expr: "laugh", x: "18%", y: "26%" }
      },
      beats: [
        { caption: "ذكرى جميلة… كتير بيضحكوا سوا 💕", sfx: "laugh",
          bubbles: [{ who: "girl", text: "مستحيل أبعد عنك دقيقة 😄" }],
          actions: [
            { id: "mem", label: "شوف الذكرى 📸", cls: "ghost", fn: openMemories },
            { id: "next", label: "كمّل", cls: "primary", fn: next }
          ] },
        { caption: "وهيك كانوا دايمًا… بيضحكوا سوا من قلبهم.",
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: goPresent }] }
      ]
    });
  }

  function goPresent() {
    setProgress(0.2);
    startScene({
      bgClass: "bg-present", room: true, mood: "neutral",
      actors: { boy: { expr: "neutral", x: "54%", y: "26%" } },
      beats: [
        { caption: "بس صوت الذكرى راح… وصار هاد الواقع.",
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { caption: "هي كانت دايمًا بتشجّعه تقول:",
          bubbles: [{ who: "girl", text: "شد حيلك، بعرف إنك رح تنجح. وأول ما تطلع النتيجة خبرني، بدي أفرحلك! 💪" }],
          actions: [
            { id: "study", label: "ساعده يدرس 📚", cls: "ghost", fn: openStudy },
            { id: "next", label: "كمّل", cls: "primary", fn: next }
          ] },
        { caption: "هو بدرس بجد… بدي ينجح ويفرحها، بس اليوم حاس حاله شوي متضايق وهي مشغولة.",
          bubbles: [{ who: "boy", text: "رح أنجح وأفرحها… بس بحس حالي لوحدي شوي." }],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: goDay1 }] }
      ]
    });
  }

  function goDay1() {
    setProgress(0.32);
    startScene({
      bgClass: "bg-day", room: true, phone: true, mood: "neutral",
      actors: {
        boy: { expr: "happy", x: "54%", y: "26%" },
        girl: { expr: "neutral", x: "16%", y: "24%", busy: "🎨" }
      },
      beats: [
        { caption: "اليوم الأول — صار معه موقف حلو!",
          bubbles: [{ who: "boy", text: "صار معي موقف مضحك! بدي أحكيلك ياه 😄" }],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { caption: "بكتبلها بحماس…",
          actions: [{ id: "send", label: "إبعتلها 💬", cls: "primary", fn: function () { addChat([{ from: "boy", text: "صار معي موقف مضحك! بدي أحكيلك ياه 😄" }]); Sound.ding(); enterBeat(2); } }] },
        { caption: "هي مشغولة بأشياءها… وبترد بعد شوي.",
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { caption: "بيقرر يبعتلها إنه عادي:",
          bubbles: [{ who: "boy", text: "عادي، ولا يهمك." }],
          chatAdd: [{ from: "boy", text: "عادي، ولا يهمك." }],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: enterBeat.bind(null, 4) }] },
        { caption: "بس لحاله… بيزعل شوي. وهي ما بتعرف. 💭",
          actors: { boy: { expr: "sad", x: "54%", y: "26%" } },
          bubbles: [{ who: "boy", text: "(بيزعل… بس مش رح أحكي)" }],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: goDay2 }] }
      ]
    });
  }

  function goDay2() {
    setProgress(0.44);
    startScene({
      bgClass: "bg-day", room: true, phone: true, mood: "neutral",
      actors: {
        boy: { expr: "neutral", x: "54%", y: "26%" },
        girl: { expr: "neutral", x: "16%", y: "24%", busy: "🎧" }
      },
      beats: [
        { caption: "اليوم التاني — الفكرة بتتكرر.",
          bubbles: [{ who: "boy", text: "اليوم كان طويل… بس خلصت آخر فصل 📚" }],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { caption: "بيبعتلها عن يومه… وهي بتنشغل بأشياء بتحبها وتنسى ترد فترة.",
          actions: [{ id: "send", label: "إبعتلها 💬", cls: "primary", fn: function () { addChat([{ from: "boy", text: "اليوم كان طويل… بس خلصت آخر فصل 📚" }]); Sound.ding(); enterBeat(2); } }] },
        { caption: "بترد… بس هو بيقول مرة تانية «عادي» وما بيحكيلها إنه متضايق.",
          bubbles: [{ who: "boy", text: "عادي 😊" }],
          chatAdd: [{ from: "boy", text: "عادي 😊" }],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: goDay3 }] }
      ]
    });
  }

  function goDay3() {
    setProgress(0.56);
    startScene({
      bgClass: "bg-day", room: true, phone: true, mood: "neutral",
      actors: {
        boy: { expr: "happy", x: "54%", y: "26%" },
        girl: { expr: "neutral", x: "16%", y: "24%", busy: "📚" }
      },
      beats: [
        { caption: "اليوم التالت — طلعت النتيجة… نجح! 🎉",
          bubbles: [{ who: "boy", text: "طلعت النتيجة… نجحت!! 🎉 بدي أفرحها وأحكيلها." }],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { caption: "بيبعتلها فرحان كتير:",
          actions: [{ id: "send", label: "إبعتلها 💬", cls: "primary", fn: function () { addChat([{ from: "boy", text: "نجحت! فاضية؟ صار معي شي حلو كتير بدي أحكيلك ياه! 🎉" }]); Sound.ding(); goWaiting(); } }] }
      ]
    });
  }

  function goWaiting() {
    setProgress(0.68);
    startScene({
      bgClass: "bg-wait", room: true, phone: true, mood: "sad",
      chat: [{ from: "boy", text: "نجحت! فاضية؟ صار معي شي حلو كتير بدي أحكيلك ياه! 🎉" }],
      actors: { boy: { expr: "neutral", x: "54%", y: "26%", boyAnim: "look" } },
      beats: [
        { time: "٥ دقايق", timeClass: "t-day", clock: { h: 0, m: 30 },
          caption: "الوقت بيعدي… وهو بيشيك على تلفونه كل شوي.", sfx: "tick",
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { time: "١٠ دقايق", timeClass: "t-day", clock: { h: 0, m: 60 },
          caption: "يجي إشعار! بيفرح… بس طلع إعلان 😅",
          props: '<div class="notif">🔔 <span>خصم ٥٠٪ على كل شي! (إعلان)</span> <span class="x">✕</span></div>',
          mount: function () { Sound.ding(); },
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { time: "نص ساعة", timeClass: "t-sunset", clock: { h: 30, m: 0 },
          caption: "بتدرب عالقصة بصوت عالي: «نجحت! يعني…» 🤭",
          actors: { boy: { expr: "happy", x: "54%", y: "26%", boyAnim: "" } },
          bubbles: [{ who: "boy", text: "نجحت! يعني… إيه يعني… بدي أحكيلك! 🤭" }],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { time: "نص ساعة", timeClass: "t-sunset", clock: { h: 30, m: 30 },
          caption: "بينام فوق الكتاب لحظة… ويصحى 💤😅",
          actors: { boy: { expr: "neutral", x: "54%", y: "26%", boyAnim: "sleep" } },
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { time: "ساعة", timeClass: "t-sunset", clock: { h: 60, m: 0 },
          caption: "بيحاول يكمل شغل… بس عيونه عالتلفون.",
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { time: "ساعة", timeClass: "t-night", clock: { h: 60, m: 60 },
          caption: "بنسى القهوة جنبه وهي بردت ☕❄️",
          actions: [{ id: "mem", label: "شوف الذكرى 📸", cls: "ghost", fn: openMemories },
                    { id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { time: "ساعتين", timeClass: "t-night", clock: { h: 120, m: 0 },
          caption: "ساعتين… والتلفون لسا ساكت.", sfx: "sigh",
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: goReply }] }
      ]
    });
  }

  function goReply() {
    setProgress(0.8);
    startScene({
      bgClass: "bg-reply", room: true, phone: true, mood: "sad",
      chat: [{ from: "boy", text: "نجحت! فاضية؟ صار معي شي حلو كتير بدي أحكيلك ياه! 🎉" }],
      actors: { boy: { expr: "neutral", x: "54%", y: "26%" } },
      beats: [
        { caption: "بعد ساعتين… وصل الرد.", sfx: "ding",
          chatAdd: [{ from: "girl", text: "آسفة، كنت مشغولة وما قدرت أرد" }],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { caption: "بيجاوبها بهدوء:",
          bubbles: [{ who: "boy", text: "ولا يهمك." }],
          chatAdd: [{ from: "boy", text: "ولا يهمك." }],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { caption: "بس من جوات… زعلان أكتر. وهي لسا ما بتعرف. 💔",
          actors: { boy: { expr: "sad", x: "54%", y: "26%", boyAnim: "sigh" } },
          props: '<div class="photo"><div class="pic">📷</div><div class="cap">إياهم سوا</div></div>' +
                 '<div class="note">بيكتب: «ليش دايمًا بتأخري؟»<span class="strike">بيمسح الرسالة… 🗑️</span></div>',
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: goEnding }] }
      ]
    });
  }

  function goEnding() {
    setProgress(0.9);
    startScene({
      bgClass: "bg-end", call: true, mood: "warm",
      actors: {
        boy: { expr: "neutral", x: "54%", y: "26%" },
        girl: { expr: "neutral", x: "16%", y: "24%" }
      },
      beats: [
        { caption: "باليومات اللي بعدها، لاحظت إنه هدّى وحماسه قل.",
          bubbles: [{ who: "girl", text: "مالك؟ حاسّتك متغيّر" }],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { caption: "حاول أول شي يخبّي:",
          bubbles: [{ who: "boy", text: "ما في شي." }],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { caption: "بعدين اعترفلها بهدوء، بصراحة أول مرة:",
          actors: { boy: { expr: "sad", x: "54%", y: "26%" } },
          bubbles: [{ who: "boy", text: "أول مرة تأخرتي قلت عادي، وتاني مرة كمان قلت عادي. بعرف إنك مشغولة وما بدي أضغط عليك، بس كنت متحمس أحكيلك عن نجاحي، وضليت أستناك. زعلت لأني حسّيت إنك ما عدتي تعرفي شو بصير معي." }],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { caption: "هي انصدمت:",
          actors: { girl: { expr: "surprised", x: "16%", y: "24%" } },
          bubbles: [{ who: "girl", text: "ما كنت بعرف إنك زعلان… كل مرة كنت تقلي عادي، ففكرت إنك فعلًا ما عندك مشكلة. آسفة، ما كان قصدي أخليك تستنى." }],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { caption: "طلبت منه يحكيلها عن نجاحه، فبدأ بحماس:",
          actors: {
            boy: { expr: "happy", x: "54%", y: "26%" },
            girl: { expr: "happy", x: "16%", y: "24%" }
          },
          bubbles: [{ who: "girl", text: "حكيلي عن نجاحك! 🎉" }],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { caption: "بس آخر القصة صار موقف مضحك…", sfx: "laugh",
          actors: {
            boy: { expr: "thinking", x: "54%", y: "26%" },
            girl: { expr: "laugh", x: "16%", y: "24%" }
          },
          bubbles: [
            { who: "boy", text: "نجحت! أول ما دخلت شفت… إيه صار أصلاً؟ 🤔" },
            { who: "girl", text: "كل هالانتظار وبالآخر نسيت شو صار؟ 😂" }
          ],
          actions: [{ id: "next", label: "كمّل", cls: "primary", fn: next }] },
        { caption: "وضحكوا سوا، واتفقوا يحكوا لبعض بصراحة لما يكون واحد منهم مشغول. 💛",
          actors: {
            boy: { expr: "laugh", x: "52%", y: "26%" },
            girl: { expr: "laugh", x: "18%", y: "24%" }
          },
          actions: [{ id: "again", label: "ابدأ من جديد ↺", cls: "gold", fn: goIntro }] }
      ]
    });
  }

  /* ============ أزرار الشريط العلوي ============ */
  document.getElementById("muteBtn").onclick = function () {
    const m = Sound.toggle(); this.textContent = m ? "🔇" : "🔊";
  };
  document.getElementById("restartBtn").onclick = function () { goIntro(); };

  /* ============ تشغيل ============ */
  goIntro();

})();
