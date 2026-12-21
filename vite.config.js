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