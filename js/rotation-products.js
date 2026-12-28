/* 首頁 3D 輪轉的其他五款產品：近似造型（禾鉅自繪原創，用程式畫出，不使用任何外部模型檔，沒有授權問題）
   每個 build 函式都回傳一個 THREE.Group：單位 mm、中心大約在原點、要給客人看的那一面朝 +Z（朝鏡頭）。
   不放任何商標、logo 或文字。要換顏色：改各款上方的 *_COLORS。

   外觀依據（2026-12-28 核對）：
   1. Galaxy Z Fold8 石墨灰：三星台灣官網產品頁、購買頁（顏色：薰衣紫／石墨灰／奶油白／開心果綠）；
      摺疊 123.9 × 81.9 × 9.7 mm、201 g、雙 5000 萬鏡頭、Armor Aluminum 邊框。
      背面左上直立藥丸形凸台，兩顆大鏡頭上下排、閃光燈在下方（依官網照片比例估算）。
   2. OPPO Reno16 幻白星球：OPPO 台灣官網規格頁 151.21 × 72.42 × 8.36 mm（幻白星球）；
      背面左上圓角方形凸台：左邊上下兩顆大鏡頭（主鏡頭、3.5 倍長焦），右上小的超廣角、右中閃光燈；
      霧面金屬中框；背面有「3D 夢幻星球」圖樣（這裡只畫淡淡的星球與光環示意）。
   3. Apple Watch Series 12 GPS 46mm 太空灰色鋁金屬錶殼＋海軍藍色運動型錶帶 M/L：
      Apple 規格頁 46 × 40 × 9.7 mm；錶殼與錶帶組合依好市多台灣商品頁的規格選項。
   4. AirPods 5（無線充電盒版，Apple 官網兩款都有主動降噪）：Apple 規格頁充電盒 46.2 × 50.1 × 21.2 mm、
      耳機 30.2 × 18.3 × 18.1 mm；外型照 Apple 支援頁技術規格的官方產品圖（打開的充電盒＋兩支耳機）。
   0. iPhone 18 Pro Max 勃根地紅色：Apple 台灣支援頁技術規格 163.4 × 78.0 × 8.75 mm、鋁金屬一體成型設計；
      外型照該頁官方產品圖：背面上方整排橫跨全寬的相機平台，左邊三顆鏡頭排成三角形（左邊上下兩顆、右邊中間一顆），
      平台右側是閃光燈與光學雷達；平台下方是一塊內嵌的玻璃背板。
   5. Galaxy Buds4 白色：三星官網 耳機 30.5 × 18.3 × 19.3 mm、充電盒 51 × 51 × 28.3 mm；
      耳機柄是金屬片（白色款為銀色），充電盒上蓋是透明的。 */

export const IPHONE_COLORS = { body: 0x7a2838, plateau: 0x82293b, panel: 0x6c2232 };        // 勃根地紅色
export const FOLD8_COLORS  = { back: 0x4b4f55, frame: 0x5d6168, hinge: 0x3a3d42 };          // 石墨灰
export const RENO16_COLORS = { back: 0xf3f3f5, frame: 0xc7cacf, island: 0xe2e3e7 };          // 幻白星球
export const WATCH_COLORS  = { kase: 0x5c5f64, band: 0x263248 };                             // 太空灰色＋海軍藍色
export const AIRPODS_COLORS = { body: 0xf5f5f3 };                                             // 白色
export const BUDS4_COLORS  = { body: 0xf6f6f6, blade: 0xc4c7cc, lid: 0xdfe3e8 };             // 白色＋銀色金屬片

/* ---------- 共用小工具 ---------- */
function kit(THREE) {
  const roundedRect = (w, h, r) => {
    r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };
  /* 圓角板：寬 w、高 h、圓角 r、厚 depth（以 Z 方向置中），bevel 是邊緣圓滑量（會讓外尺寸各邊多 bevel） */
  const slab = (w, h, r, depth, bevel = 0, seg = 16) => {
    const g = new THREE.ExtrudeGeometry(roundedRect(w, h, r), {
      depth, curveSegments: seg, bevelEnabled: bevel > 0,
      bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5,
    });
    g.translate(0, 0, -depth / 2);
    return g;
  };
  /* 外尺寸剛好 w × h × d 的圓滑塊（扣掉 bevel 再擠出） */
  const block = (w, h, d, r, bevel, seg = 16) =>
    slab(w - 2 * bevel, h - 2 * bevel, Math.max(0.01, r - bevel), Math.max(0.01, d - 2 * bevel), bevel, seg);
  const disc = (radius, height, seg = 48) => {
    const g = new THREE.CylinderGeometry(radius, radius, height, seg);
    g.rotateX(Math.PI / 2);   // 軸改成 Z
    return g;
  };
  const std = (color, metalness, roughness, name, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness, name, ...extra });
  const phys = (color, metalness, roughness, name, extra = {}) =>
    new THREE.MeshPhysicalMaterial({ color, metalness, roughness, name, ...extra });
  return { roundedRect, slab, block, disc, std, phys };
}

/* 把薄片貼到球面上：center 是球心、dir 是方向、r 是半徑，薄片正面朝外 */
function onSurface(THREE, mesh, center, dir, r) {
  const d = new THREE.Vector3(...dir).normalize();
  const c = new THREE.Vector3(...center);
  mesh.position.copy(c).addScaledVector(d, r);
  mesh.lookAt(c.clone().addScaledVector(d, r * 2));
  return mesh;
}

/* 鏡頭：外圈 + 玻璃 + 內圈 + 中心點，z 是貼合面位置 */
function addLens(THREE, k, group, x, y, z, rOuter, ringMat, glassMat, lensMat) {
  const ring = new THREE.Mesh(k.disc(rOuter, 1.3), ringMat);
  ring.position.set(x, y, z + 0.65);
  const glass = new THREE.Mesh(k.disc(rOuter * 0.8, 0.2), glassMat);
  glass.position.set(x, y, z + 1.35);
  const inner = new THREE.Mesh(k.disc(rOuter * 0.42, 0.2), lensMat);
  inner.position.set(x, y, z + 1.4);
  const dot = new THREE.Mesh(k.disc(rOuter * 0.15, 0.2), glassMat);
  dot.position.set(x, y, z + 1.45);
  group.add(ring, glass, inner, dot);
}

/* =====================================================================
   0. iPhone 18 Pro Max（背面朝鏡頭）勃根地紅色
   ===================================================================== */
export function buildIPhone18PM(THREE) {
  const k = kit(THREE), C = IPHONE_COLORS;
  const W = 78.0, H = 163.4, D = 8.75, R = 13;
  const group = new THREE.Group();
  group.name = 'iPhone18ProMax';

  const bodyMat = k.std(C.body, 0.75, 0.42, 'iP18_body');                       // 鋁金屬機身（霧面）
  const plateauMat = k.std(C.plateau, 0.75, 0.38, 'iP18_plateau');
  const panelMat = k.phys(C.panel, 0.1, 0.25, 'iP18_panel', { clearcoat: 1, clearcoatRoughness: 0.2 });   // 玻璃背板
  const screenMat = k.phys(0x050507, 0, 0.06, 'iP18_screen', { clearcoat: 1 });
  const ringMat = k.std(0x5a1c29, 0.9, 0.25, 'iP18_ring');
  const glassMat = k.phys(0x040406, 0, 0.04, 'iP18_lensglass', { clearcoat: 1 });
  const lensMat = k.phys(0x1a2350, 0.6, 0.12, 'iP18_lens', { clearcoat: 1 });
  const flashMat = k.std(0xeee6d6, 0, 0.5, 'iP18_flash', { emissive: 0x332f26 });
  const darkMat = k.std(0x111114, 0.3, 0.5, 'iP18_dark');

  group.add(new THREE.Mesh(k.block(W, H, D, R, 0.9), bodyMat));
  const zBack = D / 2;
  const screen = new THREE.Mesh(k.slab(W - 1.6, H - 1.6, R - 0.8, 0.3), screenMat);
  screen.position.z = -zBack + 0.05;
  group.add(screen);

  /* 相機平台：橫跨整個寬度，上方兩角跟機身同圓角，下緣是一條直線 */
  const pH = 45, pD = 1.6, r = R - 0.6, w = W - 1.2;
  const sh = new THREE.Shape();
  const x0 = -w / 2, y0 = -pH / 2;
  sh.moveTo(x0 + 2, y0); sh.lineTo(x0 + w - 2, y0); sh.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + 2);
  sh.lineTo(x0 + w, y0 + pH - r); sh.quadraticCurveTo(x0 + w, y0 + pH, x0 + w - r, y0 + pH);
  sh.lineTo(x0 + r, y0 + pH); sh.quadraticCurveTo(x0, y0 + pH, x0, y0 + pH - r);
  sh.lineTo(x0, y0 + 2); sh.quadraticCurveTo(x0, y0, x0 + 2, y0);
  const pg = new THREE.ExtrudeGeometry(sh, { depth: pD, curveSegments: 16, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.5, bevelSegments: 4 });
  const plateau = new THREE.Mesh(pg, plateauMat);
  plateau.position.set(0, H / 2 - 0.6 - pH / 2, zBack - 0.6);
  group.add(plateau);
  const zP = zBack - 0.6 + pD + 0.5;

  /* 鏡頭：三角形排列（左上、左下、右中） */
  const lr = 7.6;
  const top = H / 2 - 13.5;
  addLens(THREE, k, group, -W / 2 + 14, top, zP, lr, ringMat, glassMat, lensMat);
  addLens(THREE, k, group, -W / 2 + 14, top - 18, zP, lr, ringMat, glassMat, lensMat);
  addLens(THREE, k, group, -W / 2 + 30, top - 9, zP, lr, ringMat, glassMat, lensMat);
  /* 平台右側：閃光燈、光學雷達、麥克風小孔 */
  const flash = new THREE.Mesh(k.disc(3.0, 0.5), flashMat);
  flash.position.set(W / 2 - 12, top, zP + 0.2);
  const lidar = new THREE.Mesh(k.disc(2.9, 0.5), darkMat);
  lidar.position.set(W / 2 - 12, top - 18, zP + 0.2);
  const mic = new THREE.Mesh(k.disc(0.5, 0.4), darkMat);
  mic.position.set(W / 2 - 12, top - 9, zP + 0.2);
  group.add(flash, lidar, mic);

  /* 平台下方的玻璃背板（官方圖上顏色略深的一塊） */
  const panelH = H - pH - 8.5;
  const panel = new THREE.Mesh(k.slab(W - 9, panelH, 8, 0.3), panelMat);
  panel.position.set(0, -H / 2 + 4.5 + panelH / 2, zBack + 0.05);
  group.add(panel);

  /* 側邊按鍵：看螢幕時左側音量＋動作按鈕 → 背面朝鏡頭時在右；側邊按鈕＋相機控制在另一側 */
  const btn = (side, len, y) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.0, len, 2.8), bodyMat);
    m.position.set(side * (W / 2 + 0.25), y, 0);
    group.add(m);
  };
  btn(1, 8, 52); btn(1, 14, 34); btn(1, 14, 17);
  btn(-1, 20, 30); btn(-1, 14, -14);
  const usb = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.2, 2.6), darkMat);
  usb.position.set(0, -H / 2 - 0.1, 0);
  group.add(usb);
  return group;
}

/* =====================================================================
   1. Galaxy Z Fold8（摺疊狀態，背面朝鏡頭）石墨灰
   ===================================================================== */
export function buildFold8(THREE) {
  const k = kit(THREE), C = FOLD8_COLORS;
  const W = 81.9, H = 123.9, D = 9.7, R = 9;
  const group = new THREE.Group();
  group.name = 'GalaxyZFold8';

  const frameMat = k.std(C.frame, 0.85, 0.4, 'Fold8_frame');
  const backMat = k.phys(C.back, 0.15, 0.45, 'Fold8_back', { clearcoat: 1, clearcoatRoughness: 0.3 });
  const hingeMat = k.std(C.hinge, 0.8, 0.35, 'Fold8_hinge');
  const screenMat = k.phys(0x050507, 0, 0.06, 'Fold8_screen', { clearcoat: 1 });
  const seamMat = k.std(0x101114, 0.3, 0.6, 'Fold8_seam');
  const ringMat = k.std(C.frame, 0.9, 0.25, 'Fold8_ring');
  const glassMat = k.phys(0x040406, 0, 0.04, 'Fold8_lensglass', { clearcoat: 1 });
  const lensMat = k.phys(0x1a2350, 0.6, 0.12, 'Fold8_lens', { clearcoat: 1 });
  const flashMat = k.std(0xe9e4d6, 0, 0.5, 'Fold8_flash', { emissive: 0x332f26 });

  /* 機身：兩半各約 4.6 mm，中間一條細縫（看得出是摺疊的） */
  group.add(new THREE.Mesh(k.block(W, H, D, R, 0.9), frameMat));
  // 摺縫：比機身略大一點點的深色薄片夾在正中間，只在側邊露出一條細線
  const seamOuter = new THREE.Mesh(k.slab(W + 0.1, H + 0.1, R, 0.35, 0, 24), seamMat);
  group.add(seamOuter);

  const zBack = D / 2;
  const back = new THREE.Mesh(k.slab(W - 2.4, H - 2.4, R - 1.2, 0.3), backMat);
  back.position.z = zBack - 0.05;
  const cover = new THREE.Mesh(k.slab(W - 4.5, H - 4.5, R - 2, 0.3), screenMat);   // 封面螢幕（另一面）
  cover.position.z = -zBack + 0.05;
  group.add(back, cover);

  /* 鉸鏈：背面朝鏡頭時在左側（依官網照片），整條圓柱 */
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(D / 2 + 0.15, D / 2 + 0.15, H - 6, 32), hingeMat);
  hinge.position.set(-W / 2 + D / 2 - 0.6, 0, 0);
  group.add(hinge);

  /* 側鍵：在右側（背面朝鏡頭時），電源鍵＋音量鍵 */
  const btn = (len, y) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.0, len, 2.6), frameMat);
    m.position.set(W / 2 + 0.25, y, zBack - 2.4);
    group.add(m);
  };
  btn(20, 22);
  btn(11, 2);

  /* 相機：左上直立藥丸形凸台，兩顆大鏡頭上下排，閃光燈在下 */
  const islandW = 19, islandH = 44, islandD = 1.4;
  const camX = -W / 2 + 6.5 + islandW / 2;
  const islandY = H / 2 - 5 - islandH / 2;
  const rim = new THREE.Mesh(k.slab(islandW + 0.8, islandH + 0.8, islandW / 2 + 0.39, 0.6, 0, 32), frameMat);
  rim.position.set(camX, islandY, zBack + 0.3);
  const island = new THREE.Mesh(k.slab(islandW, islandH, islandW / 2 - 0.01, islandD, 0.2, 32), backMat);
  island.position.set(camX, islandY, zBack + 0.2 + islandD / 2);
  group.add(rim, island);
  const zIsland = zBack + 0.2 + islandD + 0.2;
  const top = islandY + islandH / 2 - islandW / 2;
  addLens(THREE, k, group, camX, top, zIsland, 7.6, ringMat, glassMat, lensMat);
  addLens(THREE, k, group, camX, top - 17, zIsland, 7.6, ringMat, glassMat, lensMat);
  const flash = new THREE.Mesh(k.disc(1.6, 0.5), flashMat);
  flash.position.set(camX, top - 28.5, zIsland + 0.2);
  group.add(flash);

  return group;
}

/* =====================================================================
   2. OPPO Reno16（背面朝鏡頭）幻白星球
   ===================================================================== */
export function buildReno16(THREE) {
  const k = kit(THREE), C = RENO16_COLORS;
  const W = 72.4, H = 151.2, D = 8.36, R = 10.5;
  const group = new THREE.Group();
  group.name = 'OPPOReno16';

  const frameMat = k.std(C.frame, 0.85, 0.42, 'Reno16_frame');                  // 霧面金屬中框
  const backMat = k.phys(C.back, 0.05, 0.3, 'Reno16_back', { clearcoat: 1, clearcoatRoughness: 0.15, sheen: 0.4, sheenColor: 0xdfe6ff });
  const islandMat = k.phys(C.island, 0.25, 0.3, 'Reno16_island', { clearcoat: 1, clearcoatRoughness: 0.2 });
  const screenMat = k.phys(0x050507, 0, 0.06, 'Reno16_screen', { clearcoat: 1 });
  const ringMat = k.std(0xd8dade, 0.95, 0.2, 'Reno16_ring');
  const glassMat = k.phys(0x040406, 0, 0.04, 'Reno16_lensglass', { clearcoat: 1 });
  const lensMat = k.phys(0x1c3a3a, 0.6, 0.12, 'Reno16_lens', { clearcoat: 1 });
  const flashMat = k.std(0xf4ecd8, 0, 0.5, 'Reno16_flash', { emissive: 0x2e2a20 });
  const planetMat = k.phys(0xf7f7fa, 0.1, 0.2, 'Reno16_planet', { clearcoat: 1, iridescence: 0.6 });
  const orbitMat = k.std(0xbcc3d6, 0.9, 0.25, 'Reno16_orbit');

  group.add(new THREE.Mesh(k.block(W, H, D, R, 0.7), frameMat));
  const zBack = D / 2;
  const back = new THREE.Mesh(k.slab(W - 2.2, H - 2.2, R - 1.1, 0.3), backMat);
  back.position.z = zBack - 0.05;
  const screen = new THREE.Mesh(k.slab(W - 1.6, H - 1.6, R - 0.8, 0.3), screenMat);
  screen.position.z = -zBack + 0.05;
  group.add(back, screen);

  /* 側鍵：看螢幕時電源/音量在右 → 背面朝鏡頭時在左；智慧按鍵在另一側 */
  const btn = (side, len, y) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.0, len, 2.8), frameMat);
    m.position.set(side * (W / 2 + 0.25), y, 0);
    group.add(m);
  };
  btn(-1, 22, 38); btn(-1, 11, 14); btn(1, 9, 40);

  /* 相機：左上圓角方形凸台（約 38 × 43 mm，依官網照片比例估算） */
  const isW = 38, isH = 43, isD = 1.4;
  const isX = -W / 2 + 4.3 + isW / 2, isY = H / 2 - 5 - isH / 2;
  const island = new THREE.Mesh(k.slab(isW, isH, 7.5, isD, 0.4, 24), islandMat);
  island.position.set(isX, isY, zBack + 0.2 + isD / 2);
  group.add(island);
  const zIsland = zBack + 0.2 + isD + 0.4;
  const bigX = isX - isW / 2 + 10.3, smallX = isX + isW / 2 - 9.9;
  const topY = isY + isH / 2 - 11;
  addLens(THREE, k, group, bigX, topY, zIsland, 8.6, ringMat, glassMat, lensMat);            // 主鏡頭
  addLens(THREE, k, group, bigX, topY - 19.8, zIsland, 8.6, ringMat, glassMat, lensMat);     // 3.5 倍長焦
  addLens(THREE, k, group, smallX, topY + 1.5, zIsland, 5.0, ringMat, glassMat, lensMat);    // 超廣角
  const flashRing = new THREE.Mesh(k.disc(4.4, 0.6), ringMat);
  flashRing.position.set(smallX, topY - 10.5, zIsland + 0.3);
  const flash = new THREE.Mesh(k.disc(3.4, 0.4), flashMat);
  flash.position.set(smallX, topY - 10.5, zIsland + 0.6);
  group.add(flashRing, flash);

  /* 背面中下方：淡淡的星球＋光環（示意「3D 夢幻星球設計」，不照抄原圖樣） */
  const planet = new THREE.Mesh(new THREE.SphereGeometry(9, 40, 24), planetMat);
  planet.scale.z = 0.12;
  planet.position.set(4, -32, zBack + 0.35);
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(19, 0.35, 8, 96), orbitMat);
  orbit.scale.set(1, 0.42, 0.1);
  orbit.rotation.z = 0.32;
  orbit.position.set(4, -32, zBack + 0.35);
  group.add(planet, orbit);

  return group;
}

/* =====================================================================
   3. Apple Watch Series 12 46mm（錶面朝鏡頭）太空灰色鋁金屬錶殼＋海軍藍色運動型錶帶
   ===================================================================== */
export function buildWatch12(THREE) {
  const k = kit(THREE), C = WATCH_COLORS;
  const W = 40, H = 46, D = 9.7, R = 10.5;
  const group = new THREE.Group();
  group.name = 'AppleWatchS12_46';

  const caseMat = k.std(C.kase, 0.9, 0.32, 'Watch_case');
  const bandMat = k.phys(C.band, 0, 0.55, 'Watch_band', { clearcoat: 0.3, clearcoatRoughness: 0.6 });
  const glassMat = k.phys(0x030304, 0, 0.03, 'Watch_glass', { clearcoat: 1 });
  const studMat = k.std(0xc9ccd1, 1, 0.25, 'Watch_stud');
  const faceMat = k.std(0x9fe3ff, 0, 0.6, 'Watch_face', { emissive: 0x2a6e8a });

  /* 錶帶：一整圈扁平環（M/L），錶殼在環的前面 */
  const loopR = 34, sy = 1.28, sz = 0.92;
  const bandGeo = new THREE.TorusGeometry(loopR, 1.6, 20, 120);
  bandGeo.rotateY(Math.PI / 2);          // 環改到 YZ 平面（從側面看是一圈）
  bandGeo.scale(6.8, sy, sz);            // x 拉成錶帶寬約 22 mm；y、z 拉成橢圓
  group.add(new THREE.Mesh(bandGeo, bandMat));
  const frontZ = loopR * sz;             // 環最前面的位置

  /* 錶帶上的固定釘（運動型錶帶的扣法），在環的下後方外側 */
  const a = -2.1;                        // 角度（0 = 正前方，往下為負）
  const stud = new THREE.Mesh(k.disc(3.2, 1.4, 32), studMat);
  stud.position.set(0, Math.sin(a) * loopR * sy * 1.02, Math.cos(a) * loopR * sz * 1.02);
  stud.lookAt(0, stud.position.y * 2, stud.position.z * 2);
  group.add(stud);

  /* 錶殼 */
  const caseZ = frontZ + D / 2 - 1.5;
  const kase = new THREE.Mesh(k.block(W, H, D, R, 2.2, 24), caseMat);
  kase.position.z = caseZ;
  group.add(kase);
  const glass = new THREE.Mesh(k.slab(W - 3.2, H - 3.2, R - 1.6, 0.8, 0.6, 24), glassMat);
  glass.position.z = caseZ + D / 2 - 0.2;
  group.add(glass);

  /* 錶面：只畫一個簡單的原創時間刻度（不用 Apple 的錶面） */
  const fz = caseZ + D / 2 + 0.75;
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const len = i % 3 === 0 ? 3.2 : 1.6;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.7, len, 0.1), faceMat);
    const rr = 13.5 - len / 2;
    tick.position.set(Math.sin(ang) * rr * 0.86, Math.cos(ang) * rr, fz);
    tick.rotation.z = -ang;
    group.add(tick);
  }
  const hand1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 8, 0.1), caseMat.clone());
  hand1.material.color.set(0xffffff); hand1.material.emissive = new THREE.Color(0x777777);
  hand1.geometry.translate(0, 4, 0); hand1.rotation.z = -1.05; hand1.position.z = fz + 0.05;
  const hand2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 11, 0.1), hand1.material);
  hand2.geometry.translate(0, 5.5, 0); hand2.rotation.z = 1.05; hand2.position.z = fz + 0.1;
  group.add(hand1, hand2);

  /* 數位錶冠＋側邊按鈕（錶面朝鏡頭時在右側） */
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 3.2, 40), caseMat);
  crown.rotation.z = Math.PI / 2;
  crown.position.set(W / 2 + 1.3, 9, caseZ);
  for (let i = 0; i < 24; i++) {          // 錶冠上的直紋
    const g = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.35, 0.35), caseMat);
    const ang = (i / 24) * Math.PI * 2;
    g.position.set(W / 2 + 1.3, 9 + Math.cos(ang) * 3.45, caseZ + Math.sin(ang) * 3.45);
    group.add(g);
  }
  const button = new THREE.Mesh(k.block(1.6, 13, 3.4, 1.6, 0.5, 12), caseMat);
  button.position.set(W / 2 + 0.3, -7, caseZ);
  group.add(crown, button);

  return group;
}

/* =====================================================================
   耳機共用：充電盒下方、兩支耳機浮在上方
   ===================================================================== */
function arrangeBuds(group, caseObj, caseH, left, right, gapAbove, spread, tilt) {
  caseObj.position.y = -caseH / 2 - gapAbove / 2;
  const y = gapAbove / 2 + 6;
  left.position.set(-spread, y, 2);
  right.position.set(spread, y, 2);
  left.rotation.set(0.15, 0.55, tilt);
  right.rotation.set(0.15, -0.55, -tilt);
  group.add(caseObj, left, right);
}

/* =====================================================================
   4. AirPods 5（無線充電盒版）白色
   造型照 Apple 支援頁「AirPods 5 配備無線充電盒型號 - 技術規格」的官方產品圖（2026-12-28 看過）：
   充電盒打開、兩支耳機柄朝下插在盒裡；盒身寬略大於高、下緣很圓；
   盒身與上方托盤交界處有一條銀色鉸鏈，下方正中央一顆綠色指示燈；
   耳機頭內側有深色橢圓出音網、正面一個小黑點感應器、頂部一道深色細縫。
   ===================================================================== */
export function buildAirPods5(THREE) {
  const k = kit(THREE), C = AIRPODS_COLORS;
  const group = new THREE.Group();
  group.name = 'AirPods5';

  const bodyMat = k.phys(C.body, 0, 0.28, 'AirPods_body', { clearcoat: 1, clearcoatRoughness: 0.12 });
  const trayMat = k.phys(0xeeeeec, 0, 0.35, 'AirPods_tray', { clearcoat: 0.6 });
  const cavityMat = k.std(0xd9dad8, 0, 0.6, 'AirPods_cavity');
  const meshMat = k.std(0x2f3034, 0.4, 0.7, 'AirPods_mesh');
  const silverMat = k.std(0xcfd2d6, 1, 0.25, 'AirPods_silver');
  const ledMat = k.std(0x5dff7a, 0, 0.4, 'AirPods_led', { emissive: 0x39e05a, emissiveIntensity: 1 });

  /* 充電盒（官方尺寸 50.1 × 46.2 × 21.2 mm；打開狀態：下方盒身＋上方托盤） */
  const CW = 50.1, CD = 21.2, bodyH = 33, trayH = 15;
  const body = new THREE.Mesh(k.block(CW, bodyH, CD, 12, 6, 32), bodyMat);
  body.position.y = -bodyH / 2;
  const tray = new THREE.Mesh(k.block(CW - 1.5, trayH + 4, CD - 1, 9, 4.5, 32), trayMat);
  tray.position.y = trayH / 2 - 2;
  group.add(body, tray);
  const hinge = new THREE.Mesh(k.block(24, 3.4, 2.2, 1.2, 0.5, 12), silverMat);   // 銀色鉸鏈
  hinge.position.set(0, 0.2, CD / 2 - 0.4);
  const led = new THREE.Mesh(k.disc(0.75, 0.3, 24), ledMat);                    // 綠色指示燈
  led.position.set(0, -5, CD / 2 + 0.02);
  group.add(hinge, led);
  for (const side of [-1, 1]) {                                                 // 托盤上放耳機的凹槽
    const cav = new THREE.Mesh(new THREE.SphereGeometry(7.5, 32, 16), cavityMat);
    cav.scale.set(1.1, 0.08, 0.9);
    cav.position.set(side * 12.5, trayH + 0.05, 0);
    group.add(cav);
  }
  for (let i = -2; i <= 2; i++) {                                               // 底部喇叭孔
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.4, 12), meshMat);
    hole.position.set(i * 2.2 - 9, -bodyH + 0.05, 0);
    group.add(hole);
  }
  const usb = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.6, 2.6), meshMat);     // 底部 USB-C
  usb.position.set(0, -bodyH + 0.1, 0);
  group.add(usb);

  /* 耳機：柄朝下插在盒裡，頭稍微往外傾 */
  const bud = (side) => {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CapsuleGeometry(2.8, 12, 8, 20), bodyMat);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 1.4, 24), silverMat);
    tip.position.y = -7.6;
    const hc = [0, 14.5, 0.6];
    const head = new THREE.Mesh(new THREE.SphereGeometry(10, 44, 30), bodyMat);
    head.scale.set(1, 0.9, 0.82);
    head.position.set(...hc);
    const grill = onSurface(THREE, new THREE.Mesh(k.disc(2.4, 0.6, 32), meshMat), hc, [-side * 0.75, -0.25, 0.45], 9.3);
    grill.scale.set(1, 1.7, 1);
    const dot = onSurface(THREE, new THREE.Mesh(k.disc(1.0, 0.5, 24), meshMat), hc, [side * 0.15, 0.2, 0.96], 8.1);
    const slit = onSurface(THREE, new THREE.Mesh(k.disc(1.0, 0.4, 24), meshMat), hc, [side * 0.1, 0.92, 0.3], 8.8);
    slit.scale.set(4.4, 0.9, 1);
    g.add(stem, tip, head, grill, dot, slit);
    g.position.set(side * 14.6, trayH + 6.6, 0);
    g.rotation.set(0, side * 0.4, -side * 0.1);
    return g;
  };
  group.add(bud(-1), bud(1));
  return group;
}

/* =====================================================================
   5. Galaxy Buds4 白色
   ===================================================================== */
export function buildBuds4(THREE) {
  const k = kit(THREE), C = BUDS4_COLORS;
  const group = new THREE.Group();
  group.name = 'GalaxyBuds4';

  const bodyMat = k.phys(C.body, 0, 0.32, 'Buds4_body', { clearcoat: 1, clearcoatRoughness: 0.15 });
  const bladeMat = k.std(C.blade, 1, 0.3, 'Buds4_blade');           // 銀色金屬片
  const meshMat = k.std(0x45474b, 0.4, 0.7, 'Buds4_mesh');
  const grillMat = k.std(0x9a9ea4, 0.8, 0.5, 'Buds4_topgrill');
  const lidMat = k.phys(C.lid, 0, 0.12, 'Buds4_lid', {
    transparent: true, opacity: 0.42, transmission: 0, clearcoat: 1, depthWrite: false,
  });
  const ledMat = k.std(0xffffff, 0, 0.4, 'Buds4_led', { emissive: 0x7dff9a, emissiveIntensity: 0.9 });

  /* 充電盒 51 × 51 × 28.3：下半白色、上蓋透明（看得到裡面的耳機） */
  const CW = 51, CH = 51, CD = 28.3, lidH = 19;
  const box = new THREE.Group();
  const lower = new THREE.Mesh(k.block(CW, CH - lidH, CD, 9, 4, 24), bodyMat);
  lower.position.y = -lidH / 2;
  const lid = new THREE.Mesh(k.block(CW, lidH + 2, CD, 9, 4, 24), lidMat);
  lid.position.y = CH / 2 - lidH / 2 - 1;
  lid.renderOrder = 2;
  box.add(lower, lid);
  for (const sx of [-1, 1]) {            // 透明蓋裡看到的兩個耳機頭
    const h = new THREE.Mesh(new THREE.SphereGeometry(7.5, 28, 20), bodyMat);
    h.scale.set(1, 0.8, 0.9);
    h.position.set(sx * 11, CH / 2 - lidH + 4, 0);
    box.add(h);
  }
  const led = new THREE.Mesh(k.disc(0.8, 0.3, 24), ledMat);
  led.position.set(0, -6, CD / 2 + 0.05);
  box.add(led);

  /* 耳機：圓頭＋扁平金屬片柄 */
  const bud = (mirror) => {
    const g = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(8.8, 40, 28), bodyMat);
    head.scale.set(1, 0.9, 1);
    head.position.y = 8.5;
    const grill = onSurface(THREE, new THREE.Mesh(k.disc(2.0, 0.6, 32), meshMat), [0, 8.5, 0], [mirror * 0.8, 0.05, 0.6], 8.4);
    grill.scale.set(1, 1.4, 1);
    const stemBody = new THREE.Mesh(k.block(7, 22, 4.6, 3.4, 1.2, 16), bodyMat);
    stemBody.position.set(0, -4, 1.2);
    const blade = new THREE.Mesh(k.block(6.2, 21, 1.2, 3.0, 0.4, 16), bladeMat);
    blade.position.set(0, -4, 3.6);
    const top = new THREE.Mesh(k.disc(2.1, 0.4, 24), grillMat);   // 柄上方的小網孔
    top.position.set(0, 4.3, 4.3);
    g.add(head, grill, stemBody, blade, top);
    g.rotation.z = mirror * 0.12;
    return g;
  };
  arrangeBuds(group, box, CH, bud(-1), bud(1), 14, 13.5, 0.2);
  return group;
}
