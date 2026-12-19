/* ============================================================================
 * RoadSense V4 — Dynamic Brand Logo Loader (icon/logo1, icon/logo2, icon/logo3)
 *
 * - logo1 is the main logo (larger primary display + PNG card + QR poster)
 * - logo2 & logo3 are secondary sub-logos (smaller display beside logo1 + QR poster)
 * - Gracefully preserves built-in SVG fallback until logo files are placed in icon/
 * - Refreshes cache on page reload so newly uploaded files appear immediately
 * ============================================================================ */

(function (root) {
  'use strict';

  const Config = root.RoadSenseConfig || {};
  const logoCfg = Config.logos || {
    directory: 'icon',
    main: 'logo1',
    sub: ['logo2', 'logo3'],
    extensions: ['png', 'svg', 'webp', 'jpg', 'jpeg']
  };
  const CACHE_KEY = (Config.storageKeys && Config.storageKeys.logoCache) || 'roadsense_v4_logo_cache';

  let resolvePromise = null;
  let resolvedState = null;

  function clearCacheOnReload() {
    try {
      const navEntries = performance && performance.getEntriesByType ? performance.getEntriesByType('navigation') : [];
      if (navEntries && navEntries[0] && navEntries[0].type === 'reload') {
        sessionStorage.removeItem(CACHE_KEY);
      }
    } catch (_) {
      // Ignore performance API restrictions
    }
  }

  function readCache() {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function writeCache(map) {
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(map));
    } catch (_) {
      // Ignore storage quota restrictions
    }
  }

  function probeUrl(url) {
    return new Promise(function (resolve) {
      const img = new Image();
      img.onload = function () {
        resolve({ src: url, img: img });
      };
      img.onerror = function () {
        resolve(null);
      };
      img.src = url;
    });
  }

  async function probeLogoName(baseName) {
    const exts = logoCfg.extensions || ['png', 'svg', 'webp', 'jpg', 'jpeg'];
    const dir = (logoCfg.directory || 'icon').replace(/\/+$/, '');
    for (let i = 0; i < exts.length; i++) {
      const candidate = dir + '/' + baseName + '.' + exts[i];
      const hit = await probeUrl(candidate);
      if (hit) return hit;
    }
    return null;
  }

  async function resolveAll() {
    if (resolvedState) return resolvedState;
    if (resolvePromise) return resolvePromise;

    resolvePromise = (async function () {
      clearCacheOnReload();
      const cached = readCache();
      const names = [logoCfg.main || 'logo1'].concat(logoCfg.sub || ['logo2', 'logo3']);
      const result = {};

      if (cached) {
        const checks = await Promise.all(names.map(async function (name) {
          if (!cached[name]) return [name, null];
          const hit = await probeUrl(cached[name]);
          return [name, hit];
        }));
        let cacheValid = true;
        checks.forEach(function (pair) {
          if (cached[pair[0]] && !pair[1]) cacheValid = false;
          result[pair[0]] = pair[1];
        });
        if (cacheValid) {
          resolvedState = result;
          return result;
        }
      }

      const probes = await Promise.all(names.map(async function (name) {
        const hit = await probeLogoName(name);
        return [name, hit];
      }));

      const toCache = {};
      probes.forEach(function (pair) {
        result[pair[0]] = pair[1];
        toCache[pair[0]] = pair[1] ? pair[1].src : null;
      });
      writeCache(toCache);
      resolvedState = result;
      return result;
    })();

    return resolvePromise;
  }

  function applySlotToDom(resolved) {
    const mainName = logoCfg.main || 'logo1';
    const subNames = logoCfg.sub || ['logo2', 'logo3'];
    const mainLogo = resolved[mainName];
    const subLogos = subNames.map(function (n) { return { name: n, data: resolved[n] }; }).filter(function (x) { return Boolean(x.data); });

    document.querySelectorAll('.brand').forEach(function (brandEl) {
      const markEl = brandEl.querySelector('.brand-mark');
      const mainImgSlot = brandEl.querySelector('[data-logo-slot="main"]');
      if (mainLogo && mainImgSlot) {
        mainImgSlot.src = mainLogo.src;
        mainImgSlot.alt = 'Main Organization Logo';
        mainImgSlot.classList.remove('hidden');
        if (markEl) markEl.classList.add('hidden');
      } else {
        if (mainImgSlot) mainImgSlot.classList.add('hidden');
        if (markEl) markEl.classList.remove('hidden');
      }

      const subWrap = brandEl.querySelector('[data-logo-slot="sub-wrap"]');
      if (subWrap) {
        subWrap.innerHTML = '';
        if (subLogos.length > 0) {
          subLogos.forEach(function (entry, idx) {
            const img = document.createElement('img');
            img.src = entry.data.src;
            img.alt = 'Partner Logo ' + (idx + 2);
            img.className = 'brand-logo-sub';
            subWrap.appendChild(img);
          });
          subWrap.classList.remove('hidden');
        } else {
          subWrap.classList.add('hidden');
        }
      }
    });

    document.querySelectorAll('[data-footer-logo]').forEach(function (el) {
      if (mainLogo) {
        el.innerHTML = '<img src="' + mainLogo.src + '" alt="Logo" class="footer-logo-img" />';
      }
    });
  }

  function hydrate() {
    resolveAll().then(applySlotToDom).catch(function () {});
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', hydrate);
    } else {
      hydrate();
    }
  }

  root.RoadSenseLogos = {
    resolveAll: resolveAll,
    getResolvedLogos: function () { return resolvedState; },
    getMainLogoImage: function () {
      const mainName = logoCfg.main || 'logo1';
      return resolvedState && resolvedState[mainName] ? resolvedState[mainName].img : null;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
