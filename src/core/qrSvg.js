import { svgEl } from './dom.js';

const SINGLE_BLOCK_VERSIONS = [
  { v: 2, size: 25, dataCw: 34, ecCw: 10, align: 18 },
  { v: 3, size: 29, dataCw: 55, ecCw: 15, align: 22 },
  { v: 4, size: 33, dataCw: 80, ecCw: 20, align: 26 },
  { v: 5, size: 37, dataCw: 108, ecCw: 26, align: 30 }
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_EXP[i + 255] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
})();

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function computeReedSolomon(dataBytes, ecCount) {
  let gen = [1];
  for (let i = 0; i < ecCount; i++) {
    const next = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], GF_EXP[i]);
    }
    gen = next;
  }

  const msg = [...dataBytes, ...new Array(ecCount).fill(0)];
  for (let i = 0; i < dataBytes.length; i++) {
    const coef = msg[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        msg[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return msg.slice(dataBytes.length);
}

function computeFormatBits(maskId) {
  const data = (0b01 << 3) | (maskId & 7); // EC Level L (01) + Mask
  let rem = data << 10;
  for (let bit = 14; bit >= 10; bit--) {
    if ((rem >> bit) & 1) rem ^= 0x537 << (bit - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function maskRule(maskId, r, c) {
  switch (maskId) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return false;
  }
}

function scoreMatrix(mat, size) {
  let penalty = 0;
  for (let r = 0; r < size; r++) {
    let runR = 1;
    let runC = 1;
    for (let i = 1; i < size; i++) {
      runR = mat[r][i] === mat[r][i - 1] ? runR + 1 : 1;
      if (runR === 5) penalty += 3;
      else if (runR > 5) penalty += 1;

      runC = mat[i][r] === mat[i - 1][r] ? runC + 1 : 1;
      if (runC === 5) penalty += 3;
      else if (runC > 5) penalty += 1;
    }
  }
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = mat[r][c];
      if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) {
        penalty += 3;
      }
    }
  }
  return penalty;
}

export function createQrCodeSvg(text, className = 'ret-cert-qr-svg') {
  let bytes = new TextEncoder().encode(String(text || 'CYBER_LAB'));
  if (bytes.length > 106) {
    bytes = bytes.slice(0, 106);
  }
  const spec =
    SINGLE_BLOCK_VERSIONS.find((v) => bytes.length <= v.dataCw - 2) ||
    SINGLE_BLOCK_VERSIONS[SINGLE_BLOCK_VERSIONS.length - 1];

  const { v, size, dataCw, ecCw, align } = spec;
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);

  const maxBits = dataCw * 8;
  const term = Math.min(4, maxBits - bits.length);
  for (let i = 0; i < term; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  let padToggle = true;
  while (bits.length < maxBits) {
    pushBits(padToggle ? 0xec : 0x11, 8);
    padToggle = !padToggle;
  }

  const dataBytes = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let b = 0; b < 8; b++) val = (val << 1) | bits[i + b];
    dataBytes.push(val);
  }

  const ecBytes = computeReedSolomon(dataBytes, ecCw);
  const allBits = [];
  for (const b of [...dataBytes, ...ecBytes]) {
    for (let i = 7; i >= 0; i--) allBits.push((b >> i) & 1);
  }

  const base = Array.from({ length: size }, () => new Uint8Array(size));
  const isFn = Array.from({ length: size }, () => new Uint8Array(size));

  const placeFinder = (row, col) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = row + dr;
        const c = col + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        isFn[r][c] = 1;
        if (dr === -1 || dr === 7 || dc === -1 || dc === 7) base[r][c] = 0;
        else base[r][c] = dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) ? 1 : 0;
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      isFn[align + dr][align + dc] = 1;
      base[align + dr][align + dc] = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0) ? 1 : 0;
    }
  }

  for (let i = 8; i <= size - 9; i++) {
    isFn[6][i] = 1;
    base[6][i] = i % 2 === 0 ? 1 : 0;
    isFn[i][6] = 1;
    base[i][6] = i % 2 === 0 ? 1 : 0;
  }

  isFn[4 * v + 9][8] = 1;
  base[4 * v + 9][8] = 1;

  const fmtCoords1 = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
  ];
  const fmtCoords2 = [
    [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8], [size - 5, 8], [size - 6, 8], [size - 7, 8],
    [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5], [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1]
  ];
  for (const [r, c] of [...fmtCoords1, ...fmtCoords2]) isFn[r][c] = 1;

  let bitIdx = 0;
  let dirUp = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5;
    for (let step = 0; step < size; step++) {
      const r = dirUp ? size - 1 - step : step;
      for (const c of [col, col - 1]) {
        if (!isFn[r][c]) {
          base[r][c] = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
        }
      }
    }
    dirUp = !dirUp;
  }

  let bestMat = null;
  let bestScore = Infinity;

  for (let maskId = 0; maskId < 8; maskId++) {
    const candidate = base.map((row) => new Uint8Array(row));
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFn[r][c] && maskRule(maskId, r, c)) candidate[r][c] ^= 1;
      }
    }
    const fmt = computeFormatBits(maskId);
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> (14 - i)) & 1;
      const [r1, c1] = fmtCoords1[i];
      const [r2, c2] = fmtCoords2[i];
      candidate[r1][c1] = bit;
      candidate[r2][c2] = bit;
    }
    const sc = scoreMatrix(candidate, size);
    if (sc < bestScore) {
      bestScore = sc;
      bestMat = candidate;
    }
  }

  const quiet = 3;
  const fullSize = size + quiet * 2;
  let d = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (bestMat[r][c]) d += `M${c + quiet} ${r + quiet}h1v1h-1z`;
    }
  }

  return svgEl(
    'svg',
    { viewBox: `0 0 ${fullSize} ${fullSize}`, className, role: 'img', 'aria-label': 'Verification QR Code' },
    svgEl('rect', { x: 0, y: 0, width: fullSize, height: fullSize, rx: 2, fill: '#ffffff' }),
    svgEl('path', { d, fill: '#030712' })
  );
}