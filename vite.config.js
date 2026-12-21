import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function distToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(px - ax, py - ay);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - bx, py - by);
  const t = c1 / c2;
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

function generateShieldPng(size) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const shieldPts = [
    [0.5, 0.17],
    [0.77, 0.28],
    [0.77, 0.49],
    [0.69, 0.67],
    [0.5, 0.81],
    [0.31, 0.67],
    [0.23, 0.49],
    [0.23, 0.28]
  ];

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0;
    const v = y / size;

    for (let x = 0; x < size; x++) {
      const u = x / size;
      const off = rowStart + 1 + x * 4;

      let r = 4;
      let g = 7;
      let b = 15;

      const distCenter = Math.hypot(u - 0.5, v - 0.5);
      if (distCenter < 0.44) {
        const glow = (1 - distCenter / 0.44) * 0.22;
        r = Math.round(r + 14 * glow);
        g = Math.round(g + 95 * glow);
        b = Math.round(b + 140 * glow);
      }

      let minShieldDist = 1;
      for (let i = 0; i < shieldPts.length; i++) {
        const a = shieldPts[i];
        const next = shieldPts[(i + 1) % shieldPts.length];
        minShieldDist = Math.min(minShieldDist, distToSegment(u, v, a[0], a[1], next[0], next[1]));
      }

      if (minShieldDist < 0.036) {
        const alpha = Math.min(1, (0.036 - minShieldDist) / 0.012);
        const mixR = Math.round(34 * (1 - u) + 167 * u);
        const mixG = Math.round(211 * (1 - u) + 139 * u);
        const mixB = Math.round(238 * (1 - u) + 250 * u);
        r = Math.round(r * (1 - alpha) + mixR * alpha);
        g = Math.round(g * (1 - alpha) + mixG * alpha);
        b = Math.round(b * (1 - alpha) + mixB * alpha);
      }

      const chkDist = Math.min(
        distToSegment(u, v, 0.37, 0.51, 0.46, 0.6),
        distToSegment(u, v, 0.46, 0.6, 0.64, 0.4)
      );
      if (chkDist < 0.036) {
        const alpha = Math.min(1, (0.036 - chkDist) / 0.012);
        r = Math.round(r * (1 - alpha) + 16 * alpha);
        g = Math.round(g * (1 - alpha) + 232 * alpha);
        b = Math.round(b * (1 - alpha) + 138 * alpha);
      }

      raw[off] = r;
      raw[off + 1] = g;
      raw[off + 2] = b;
      raw[off + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

const SHIELD_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#22d3ee"/>
      <stop offset="55%" stop-color="#3b82f6"/>
      <stop offset="100%" stop-color="#a855f7"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="15" fill="#070b18" stroke="rgba(56,189,248,0.3)" stroke-width="1.5"/>
  <path d="M32 11 L50 18.5 V31.5 C50 43 42.2 50.8 32 54.5 C21.8 50.8 14 43 14 31.5 V18.5 Z" fill="rgba(10,18,38,0.92)" stroke="url(#g)" stroke-width="3.4" stroke-linejoin="round"/>
  <path d="M24.5 32.8 L29.6 37.8 L40.2 26.8" fill="none" stroke="#10e88a" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

function collectFiles(dir, baseDir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, baseDir, out);
    } else {
      const rel = `/${path.relative(baseDir, full).replace(/\\/g, '/')}`;
      out.push(rel);
    }
  }
  return out;
}

function cyberLabPwaOfflinePlugin() {
  const resolveAssetFile = (name) => {
    const rootDir = process.cwd();
    const pubPath = path.join(rootDir, 'public', name);
    if (fs.existsSync(pubPath)) return pubPath;
    const rootPath = path.join(rootDir, name);
    if (fs.existsSync(rootPath)) return rootPath;
    return null;
  };

  return {
    name: 'cyber-lab-pwa-offline',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const reqPath = (req.url || '').split('?')[0];
        if (reqPath === '/icons/icon-192.png') {
          res.setHeader('Content-Type', 'image/png');
          res.end(generateShieldPng(192));
          return;
        }
        if (reqPath === '/icons/icon-512.png') {
          res.setHeader('Content-Type', 'image/png');
          res.end(generateShieldPng(512));
          return;
        }
        if (reqPath === '/icons/icon.svg' || reqPath === '/favicon.svg') {
          res.setHeader('Content-Type', 'image/svg+xml');
          res.end(SHIELD_SVG);
          return;
        }
        if (reqPath === '/manifest.webmanifest') {
          const src = resolveAssetFile('manifest.webmanifest');
          if (src) {
            res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
            res.end(fs.readFileSync(src));
            return;
          }
        }
        if (reqPath === '/sw.js') {
          const src = resolveAssetFile('sw.js');
          if (src) {
            res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
            res.end(fs.readFileSync(src));
            return;
          }
        }
        next();
      });
    },
    closeBundle() {
      const rootDir = process.cwd();
      const distDir = path.resolve(rootDir, 'dist');
      if (!fs.existsSync(distDir)) return;

      for (const name of ['manifest.webmanifest', 'sw.js']) {
        const dst = path.join(distDir, name);
        const src = resolveAssetFile(name);
        if (!fs.existsSync(dst) && src) {
          fs.copyFileSync(src, dst);
        }
      }

      const favDst = path.join(distDir, 'favicon.svg');
      if (!fs.existsSync(favDst)) {
        const favSrc = resolveAssetFile('favicon.svg');
        if (favSrc) fs.copyFileSync(favSrc, favDst);
        else fs.writeFileSync(favDst, SHIELD_SVG, 'utf8');
      }

      const iconsDir = path.join(distDir, 'icons');
      fs.mkdirSync(iconsDir, { recursive: true });
      if (!fs.existsSync(path.join(iconsDir, 'icon.svg'))) {
        fs.writeFileSync(path.join(iconsDir, 'icon.svg'), SHIELD_SVG, 'utf8');
      }
      if (!fs.existsSync(path.join(iconsDir, 'icon-192.png'))) {
        fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), generateShieldPng(192));
      }
      if (!fs.existsSync(path.join(iconsDir, 'icon-512.png'))) {
        fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), generateShieldPng(512));
      }

      const swPath = path.join(distDir, 'sw.js');
      if (fs.existsSync(swPath)) {
        const allFiles = collectFiles(distDir, distDir).filter(
          (f) => f !== '/sw.js' && !f.endsWith('.map')
        );
        const precacheList = Array.from(new Set(['/', '/index.html', ...allFiles]));
        let swCode = fs.readFileSync(swPath, 'utf8');
        swCode = swCode.replace(
          /const CACHE_NAME = ['"][^'"]+['"];/,
          `const CACHE_NAME = 'cyber-lab-shell-${Date.now()}';`
        );
        swCode = swCode.replace(
          /\/\* __PRECACHE_MANIFEST__ \*\/ \[[^\]]*\]/,
          JSON.stringify(precacheList)
        );
        fs.writeFileSync(swPath, swCode, 'utf8');
      }
    }
  };
}

export default defineConfig({
  base: '/',
  plugins: [cyberLabPwaOfflinePlugin()],
  server: {
    port: 5173,
    open: true
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
});