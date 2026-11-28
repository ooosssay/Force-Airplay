// ==UserScript==
// @name         Force AirPlay (iOS safe)
// @description  Re-enables AirPlay on videos with a direct file/HLS source. Skips MSE/blob players so it does not conflict with Player Cleaner.
// @match        *://*/*
// @run-at       document-idle
// ==/UserScript==
(() => {
  const MAX_FIXES = 3; // per video, so we never fight another script in a loop

  const isOpaque = v => {
    if (v.srcObject) return true;
    const s = v.currentSrc || v.src || '';
    return s.startsWith('blob:') || s.startsWith('data:');
  };

  const hasDirectSrc = v => /^https?:/i.test(v.currentSrc || v.src || '');

  const fix = v => {
    if (isOpaque(v) || !hasDirectSrc(v)) return;
    const blocked = v.hasAttribute('disableremoteplayback') ||
                    v.disableRemotePlayback ||
                    v.getAttribute('x-webkit-airplay') !== 'allow';
    if (!blocked) return;
    v._apFixes = (v._apFixes || 0) + 1;
    if (v._apFixes > MAX_FIXES) return;
    v.removeAttribute('disableRemotePlayback');
    v.disableRemotePlayback = false;
    v.setAttribute('x-webkit-airplay', 'allow');
  };

  const hook = v => {
    if (v._apHooked) return;
    v._apHooked = true;
    ['loadedmetadata', 'playing'].forEach(e => v.addEventListener(e, () => fix(v)));
    fix(v);
  };

  const scan = () => document.querySelectorAll('video').forEach(hook);
  scan();
  new MutationObserver(scan).observe(document.documentElement, {
    childList: true,
    subtree: true
  });
})();
