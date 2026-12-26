/* ─────────────────────────────────────────────────────────────
   冬天企鵝 + 飄雪（禾鉅原創造型，純 SVG / CSS / Canvas，不需外部檔案）

   怎麼關掉：
     1. 暫時關：把下面 ENABLED 改成 false。
     2. 永久拿掉：刪掉 index.html / main.html / product.html 最後那行
        <script src="js/winter-penguin.js" defer></script>，再刪這個檔案。
     3. 到了 END_DATE（台北時間）當天起會自動不顯示，不用記得去關。

   客人看到的行為：
     - 左下角一隻戴毛帽、圍圍巾的企鵝，進場後輕輕搖擺。
     - 一進頁面會飄 20 秒左右的小雪，之後停止，不一直干擾看報價。
     - 點企鵝：跳一下、說一句話、再飄一陣雪。
     - 點企鵝旁的 ×：這次瀏覽都不再出現（關掉瀏覽器分頁後重置）。
     - 手機上企鵝會縮小；系統設定「減少動態效果」的人只看到靜態企鵝、沒有雪。
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var ENABLED = true;               // 改成 false 就全部關掉
  var END_DATE = '2027-03-01';      // 這天（含）起自動不顯示
  var SNOW_SECONDS = 20;            // 進頁面時飄雪多久
  var LINES = ['冬天快樂！', '天冷了，記得保暖', '新年換新機，報價看這裡', '有問題歡迎 LINE 我們'];

  if (!ENABLED) return;
  if (Date.now() >= new Date(END_DATE + 'T00:00:00+08:00').getTime()) return;
  try { if (sessionStorage.getItem('hgPenguinOff') === '1') return; } catch (e) {}

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 樣式 ── */
  var css = '' +
    '.hgp-wrap{position:fixed;left:14px;bottom:14px;z-index:9990;width:84px;height:98px;' +
      'transform:translateY(140%);transition:transform .9s cubic-bezier(.16,1,.3,1),opacity .4s;' +
      'pointer-events:none;-webkit-tap-highlight-color:transparent}' +
    '.hgp-wrap.is-in{transform:translateY(0)}' +
    '.hgp-wrap.is-out{opacity:0;transform:translateY(140%)}' +
    '.hgp-btn{all:unset;display:block;width:100%;height:100%;cursor:pointer;pointer-events:auto}' +
    '.hgp-btn:focus-visible{outline:2px solid #00c8c8;outline-offset:2px;border-radius:12px}' +
    '.hgp-svg{display:block;width:100%;height:100%;overflow:visible;' +
      'filter:drop-shadow(0 4px 6px rgba(0,0,0,.25))}' +
    '.hgp-body{transform-origin:60px 132px;animation:hgp-waddle 2.6s ease-in-out infinite}' +
    '.hgp-wrap.is-hop .hgp-body{animation:hgp-hop .6s cubic-bezier(.3,1.4,.5,1)}' +
    '.hgp-eye{transform-box:fill-box;transform-origin:center;animation:hgp-blink 4.5s infinite}' +
    '.hgp-flip-r{transform-origin:94px 80px;animation:hgp-wave 2.6s ease-in-out infinite}' +
    '.hgp-wrap.is-hop .hgp-flip-r{animation:hgp-wave-big .6s ease-in-out}' +
    '.hgp-tail{transform-origin:76px 82px;animation:hgp-tail 1.8s ease-in-out infinite}' +
    '.hgp-close{all:unset;position:absolute;top:-6px;right:-8px;width:22px;height:22px;border-radius:50%;' +
      'background:rgba(30,30,34,.72);color:#fff;font:600 13px/22px system-ui,sans-serif;text-align:center;' +
      'cursor:pointer;pointer-events:auto;opacity:.55;transition:opacity .2s}' +
    '.hgp-close:hover,.hgp-close:focus-visible{opacity:1}' +
    '.hgp-bubble{position:absolute;left:70px;bottom:78px;white-space:nowrap;padding:7px 12px;border-radius:14px;' +
      'background:#fff;color:#1d2a3c;font:600 13px/1.3 system-ui,-apple-system,"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;' +
      'box-shadow:0 4px 14px rgba(0,0,0,.18);opacity:0;transform:translateY(6px) scale(.9);transform-origin:left bottom;' +
      'transition:opacity .25s,transform .25s;pointer-events:none}' +
    '.hgp-bubble.is-show{opacity:1;transform:none}' +
    '.hgp-snow{position:fixed;inset:0;width:100%;height:100%;z-index:9980;pointer-events:none}' +
    '@keyframes hgp-waddle{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}' +
    '@keyframes hgp-hop{0%{transform:translateY(0)}40%{transform:translateY(-18px) rotate(-4deg)}100%{transform:translateY(0)}}' +
    '@keyframes hgp-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}' +
    '@keyframes hgp-wave{0%,100%{transform:rotate(0)}50%{transform:rotate(-10deg)}}' +
    '@keyframes hgp-wave-big{0%,100%{transform:rotate(0)}30%{transform:rotate(-55deg)}60%{transform:rotate(-25deg)}80%{transform:rotate(-50deg)}}' +
    '@keyframes hgp-tail{0%,100%{transform:rotate(0)}50%{transform:rotate(8deg)}}' +
    '@media (max-width:767px){.hgp-wrap{width:62px;height:72px;left:10px;bottom:10px}' +
      '.hgp-bubble{left:52px;bottom:58px;font-size:12px}}' +
    '@media (prefers-reduced-motion:reduce){.hgp-wrap{transition:none}' +
      '.hgp-body,.hgp-eye,.hgp-flip-r,.hgp-tail,.hgp-wrap.is-hop .hgp-body,.hgp-wrap.is-hop .hgp-flip-r{animation:none}}' +
    '@media print{.hgp-wrap,.hgp-snow{display:none}}';

  /* ── 企鵝（原創 SVG） ── */
  var NAVY = '#2e4368', TEAL = '#00c8c8', TEAL_D = '#009a9a', ORANGE = '#ff9a2e';
  var svg = '' +
    '<svg class="hgp-svg" viewBox="0 0 120 140" aria-hidden="true">' +
      '<ellipse cx="60" cy="134" rx="30" ry="5" fill="rgba(0,0,0,.18)"/>' +
      '<g class="hgp-body">' +
        // 腳
        '<ellipse cx="47" cy="129" rx="11" ry="5" fill="' + ORANGE + '"/>' +
        '<ellipse cx="73" cy="129" rx="11" ry="5" fill="' + ORANGE + '"/>' +
        // 左翅
        '<ellipse cx="25" cy="92" rx="8" ry="21" transform="rotate(18 25 92)" fill="' + NAVY + '"/>' +
        // 右翅（會揮手）
        '<g class="hgp-flip-r"><ellipse cx="95" cy="92" rx="8" ry="21" transform="rotate(-18 95 92)" fill="' + NAVY + '"/></g>' +
        // 身體、肚子
        '<ellipse cx="60" cy="92" rx="37" ry="40" fill="' + NAVY + '" stroke="rgba(255,255,255,.22)" stroke-width="1.5"/>' +
        '<ellipse cx="60" cy="99" rx="25" ry="30" fill="#fbfdff"/>' +
        // 頭、臉
        '<circle cx="60" cy="48" r="30" fill="' + NAVY + '" stroke="rgba(255,255,255,.22)" stroke-width="1.5"/>' +
        '<circle cx="50" cy="52" r="13.5" fill="#fbfdff"/>' +
        '<circle cx="70" cy="52" r="13.5" fill="#fbfdff"/>' +
        '<ellipse cx="60" cy="58" rx="16" ry="10" fill="#fbfdff"/>' +
        // 眼睛
        '<g class="hgp-eye"><circle cx="52" cy="50" r="3.8" fill="#16181d"/><circle cx="53.3" cy="48.7" r="1.2" fill="#fff"/></g>' +
        '<g class="hgp-eye"><circle cx="68" cy="50" r="3.8" fill="#16181d"/><circle cx="69.3" cy="48.7" r="1.2" fill="#fff"/></g>' +
        // 腮紅、嘴
        '<circle cx="43" cy="59" r="4" fill="#ff8fa3" opacity=".55"/>' +
        '<circle cx="77" cy="59" r="4" fill="#ff8fa3" opacity=".55"/>' +
        '<path d="M54 57 Q60 55 66 57 L60 64 Z" fill="' + ORANGE + '"/>' +
        // 毛帽
        '<path d="M31 40 Q33 12 60 12 Q87 12 89 40 Z" fill="' + TEAL + '"/>' +
        '<path d="M44 16 L46 40 M60 12 L60 40 M76 16 L74 40" stroke="' + TEAL_D + '" stroke-width="2" opacity=".6"/>' +
        '<rect x="28" y="35" width="64" height="10" rx="5" fill="#e9fbfb" stroke="#bfe9ea" stroke-width="1"/>' +
        '<circle cx="60" cy="10" r="7" fill="#ffffff" stroke="#bfe9ea" stroke-width="1.2"/>' +
        // 圍巾
        '<g class="hgp-tail"><path d="M72 76 L84 106 L74 108 L66 80 Z" fill="' + TEAL + '"/>' +
          '<path d="M76 92 L83 90 M79 100 L85 98" stroke="#e9fbfb" stroke-width="2.4"/></g>' +
        '<rect x="34" y="71" width="52" height="12" rx="6" fill="' + TEAL + '"/>' +
        '<path d="M44 72 L44 82 M56 72 L56 82 M68 72 L68 82" stroke="#e9fbfb" stroke-width="2.4"/>' +
      '</g>' +
    '</svg>';

  function start() {
    var style = document.createElement('style');
    style.id = 'hgp-style';
    style.textContent = css;
    document.head.appendChild(style);

    var wrap = document.createElement('div');
    wrap.className = 'hgp-wrap';
    wrap.innerHTML =
      '<div class="hgp-bubble" role="status" aria-live="polite"></div>' +
      '<button type="button" class="hgp-btn" aria-label="冬天企鵝，點我打招呼">' + svg + '</button>' +
      '<button type="button" class="hgp-close" aria-label="收起企鵝" title="收起企鵝（這次瀏覽不再出現）">×</button>';
    document.body.appendChild(wrap);

    var bubble = wrap.querySelector('.hgp-bubble');
    var snow = reduce ? null : makeSnow();
    var bubbleTimer, lineIdx = 0;

    setTimeout(function () { wrap.classList.add('is-in'); }, reduce ? 0 : 900);
    if (snow) snow.run(SNOW_SECONDS);

    wrap.querySelector('.hgp-btn').addEventListener('click', function () {
      wrap.classList.remove('is-hop'); void wrap.offsetWidth; wrap.classList.add('is-hop');
      bubble.textContent = LINES[lineIdx++ % LINES.length];
      bubble.classList.add('is-show');
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(function () { bubble.classList.remove('is-show'); }, 2600);
      if (snow) snow.run(12);
    });
    wrap.addEventListener('animationend', function (e) {
      if (e.animationName === 'hgp-hop') wrap.classList.remove('is-hop');
    });

    wrap.querySelector('.hgp-close').addEventListener('click', function () {
      try { sessionStorage.setItem('hgPenguinOff', '1'); } catch (e) {}
      wrap.classList.add('is-out');
      if (snow) snow.stop();
      setTimeout(function () { wrap.remove(); style.remove(); }, 700);
    });
  }

  /* ── 飄雪：Canvas，數量少、會自己停，分頁切走時暫停 ── */
  function makeSnow() {
    var cv = document.createElement('canvas');
    cv.className = 'hgp-snow';
    cv.setAttribute('aria-hidden', 'true');
    var ctx = cv.getContext('2d');
    if (!ctx) return null;
    var flakes = [], w = 0, h = 0, dpr = 1, raf = 0, spawnUntil = 0, last = 0, attached = false;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function maxFlakes() { return w < 768 ? 18 : 36; }
    function newFlake(top) {
      return {
        x: Math.random() * w,
        y: top ? -10 : Math.random() * h * 0.3,
        r: 1.4 + Math.random() * 2.4,
        vy: 22 + Math.random() * 30,
        sway: 10 + Math.random() * 18,
        ph: Math.random() * 6.28,
        a: 0.55 + Math.random() * 0.4
      };
    }
    function frame(t) {
      var dt = Math.min((t - (last || t)) / 1000, 0.05); last = t;
      ctx.clearRect(0, 0, w, h);
      var spawning = Date.now() < spawnUntil;
      if (spawning && flakes.length < maxFlakes() && Math.random() < 0.35) flakes.push(newFlake(true));
      for (var i = flakes.length - 1; i >= 0; i--) {
        var f = flakes[i];
        f.ph += dt; f.y += f.vy * dt;
        var x = f.x + Math.sin(f.ph) * f.sway;
        if (f.y > h + 10) { flakes.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, 6.2832);
        // 淡藍白色：深色頁面和白色頁面都看得到，又不搶眼
        ctx.fillStyle = 'rgba(196,220,240,' + f.a + ')';
        ctx.fill();
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = 'rgba(120,150,180,' + (f.a * 0.35) + ')';
        ctx.stroke();
      }
      if (flakes.length || spawning) { raf = requestAnimationFrame(frame); }
      else { raf = 0; detach(); }
    }
    function attach() {
      if (attached) return;
      resize(); document.body.appendChild(cv); attached = true;
      window.addEventListener('resize', resize);
    }
    function detach() {
      if (!attached) return;
      window.removeEventListener('resize', resize);
      cv.remove(); attached = false; last = 0;
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; last = 0; }
      else if (!document.hidden && attached && !raf) { raf = requestAnimationFrame(frame); }
    });
    return {
      run: function (sec) {
        spawnUntil = Math.max(spawnUntil, Date.now() + sec * 1000);
        attach();
        if (!raf && !document.hidden) raf = requestAnimationFrame(frame);
      },
      stop: function () {
        spawnUntil = 0; flakes = [];
        if (raf) cancelAnimationFrame(raf); raf = 0; detach();
      }
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
