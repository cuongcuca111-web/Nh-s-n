import * as THREE from 'three';

export interface ProceduralTexturePack {
  woodAlbedo: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  bambooAlbedo: THREE.CanvasTexture;
  bambooBump: THREE.CanvasTexture;
  stoneAlbedo: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  roofAlbedo: THREE.CanvasTexture;
  roofBump: THREE.CanvasTexture;
  brocadeAlbedo: THREE.CanvasTexture;
  solarAlbedo: THREE.CanvasTexture;
  courtyardAlbedo: THREE.CanvasTexture;
  courtyardBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function deterministicRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createWoodCanvases(): { albedo: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const [albedo, ctx] = makeCanvas(512, 512);
  const [bump, bctx] = makeCanvas(512, 512);
  const rand = deterministicRand(4211);

  ctx.fillStyle = '#73482b';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Fine hardwood grain fibers
  for (let i = 0; i < 240; i++) {
    const x = rand() * 512;
    const width = 1 + rand() * 4;
    const shade = Math.floor(rand() * 34) - 17;
    const r = Math.min(255, Math.max(0, 112 + shade));
    const g = Math.min(255, Math.max(0, 68 + Math.floor(shade * 0.7)));
    const b = Math.min(255, Math.max(0, 40 + Math.floor(shade * 0.5)));

    ctx.strokeStyle = `rgba(${r},${g},${b},0.48)`;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    const wave = (rand() - 0.5) * 14;
    ctx.bezierCurveTo(x + wave, 170, x - wave, 340, x, 512);
    ctx.stroke();

    const bumpVal = 128 + shade * 2;
    bctx.strokeStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
    bctx.lineWidth = width * 0.7;
    bctx.beginPath();
    bctx.moveTo(x, 0);
    bctx.bezierCurveTo(x + wave, 170, x - wave, 340, x, 512);
    bctx.stroke();
  }

  // Plank join seams
  for (let px = 0; px < 512; px += 128) {
    ctx.fillStyle = 'rgba(35, 20, 10, 0.35)';
    ctx.fillRect(px, 0, 2, 512);
    bctx.fillStyle = '#383838';
    bctx.fillRect(px, 0, 2, 512);
  }

  return { albedo, bump };
}

function createBambooCanvases(): { albedo: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const [albedo, ctx] = makeCanvas(512, 512);
  const [bump, bctx] = makeCanvas(512, 512);

  ctx.fillStyle = '#b9935f';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#707070';
  bctx.fillRect(0, 0, 512, 512);

  const cell = 32;
  for (let y = 0; y < 512; y += cell) {
    for (let x = 0; x < 512; x += cell) {
      const horiz = ((x / cell) + (y / cell)) % 2 === 0;
      const grad = horiz
        ? ctx.createLinearGradient(x, y, x, y + cell)
        : ctx.createLinearGradient(x, y, x + cell, y);

      grad.addColorStop(0, '#967243');
      grad.addColorStop(0.5, '#cfa871');
      grad.addColorStop(1, '#8c693c');

      ctx.fillStyle = grad;
      ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);

      const bGrad = horiz
        ? bctx.createLinearGradient(x, y, x, y + cell)
        : bctx.createLinearGradient(x, y, x + cell, y);
      bGrad.addColorStop(0, '#555555');
      bGrad.addColorStop(0.5, '#dcdcdc');
      bGrad.addColorStop(1, '#555555');
      bctx.fillStyle = bGrad;
      bctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    }
  }

  return { albedo, bump };
}

function createStoneCanvases(): { albedo: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const [albedo, ctx] = makeCanvas(512, 512);
  const [bump, bctx] = makeCanvas(512, 512);
  const rand = deterministicRand(9012);

  ctx.fillStyle = '#777a78';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1600; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 2 + rand() * 14;
    const delta = Math.floor(rand() * 44) - 22;
    const base = 118 + delta;
    ctx.fillStyle = `rgba(${base - 3}, ${base}, ${base + 2}, 0.28)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bv = Math.min(255, Math.max(0, 128 + delta * 2));
    bctx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
    bctx.beginPath();
    bctx.arc(x, y, r, 0, Math.PI * 2);
    bctx.fill();
  }

  return { albedo, bump };
}

function createCourtyardCanvases(): { albedo: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const [albedo, ctx] = makeCanvas(512, 512);
  const [bump, bctx] = makeCanvas(512, 512);
  const rand = deterministicRand(7723);

  ctx.fillStyle = '#5a5853';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#303030';
  bctx.fillRect(0, 0, 512, 512);

  const rows = 6;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const colW = 512 / cols;
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const tone = 112 + Math.floor(rand() * 26);
      ctx.fillStyle = `rgb(${tone + 4}, ${tone + 1}, ${tone - 5})`;
      ctx.fillRect(x + 4, y + 4, colW - 8, rowH - 8);

      bctx.fillStyle = `rgb(${165 + Math.floor(rand() * 35)},${165 + Math.floor(rand() * 35)},${165 + Math.floor(rand() * 35)})`;
      bctx.fillRect(x + 4, y + 4, colW - 8, rowH - 8);
    }
  }

  for (let i = 0; i < 800; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const v = 95 + Math.floor(rand() * 45);
    ctx.fillStyle = `rgba(${v},${v - 2},${v - 6},0.22)`;
    ctx.fillRect(x, y, 4, 4);
  }

  return { albedo, bump };
}

function createRoofCanvases(): { albedo: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const [albedo, ctx] = makeCanvas(512, 512);
  const [bump, bctx] = makeCanvas(512, 512);
  const rand = deterministicRand(3005);

  ctx.fillStyle = '#3b2e26';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#505050';
  bctx.fillRect(0, 0, 512, 512);

  const rowH = 24;
  const tileW = 32;
  for (let row = 0; row < 512 / rowH; row++) {
    const y = row * rowH;
    const shift = (row % 2) * (tileW / 2);
    for (let x = -tileW; x < 512 + tileW; x += tileW) {
      const shade = Math.floor(rand() * 22) - 11;
      const r = 68 + shade;
      const g = 52 + Math.floor(shade * 0.8);
      const b = 42 + Math.floor(shade * 0.7);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x + shift + 1, y + 1, tileW - 2, rowH - 3);

      // Shadow lip along bottom of each shingle course
      ctx.fillStyle = 'rgba(18, 13, 10, 0.55)';
      ctx.fillRect(x + shift, y + rowH - 3, tileW, 3);

      bctx.fillStyle = '#c8c8c8';
      bctx.fillRect(x + shift + 1, y + 1, tileW - 2, rowH - 4);
      bctx.fillStyle = '#252525';
      bctx.fillRect(x + shift, y + rowH - 3, tileW, 3);
    }
  }

  return { albedo, bump };
}

function createBrocadeCanvas(): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(512, 128);
  // Deep indigo/charcoal traditional Thai brocade base
  ctx.fillStyle = '#261e1d';
  ctx.fillRect(0, 0, 512, 128);

  // Horizontal ochre and crimson woven borders
  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, 8, 512, 6);
  ctx.fillRect(0, 114, 512, 6);

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(0, 18, 512, 8);
  ctx.fillRect(0, 102, 512, 8);

  // Repeating Thai diamond (quả trám / hoa văn Thái) motifs
  const step = 64;
  for (let x = 0; x < 512; x += step) {
    const cx = x + step / 2;
    const cy = 64;

    // Outer crimson diamond
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 30);
    ctx.lineTo(cx + 26, cy);
    ctx.lineTo(cx, cy + 30);
    ctx.lineTo(cx - 26, cy);
    ctx.closePath();
    ctx.fill();

    // Inner amber gold diamond
    ctx.fillStyle = '#e5a93c';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 18);
    ctx.lineTo(cx + 15, cy);
    ctx.lineTo(cx, cy + 18);
    ctx.lineTo(cx - 15, cy);
    ctx.closePath();
    ctx.fill();

    // Cream center star
    ctx.fillStyle = '#f5f0e6';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7);
    ctx.lineTo(cx + 6, cy);
    ctx.lineTo(cx, cy + 7);
    ctx.lineTo(cx - 6, cy);
    ctx.closePath();
    ctx.fill();
  }

  return canvas;
}

function createSolarPanelCanvas(): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#0d1b31';
  ctx.fillRect(0, 0, 512, 512);

  const cols = 6;
  const rows = 10;
  const cellW = 512 / cols;
  const cellH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cellW;
      const y = r * cellH;
      const grad = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
      grad.addColorStop(0, '#102546');
      grad.addColorStop(0.5, '#173561');
      grad.addColorStop(1, '#0e1f3a');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);

      // Fine silver busbars
      ctx.fillStyle = 'rgba(186, 214, 245, 0.35)';
      ctx.fillRect(x + cellW * 0.33, y + 2, 1.2, cellH - 4);
      ctx.fillRect(x + cellW * 0.66, y + 2, 1.2, cellH - 4);
    }
  }

  // Outer anodized aluminum frame border
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 502);

  return canvas;
}

function createContactShadowCanvas(): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 124);
  grad.addColorStop(0, 'rgba(15, 12, 10, 0.58)');
  grad.addColorStop(0.6, 'rgba(15, 12, 10, 0.25)');
  grad.addColorStop(1, 'rgba(15, 12, 10, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return canvas;
}

export function createProceduralTexturePack(maxAnisotropy: number): ProceduralTexturePack {
  const wood = createWoodCanvases();
  const bamboo = createBambooCanvases();
  const stone = createStoneCanvases();
  const roof = createRoofCanvases();
  const courtyard = createCourtyardCanvases();
  const brocadeCanvas = createBrocadeCanvas();
  const solarCanvas = createSolarPanelCanvas();
  const contactCanvas = createContactShadowCanvas();

  const woodAlbedo = configureTexture(wood.albedo, true, maxAnisotropy, 1.5, 2.5);
  const woodBump = configureTexture(wood.bump, false, maxAnisotropy, 1.5, 2.5);

  const bambooAlbedo = configureTexture(bamboo.albedo, true, maxAnisotropy, 3, 2);
  const bambooBump = configureTexture(bamboo.bump, false, maxAnisotropy, 3, 2);

  const stoneAlbedo = configureTexture(stone.albedo, true, maxAnisotropy, 1.5, 1.5);
  const stoneBump = configureTexture(stone.bump, false, maxAnisotropy, 1.5, 1.5);

  const roofAlbedo = configureTexture(roof.albedo, true, maxAnisotropy, 5, 4);
  const roofBump = configureTexture(roof.bump, false, maxAnisotropy, 5, 4);

  const brocadeAlbedo = configureTexture(brocadeCanvas, true, maxAnisotropy, 4, 1);
  const solarAlbedo = configureTexture(solarCanvas, true, maxAnisotropy, 1, 1);

  const courtyardAlbedo = configureTexture(courtyard.albedo, true, maxAnisotropy, 4, 4);
  const courtyardBump = configureTexture(courtyard.bump, false, maxAnisotropy, 4, 4);

  const contactShadow = new THREE.CanvasTexture(contactCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;
  contactShadow.needsUpdate = true;

  const allTextures = [
    woodAlbedo,
    woodBump,
    bambooAlbedo,
    bambooBump,
    stoneAlbedo,
    stoneBump,
    roofAlbedo,
    roofBump,
    brocadeAlbedo,
    solarAlbedo,
    courtyardAlbedo,
    courtyardBump,
    contactShadow,
  ];

  return {
    woodAlbedo,
    woodBump,
    bambooAlbedo,
    bambooBump,
    stoneAlbedo,
    stoneBump,
    roofAlbedo,
    roofBump,
    brocadeAlbedo,
    solarAlbedo,
    courtyardAlbedo,
    courtyardBump,
    contactShadow,
    dispose: () => {
      for (const tex of allTextures) {
        tex.dispose();
      }
    },
  };
}
