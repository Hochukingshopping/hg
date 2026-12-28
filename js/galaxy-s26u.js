/* Galaxy S26 Ultra 近似造型 3D 模型（禾鉅自繪原創，用程式畫出，不使用任何外部模型檔，沒有授權問題）
   外型依三星官方規格與評測照片（2026-12-28 核對）：
   - 尺寸 163.6 × 78.1 × 7.9 mm（三星新聞稿規格表），邊角比 S25 Ultra 圓
   - 背面左上：藥丸形凸台裝三顆大鏡頭（直排）；凸台右邊上下兩個小圓、中間閃光燈
   - 邊框是鋁合金（Armor Aluminum），顏色跟背板同色系；示範色為 Cobalt Violet（深藍紫）
   - 電源/音量鍵在右側（看螢幕時），底部 USB-C，S Pen 在底部靠左
   不放任何商標或 logo。
   用法：import { buildGalaxyS26U } from './js/galaxy-s26u.js';  const group = buildGalaxyS26U(THREE);
   背面朝 +Z（跟 iPhone 模型一樣），中心在原點，單位是 mm。
   要換顏色：改下面 COLORS。 */
export const COLORS = {
  back:  0x4c4c72,   // 背板：Cobalt Violet 深藍紫（霧面）
  frame: 0x6a6a92,   // 邊框：同色系鋁合金
  ring:  0x1e1e26,   // 鏡頭外圈
};

export function buildGalaxyS26U(THREE) {
  const W = 78.1, H = 163.6, D = 7.9, R = 12;   // 寬、高、厚、圓角
  const B = 0.9;                               // 邊框倒角
  const group = new THREE.Group();
  group.name = 'GalaxyS26Ultra';

  const roundedRect = (w, h, r) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };
  const slab = (w, h, r, depth, bevel = 0, seg = 12) => {
    const g = new THREE.ExtrudeGeometry(roundedRect(w, h, r), {
      depth, curveSegments: seg, bevelEnabled: bevel > 0,
      bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4,
    });
    g.translate(0, 0, -depth / 2);
    return g;
  };
  const disc = (radius, height, seg = 48) => {
    const g = new THREE.CylinderGeometry(radius, radius, height, seg);
    g.rotateX(Math.PI / 2);   // 軸改成 Z
    return g;
  };

  /* ---------- 材質 ---------- */
  const frameMat = new THREE.MeshStandardMaterial({ color: COLORS.frame, metalness: 0.9, roughness: 0.38, name: 'S26U_frame' });
  const backMat = new THREE.MeshPhysicalMaterial({
    color: COLORS.back, metalness: 0.1, roughness: 0.5,
    clearcoat: 1, clearcoatRoughness: 0.35, name: 'S26U_back',
  });
  const screenMat = new THREE.MeshPhysicalMaterial({ color: 0x050507, metalness: 0, roughness: 0.06, clearcoat: 1, name: 'S26U_screen' });
  const ringMat = new THREE.MeshStandardMaterial({ color: COLORS.ring, metalness: 1, roughness: 0.22, name: 'S26U_ring' });
  const islandMat = new THREE.MeshPhysicalMaterial({ color: COLORS.back, metalness: 0.2, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.2, name: 'S26U_island' });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x040406, metalness: 0, roughness: 0.04, clearcoat: 1, name: 'S26U_lensglass' });
  const lensMat = new THREE.MeshPhysicalMaterial({ color: 0x1a2350, metalness: 0.6, roughness: 0.12, clearcoat: 1, name: 'S26U_lens' });
  const flashMat = new THREE.MeshStandardMaterial({ color: 0xe9e4d6, metalness: 0, roughness: 0.5, emissive: 0x332f26, name: 'S26U_flash' });

  /* ---------- 機身：邊框 + 背板 + 螢幕 ---------- */
  const bodyDepth = D - 2 * B;
  group.add(new THREE.Mesh(slab(W - 2 * B, H - 2 * B, R - B, bodyDepth, B), frameMat));
  const zBack = D / 2;                                   // 背面位置
  const back = new THREE.Mesh(slab(W - 2.2, H - 2.2, R - 1.1, 0.3), backMat);
  back.position.z = zBack - 0.05;
  group.add(back);
  const screen = new THREE.Mesh(slab(W - 1.6, H - 1.6, R - 0.8, 0.3), screenMat);
  screen.position.z = -zBack + 0.05;
  group.add(screen);

  /* ---------- 側邊按鍵（看螢幕時在右側；背面朝鏡頭時在左邊）：音量在上、電源在下 ---------- */
  const btn = (len, y) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.0, len, 3.2), frameMat);
    m.position.set(-W / 2 - 0.25, y, 0);
    group.add(m);
  };
  btn(24, 40);
  btn(13, 18);

  /* ---------- 相機：左上藥丸形凸台，直排三顆大鏡頭（比例依評測照片估算） ---------- */
  const camX = -W / 2 + 13.7;              // 大鏡頭中心 x（凸台離左邊約 4.7 mm）
  const gap = 17.5, lensR = 7.75;          // 鏡頭間距、大鏡頭外圈半徑（直徑約 15.5 mm）
  const islandW = 18, islandH = gap * 2 + islandW, islandD = 1.5;
  const islandY = H / 2 - 4.5 - islandH / 2;   // 凸台上緣離頂邊約 4.5 mm
  const top = islandY + gap;                   // 最上面鏡頭中心 y
  const rim = new THREE.Mesh(slab(islandW + 0.8, islandH + 0.8, islandW / 2 + 0.39, 0.6, 0, 32), frameMat);   // 凸台金屬細邊
  rim.position.set(camX, islandY, zBack + 0.3);
  const island = new THREE.Mesh(slab(islandW, islandH, islandW / 2 - 0.01, islandD, 0.2, 32), islandMat);
  island.position.set(camX, islandY, zBack + 0.2 + islandD / 2);
  group.add(rim, island);
  const zIsland = zBack + 0.2 + islandD + 0.2;

  const lens = (x, y, z, rOuter) => {
    const ring = new THREE.Mesh(disc(rOuter, 1.4), ringMat);
    ring.position.set(x, y, z + 0.7);
    const glass = new THREE.Mesh(disc(rOuter * 0.8, 0.2), glassMat);
    glass.position.set(x, y, z + 1.45);
    const inner = new THREE.Mesh(disc(rOuter * 0.4, 0.2), lensMat);
    inner.position.set(x, y, z + 1.5);
    const dot = new THREE.Mesh(disc(rOuter * 0.15, 0.2), glassMat);
    dot.position.set(x, y, z + 1.55);
    group.add(ring, glass, inner, dot);
  };
  [0, 1, 2].forEach(i => lens(camX, top - i * gap, zIsland, lensR));

  /* 凸台右邊：上下兩個小圓（對齊上面兩顆大鏡頭），中間閃光燈 */
  const sideX = camX + 15.1;
  lens(sideX, top, zBack, 4.5);
  lens(sideX, top - gap, zBack, 4.5);
  const flash = new THREE.Mesh(disc(1.7, 0.5), flashMat);
  flash.position.set(sideX, top - 8.3, zBack + 0.35);
  group.add(flash);

  /* ---------- 底部：S Pen 筆頭、USB-C ---------- */
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.2, 24), ringMat);
  pen.position.set(W / 2 - 13, -H / 2 - 0.1, 0);
  const usb = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.2, 2.6), ringMat);
  usb.position.set(0, -H / 2 - 0.1, 0);
  group.add(pen, usb);

  return group;
}
