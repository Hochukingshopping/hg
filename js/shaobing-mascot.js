/* ─────────────────────────────────────────────────────────────
   燒餅（禾鉅原創角色）「馬上幫您服務」貼圖 — 右下角

   圖檔：img/shaobing/serve.webp（由 LINE 貼圖 10 號縮小，透明背景）

   怎麼關掉：
     1. 暫時關：把下面 ENABLED 改成 false。
     2. 永久拿掉：刪掉 index.html / main.html / product.html 最後那行
        <script src="js/shaobing-mascot.js" defer></script>，再刪這個檔案和圖。

   客人看到的行為：
     - 右下角出現燒餅，輕輕上下浮動；放在 LINE／回首頁／回到頂部按鈕的左邊，不蓋住按鈕。
     - 左下角的冬天企鵝不受影響。
     - 點燒餅：跳一下。
     - 點 ×：這次瀏覽都不再出現（關掉瀏覽器分頁後重置）。
     - 手機上會縮小；系統設定「減少動態效果」的人只看到靜態圖；列印時不出現。
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var ENABLED = true;                       // 改成 false 就關掉
  var IMG = 'img/shaobing/serve.webp';
  var ALT = '燒餅：馬上幫您服務';

  if (!ENABLED) return;
  try { if (sessionStorage.getItem('hgShaobingOff') === '1') return; } catch (e) {}

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 右邊留給既有的圓形按鈕（LINE、回首頁、回到頂部，right:20px、寬 48–56px），燒餅放在它們左邊 */
  var css = '' +
    '.hgs-wrap{position:fixed;right:86px;bottom:12px;z-index:9990;width:136px;' +
      'transform:translateY(150%);transition:transform .9s cubic-bezier(.16,1,.3,1),opacity .4s;' +
      'pointer-events:none;-webkit-tap-highlight-color:transparent}' +
    '.hgs-wrap.is-in{transform:translateY(0)}' +
    '.hgs-wrap.is-out{opacity:0;transform:translateY(150%)}' +
    '.hgs-btn{all:unset;display:block;width:100%;cursor:pointer;pointer-events:auto}' +
    '.hgs-btn:focus-visible{outline:2px solid #00c8c8;outline-offset:2px;border-radius:12px}' +
    '.hgs-img{display:block;width:100%;height:auto;user-select:none;-webkit-user-drag:none;' +
      'filter:drop-shadow(0 4px 6px rgba(0,0,0,.22));animation:hgs-float 3.2s ease-in-out infinite}' +
    '.hgs-wrap.is-hop .hgs-img{animation:hgs-hop .6s cubic-bezier(.3,1.4,.5,1)}' +
    '.hgs-close{all:unset;position:absolute;top:-4px;right:-6px;width:22px;height:22px;border-radius:50%;' +
      'background:rgba(30,30,34,.72);color:#fff;font:600 13px/22px system-ui,sans-serif;text-align:center;' +
      'cursor:pointer;pointer-events:auto;opacity:.55;transition:opacity .2s}' +
    '.hgs-close:hover,.hgs-close:focus-visible{opacity:1}' +
    '@keyframes hgs-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}' +
    '@keyframes hgs-hop{0%{transform:translateY(0)}40%{transform:translateY(-16px) rotate(3deg)}100%{transform:translateY(0)}}' +
    '@media (max-width:767px){.hgs-wrap{width:96px;right:84px;bottom:10px}}' +
    '@media (prefers-reduced-motion:reduce){.hgs-wrap{transition:none}' +
      '.hgs-img,.hgs-wrap.is-hop .hgs-img{animation:none}}' +
    '@media print{.hgs-wrap{display:none}}';

  function start() {
    var style = document.createElement('style');
    style.id = 'hgs-style';
    style.textContent = css;
    document.head.appendChild(style);

    var wrap = document.createElement('div');
    wrap.className = 'hgs-wrap';
    wrap.innerHTML =
      '<button type="button" class="hgs-btn" aria-label="' + ALT + '">' +
        '<img class="hgs-img" src="' + IMG + '" alt="' + ALT + '" width="296" height="256" draggable="false">' +
      '</button>' +
      '<button type="button" class="hgs-close" aria-label="收起燒餅" title="收起燒餅（這次瀏覽不再出現）">×</button>';
    document.body.appendChild(wrap);

    var img = wrap.querySelector('.hgs-img');
    var shown = false;
    function show() {
      if (shown) return; shown = true;
      setTimeout(function () { wrap.classList.add('is-in'); }, reduce ? 0 : 1200);
    }
    if (img.complete && img.naturalWidth) show();
    else { img.addEventListener('load', show); img.addEventListener('error', function () { wrap.remove(); style.remove(); }); }

    wrap.querySelector('.hgs-btn').addEventListener('click', function () {
      wrap.classList.remove('is-hop'); void wrap.offsetWidth; wrap.classList.add('is-hop');
    });
    wrap.addEventListener('animationend', function (e) {
      if (e.animationName === 'hgs-hop') wrap.classList.remove('is-hop');
    });

    wrap.querySelector('.hgs-close').addEventListener('click', function () {
      try { sessionStorage.setItem('hgShaobingOff', '1'); } catch (e) {}
      wrap.classList.add('is-out');
      setTimeout(function () { wrap.remove(); style.remove(); }, 700);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
