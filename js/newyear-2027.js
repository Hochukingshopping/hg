/* ─────────────────────────────────────────────────────────────
   跨年 3D 字 + 元旦煙火（純 CSS / Canvas，不需外部檔案）

   時間一律用台北時間（UTC+8），不看客人電腦的時區：
     - 現在 ～ 2026/12/31 23:59:59：首頁上方顯示 3D 字「倒數計時 迎接2027」，
       下面一行即時倒數（距離 2027 還有幾天幾小時幾分幾秒）。
     - 2027/1/1 00:00 ～ 1/4 23:59:59：字改成「2027 Happy New Year」，
       每次打開網頁放約 12 秒煙火；點新年字可再放一次。
       網頁開著跨過午夜時，會當場換字並放煙火。
     - 2027/1/5 00:00 起：整排字和煙火自動消失，不用記得去關。

   怎麼關掉：
     1. 暫時關：把下面 ENABLED 改成 false。
     2. 永久拿掉：刪掉 main.html 最後那行
        <script src="js/newyear-2027.js" defer></script>，再刪這個檔案。

   系統設定「減少動態效果」的人：字不晃動、不放煙火。
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var ENABLED = true;
  var NEW_YEAR = Date.UTC(2026, 11, 31, 16, 0, 0);  // = 2027/1/1 00:00 台北
  var END      = Date.UTC(2027, 0, 4, 16, 0, 0);    // = 2027/1/5 00:00 台北（1/4 整天都還有）
  var FIRE_SECONDS = 12;                             // 打開網頁時煙火放多久

  if (!ENABLED) return;

  var offset = 0;                                    // 只有預覽頁會用來模擬時間
  function now() { return Date.now() + offset; }
  if (now() >= END && !window.HG_NY_PREVIEW) return;

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,-apple-system,sans-serif';

  /* ── 樣式 ── */
  var depth = [];                                    // 疊出立體厚度的陰影
  for (var i = 1; i <= 7; i++) depth.push('0 ' + i + 'px 0 ' + (i < 4 ? '#c9952a' : '#9a6b14'));
  depth.push('0 9px 4px rgba(0,0,0,.45)', '0 0 22px rgba(255,200,80,.35)');
  var css = '' +
    '.hgny{position:relative;overflow:hidden;background:' +
      'radial-gradient(60% 120% at 50% 0%,rgba(0,200,200,.16),rgba(0,200,200,0) 70%),' +
      'radial-gradient(40% 90% at 50% 100%,rgba(255,190,70,.12),rgba(255,190,70,0) 70%),#0b0b0c;' +
      'border-bottom:1px solid rgba(255,255,255,.06);text-align:center;padding:18px 16px 16px;' +
      'perspective:700px;-webkit-tap-highlight-color:transparent}' +
    '.hgny-title{display:inline-block;margin:0;font:900 clamp(1.7rem,6.2vw,3.4rem)/1.15 ' + FONT + ';' +
      'letter-spacing:.04em;color:#ffe08a;text-shadow:' + depth.join(',') + ';' +
      'transform-style:preserve-3d;animation:hgny-tilt 6s ease-in-out infinite;cursor:default;user-select:none}' +
    '.hgny-title span{display:inline-block;white-space:nowrap}' +
    '.hgny-title .hgny-y{color:#7ff3f3;text-shadow:' + depth.join(',').replace(/#c9952a/g, '#169a9a').replace(/#9a6b14/g, '#0b6464') + '}' +
    '.hgny.is-ny .hgny-title{cursor:pointer}' +
    '.hgny-sub{margin:8px 0 0;font:600 14px/1.4 ' + FONT + ';color:#a1a1a6;letter-spacing:.06em;font-variant-numeric:tabular-nums}' +
    '.hgny-sub b{color:#f5f5f7;font-weight:800;font-size:17px;margin:0 2px}' +
    '.hgny-star{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;opacity:.0;animation:hgny-tw 3.2s ease-in-out infinite}' +
    '.hgny-fire{position:fixed;inset:0;width:100%;height:100%;z-index:9985;pointer-events:none}' +
    '@keyframes hgny-tilt{0%,100%{transform:rotateX(14deg) rotateY(-9deg)}50%{transform:rotateX(8deg) rotateY(9deg)}}' +
    '@keyframes hgny-pop{0%{transform:rotateX(60deg) scale(.6);opacity:0}100%{transform:rotateX(14deg) rotateY(-9deg);opacity:1}}' +
    '@keyframes hgny-tw{0%,100%{opacity:0}50%{opacity:.8}}' +
    '@media (max-width:767px){.hgny{padding:14px 12px 12px}.hgny-sub{font-size:13px}.hgny-sub b{font-size:15px}}' +
    '@media (prefers-reduced-motion:reduce){.hgny-title{animation:none;transform:rotateX(10deg)}.hgny-star{display:none}}' +
    '@media print{.hgny,.hgny-fire{display:none!important}}';

  var style, band, title, sub, timer, phase = '';

  function build() {
    style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    band = document.createElement('section');
    band.className = 'hgny';
    band.setAttribute('aria-label', '跨年活動');
    title = document.createElement('h2');
    title.className = 'hgny-title';
    sub = document.createElement('p');
    sub.className = 'hgny-sub';
    band.appendChild(title);
    band.appendChild(sub);
    for (var i = 0; i < 14; i++) {                   // 背景小星光
      var s = document.createElement('i');
      s.className = 'hgny-star';
      s.style.left = (4 + Math.random() * 92) + '%';
      s.style.top = (8 + Math.random() * 80) + '%';
      s.style.animationDelay = (Math.random() * 3.2).toFixed(2) + 's';
      band.appendChild(s);
    }
    title.addEventListener('click', function () { if (phase === 'ny') fireworks(6); });

    var hero = document.getElementById('hero');
    if (hero && hero.parentNode) hero.parentNode.insertBefore(band, hero);
    else document.body.insertBefore(band, document.body.firstChild);
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function tick() {
    var t = now();
    if (t >= END) { teardown(); return; }
    if (t >= NEW_YEAR) {
      if (phase !== 'ny') {
        var first = phase === '';
        phase = 'ny';
        band.classList.add('is-ny');
        title.innerHTML = '<span class="hgny-y">2027</span> <span>Happy New Year</span>';
        sub.textContent = '新年快樂！禾鉅祝您 2027 萬事如意';
        title.style.animation = reduce ? 'none' : 'hgny-pop .9s cubic-bezier(.2,1.3,.4,1), hgny-tilt 6s ease-in-out .9s infinite';
        fireworks(first ? FIRE_SECONDS : FIRE_SECONDS + 3);
      }
      return;
    }
    if (phase !== 'cd') {
      phase = 'cd';
      band.classList.remove('is-ny');
      title.innerHTML = '<span>倒數計時</span> <span>迎接<span class="hgny-y">2027</span></span>';
      title.style.animation = '';
    }
    var left = Math.ceil((NEW_YEAR - t) / 1000);
    var d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600),
        m = Math.floor(left % 3600 / 60), s = left % 60;
    sub.innerHTML = '距離 2027 還有 ' + (d > 0 ? '<b>' + d + '</b> 天 ' : '') +
      '<b>' + pad(h) + '</b> 小時 <b>' + pad(m) + '</b> 分 <b>' + pad(s) + '</b> 秒';
  }

  function teardown() {
    clearInterval(timer);
    stopFire();
    if (band && band.parentNode) band.parentNode.removeChild(band);
    if (style && style.parentNode) style.parentNode.removeChild(style);
    band = null; phase = 'off';
  }

  /* ── 煙火 ── */
  var cv, ctx, raf = 0, endAt = 0, rockets = [], sparks = [], lastT = 0, nextLaunch = 0, W = 0, H = 0, dpr = 1;
  var COLORS = ['#ffd76a', '#00e0e0', '#ff6fa5', '#ffffff', '#9d8cff', '#ff9d4d', '#7dff9a'];
  var small = window.innerWidth < 768;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function fireworks(sec) {
    if (reduce) return;
    endAt = Math.max(endAt, performance.now() + sec * 1000);
    if (!cv) {
      cv = document.createElement('canvas');
      cv.className = 'hgny-fire';
      cv.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cv);
      ctx = cv.getContext('2d');
      resize();
      window.addEventListener('resize', resize);
    }
    if (!raf) { lastT = performance.now(); nextLaunch = 0; raf = requestAnimationFrame(frame); }
  }

  function stopFire() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0; rockets = []; sparks = [];
    if (cv) { window.removeEventListener('resize', resize); cv.parentNode && cv.parentNode.removeChild(cv); cv = null; }
  }

  function launch() {
    rockets.push({
      x: W * (0.12 + Math.random() * 0.76), y: H + 10,
      vx: (Math.random() - 0.5) * 60,
      vy: -(H * (0.9 + Math.random() * 0.45)),     // 依螢幕高度決定衝多高
      ty: H * (0.12 + Math.random() * 0.3),
      c: COLORS[Math.floor(Math.random() * COLORS.length)]
    });
  }

  function burst(x, y, c) {
    var n = small ? 46 : 80, c2 = Math.random() < 0.4 ? COLORS[Math.floor(Math.random() * COLORS.length)] : c;
    var sp = (small ? 150 : 210) * (0.8 + Math.random() * 0.4);
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2 + Math.random() * 0.2, v = sp * (0.55 + Math.random() * 0.45);
      sparks.push({ x: x, y: y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        life: 1, decay: 0.55 + Math.random() * 0.35, c: i % 3 ? c : c2 });
    }
  }

  function frame(t) {
    var dt = Math.min((t - lastT) / 1000, 0.05);
    lastT = t;
    if (document.hidden) { raf = requestAnimationFrame(frame); return; }
    var going = t < endAt;
    if (going && t >= nextLaunch) {
      launch();
      if (!small && Math.random() < 0.35) launch();
      nextLaunch = t + 380 + Math.random() * 520;
    }

    ctx.globalCompositeOperation = 'destination-out';  // 留一點殘影拖尾
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    for (var i = rockets.length - 1; i >= 0; i--) {
      var r = rockets[i];
      r.vy += 320 * dt; r.x += r.vx * dt; r.y += r.vy * dt;
      ctx.fillStyle = r.c;
      ctx.beginPath(); ctx.arc(r.x, r.y, 2, 0, 6.283); ctx.fill();
      if (r.y <= r.ty || r.vy >= -40) { burst(r.x, r.y, r.c); rockets.splice(i, 1); }
    }
    ctx.lineCap = 'round';
    for (var j = sparks.length - 1; j >= 0; j--) {
      var p = sparks[j];
      p.px = p.x; p.py = p.y;
      p.vx *= 0.975; p.vy = p.vy * 0.975 + 90 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) { sparks.splice(j, 1); continue; }
      ctx.globalAlpha = Math.min(1, p.life * 1.4);
      ctx.strokeStyle = p.c; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (!going && !rockets.length && !sparks.length) {
      ctx.clearRect(0, 0, W, H);
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  /* ── 預覽頁專用：模擬日期（正式網站不會呼叫） ── */
  window.hgNewYear = {
    preview: function (atMs) {
      offset = atMs - Date.now();
      clearInterval(timer);
      stopFire(); endAt = 0;
      if (!band) build();
      phase = '';                                  // 當成剛打開網頁
      tick();
      if (band) timer = setInterval(tick, 1000);
    },
    fire: function (sec) { fireworks(sec || FIRE_SECONDS); },
    now: now
  };

  function start() {
    if (now() >= END) return;
    build();
    tick();
    timer = setInterval(tick, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
