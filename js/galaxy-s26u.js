/* Galaxy S26 Ultra 近似造型 3D 模型（禾鉅自繪原創，用程式畫出，不使用任何外部模型檔，沒有授權問題）
   只是外型示意：尺寸約 163.6 × 78.1 × 7.9 mm、直排三鏡頭凸台、右側潛望鏡頭與閃光燈。
   不放任何商標或 logo。
   用法：import { buildGalaxyS26U } from './js/galaxy-s26u.js';  const group = buildGalaxyS26U(THREE);
   背面朝 +Z（跟 iPhone 模型一樣），中心在原點，單位是 mm。
   要換顏色：改下面 COLORS。 */
export const COLORS = {
  back:  0x7d74a6,   // 背板：霧面紫
  frame: 0xa4a4ae,   // 邊框：鈦金屬灰
  ring:  0x2a2a30,   // 鏡頭外圈
};

export function buildGalaxyS26U(THREE) {
  const W = 78.1, H = 163.6, D = 7.9, R = 11;   // 寬、高、厚、圓角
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
  const frameMat = new THREE.MeshStandardMaterial({ color: COLORS.frame, metalness: 1, roughness: 0.3, name: 'S26U_frame' });
  const backMat = new THREE.MeshPhysicalMaterial({
    color: COLORS.back, metalness: 0.15, roughness: 0.42,
    clearcoat: 1, clearcoatRoughness: 0.35, name: 'S26U_back',
  });
  const screenMat = new THREE.MeshPhysicalMaterial({ color: 0x050507, metalness: 0, roughness: 0.06, clearcoat: 1, name: 'S26U_screen' });
  const ringMat = new THREE.MeshStandardMaterial({ color: COLORS.ring, metalness: 1, roughness: 0.22, name: 'S26U_ring' });
  const islandMat = new THREE.MeshStandardMaterial({ color: COLORS.back, metalness: 0.7, roughness: 0.25, name: 'S26U_island' });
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

  /* ---------- 相機：左上直排三鏡頭凸台 ---------- */
  const camX = -W / 2 + 16, top = H / 2 - 15, gap = 14.2;
  const islandH = gap * 2 + 14.4, islandW = 14.4, islandD = 0.9;
  const island = new THREE.Mesh(slab(islandW, islandH, islandW / 2 - 0.01, islandD, 0.25, 24), islandMat);
  island.position.set(camX, top - gap, zBack + 0.25 + islandD / 2);
  group.add(island);
  const zIsland = zBack + 0.25 + islandD + 0.25;

  const lens = (x, y, z, rOuter) => {
    const ring = new THREE.Mesh(disc(rOuter, 1.4), ringMat);
    ring.position.set(x, y, z + 0.7);
    const glass = new THREE.Mesh(disc(rOuter * 0.84, 0.2), glassMat);
    glass.position.set(x, y, z + 1.45);
    const inner = new THREE.Mesh(disc(rOuter * 0.42, 0.2), lensMat);
    inner.position.set(x, y, z + 1.5);
    const dot = new THREE.Mesh(disc(rOuter * 0.16, 0.2), glassMat);
    dot.position.set(x, y, z + 1.55);
    group.add(ring, glass, inner, dot);
  };
  [0, 1, 2].forEach(i => lens(camX, top - i * gap, zIsland, 6.0));

  /* 右側：潛望鏡頭（較小）、閃光燈、雷射對焦 */
  lens(camX + 13.5, top, zBack, 5.0);
  const flash = new THREE.Mesh(disc(2.1, 0.5), flashMat);
  flash.position.set(camX + 13.5, top - gap + 1, zBack + 0.35);
  const laser = new THREE.Mesh(disc(1.3, 0.4), glassMat);
  laser.position.set(camX + 13.5, top - gap - 5.5, zBack + 0.3);
  group.add(flash, laser);

  /* ---------- 底部：S Pen 筆頭、USB-C ---------- */
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.2, 24), ringMat);
  pen.position.set(W / 2 - 13, -H / 2 - 0.1, 0);
  const usb = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.2, 2.6), ringMat);
  usb.position.set(0, -H / 2 - 0.1, 0);
  group.add(pen, usb);

  return group;
}
