'use strict';

(() => {
  const tg = window.Telegram?.WebApp;
  const body = document.body;
  const particleLayer = document.getElementById('particles');
  const DEFAULT_SETTINGS = { volume: 70, graphics: 'high', vibration: true };

  function createParticles() {
    if (!particleLayer || body.dataset.graphics === 'low') return;
    const count = Math.min(24, Math.max(12, Math.floor(window.innerWidth / 18)));
    for (let index = 0; index < count; index += 1) {
      const particle = document.createElement('span');
      particle.className = 'particle';
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${48 + Math.random() * 48}%`;
      particle.style.setProperty('--duration', `${6 + Math.random() * 8}s`);
      particle.style.setProperty('--delay', `${-Math.random() * 12}s`);
      particleLayer.appendChild(particle);
    }
  }

  function applySettings(settings) {
    const safeSettings = { ...DEFAULT_SETTINGS, ...(settings || {}) };
    body.dataset.graphics = safeSettings.graphics === 'low' ? 'low' : 'high';
    if (body.dataset.graphics === 'low' && particleLayer) particleLayer.replaceChildren();
    if (body.dataset.graphics === 'high' && particleLayer && particleLayer.childElementCount === 0) createParticles();
    return safeSettings;
  }

  async function loadSettings() {
    if (!tg) return applySettings(DEFAULT_SETTINGS);
    try {
      const response = await fetch('/api/settings', {
        method: 'GET',
        headers: { 'x-telegram-init-data': tg.initData || '' },
        cache: 'no-store',
      });
      if (!response.ok) return applySettings(DEFAULT_SETTINGS);
      const payload = await response.json();
      return applySettings(payload.settings);
    } catch (error) {
      console.warn('Could not load player settings:', error);
      return applySettings(DEFAULT_SETTINGS);
    }
  }

  async function boot() {
    if (tg) {
      tg.ready();
      tg.expand();
      try {
        tg.setHeaderColor('#100706');
        tg.setBackgroundColor('#080706');
      } catch (_) {
        // Older Telegram clients may not support these appearance methods.
      }
    }

    const settings = await loadSettings();
    if (tg && settings.vibration && tg.HapticFeedback) {
      try {
        tg.HapticFeedback.impactOccurred('medium');
      } catch (_) {
        // Haptic feedback is unavailable on some devices or client versions.
      }
    }
    createParticles();
  }

  boot();
})();
