/**
 * Ub | Minimal Progressive Enhancement
 *   Keeps dynamic viewport height synced so mobile stays strictly no scroll
 *   Guards the portrait fallback if assets/ub.jpg is missing or fails to load
 */

(() => {
  'use strict';

  const root = document.documentElement;
  const portraitFrame = document.getElementById('portraitFrame');
  const portraitImg = document.getElementById('portraitImg');

  let rafId = null;

  /**
   * Sync container height with the visible viewport while ignoring pinch zoom.
   */
  const syncViewportHeight = () => {
    const vv = window.visualViewport;
    const isUnzoomed = vv && Math.abs((vv.scale || 1) - 1) < 0.01;
    const height = Math.round(isUnzoomed ? vv.height : window.innerHeight);

    if (height > 0) {
      root.style.setProperty('--app-height', `${height}px`);
    }
  };

  const scheduleViewportSync = () => {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      syncViewportHeight();
    });
  };

  /**
   * Display the assets/ub.jpg fallback label when the image cannot load.
   */
  const initPortraitGuard = () => {
    if (!portraitFrame || !portraitImg) return;

    const showFallback = () => {
      portraitFrame.classList.add('is-missing');
    };

    const hideFallback = () => {
      if (portraitImg.naturalWidth > 0) {
        portraitFrame.classList.remove('is-missing');
      } else {
        showFallback();
      }
    };

    portraitImg.addEventListener('error', showFallback);
    portraitImg.addEventListener('load', hideFallback);

    /* Handle images that already settled or hit cache before listeners attach */
    if (portraitImg.complete) {
      hideFallback();
    }
  };

  /* Initialize */
  syncViewportHeight();
  initPortraitGuard();

  /* Lightweight passive listeners keep system gestures responsive */
  window.addEventListener('resize', scheduleViewportSync, { passive: true });
  window.addEventListener('pageshow', scheduleViewportSync, { passive: true });
  window.addEventListener('orientationchange', () => {
    window.setTimeout(scheduleViewportSync, 140);
  }, { passive: true });

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', scheduleViewportSync, { passive: true });
  }
})();
