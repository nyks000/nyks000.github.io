/* ==========================================================================
   HELİN'E · 2027'YE GİRERKEN SANA SÖZÜM
   Ferhat Göçer - Ayrılsak Ölürüz Biz
   Kış Gecesi Kar + Sıcak Kıvılcım Canvas, Akıllı Çift Modlu Sayaç,
   2026'da Bıraktıklarımız, 4 Mühürlü Söz & Şefkatli Davet Kapısı
   (Cihazdaki mevcut tarayıcı depolama verilerine kesinlikle dokunmaz)
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. KIŞ GECESİ KAR TANELERİ + SICAK ALTIN KIVILCIM CANVAS
     ------------------------------------------------------------------------ */
  const winterCanvas = document.getElementById('winter-canvas');
  const ctx = winterCanvas ? winterCanvas.getContext('2d') : null;

  const snowflakes = [];
  const embers = [];
  const bursts = [];
  let vpW = window.innerWidth;
  let vpH = window.innerHeight;

  function resizeCanvas() {
    if (!winterCanvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    vpW = window.innerWidth;
    vpH = window.innerHeight;
    winterCanvas.width = Math.floor(vpW * dpr);
    winterCanvas.height = Math.floor(vpH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initParticles() {
    snowflakes.length = 0;
    embers.length = 0;

    const snowCount = vpW >= 768 ? 52 : 34;
    const emberCount = vpW >= 768 ? 28 : 18;

    for (let i = 0; i < snowCount; i += 1) {
      snowflakes.push({
        x: Math.random() * vpW,
        y: Math.random() * vpH,
        r: Math.random() * 1.9 + 0.7,
        vy: Math.random() * 0.45 + 0.18,
        vx: (Math.random() - 0.5) * 0.25,
        alpha: Math.random() * 0.42 + 0.12,
        phase: Math.random() * Math.PI * 2
      });
    }

    for (let i = 0; i < emberCount; i += 1) {
      embers.push({
        x: Math.random() * vpW,
        y: Math.random() * vpH,
        r: Math.random() * 1.8 + 0.65,
        vy: -(Math.random() * 0.28 + 0.08),
        vx: (Math.random() - 0.5) * 0.16,
        alpha: Math.random() * 0.34 + 0.12,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function burstWarmLights(count = 56, originX = vpW * 0.5, originY = vpH * 0.48) {
    if (!ctx) return;
    const palette = ['#f8dba8', '#e8b876', '#e8f1fc', '#ffd9b0', '#c2dcf7'];

    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4.2 + 1.1;
      bursts.push({
        x: originX + (Math.random() - 0.5) * 48,
        y: originY + (Math.random() - 0.5) * 28,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.35,
        r: Math.random() * 2.6 + 1.1,
        color: palette[i % palette.length],
        alpha: 1,
        decay: Math.random() * 0.015 + 0.009
      });
    }
  }

  function renderFrame() {
    if (ctx && !document.hidden) {
      ctx.clearRect(0, 0, vpW, vpH);

      // Yukarıdan süzülen zarif kar taneleri
      for (let i = 0; i < snowflakes.length; i += 1) {
        const s = snowflakes[i];
        s.phase += 0.012;
        s.y += s.vy;
        s.x += s.vx + Math.sin(s.phase) * 0.22;

        if (s.y > vpH + 10) {
          s.y = -10;
          s.x = Math.random() * vpW;
        }
        if (s.x > vpW + 10) s.x = -10;
        if (s.x < -10) s.x = vpW + 10;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232, 241, 252, ${s.alpha})`;
        ctx.fill();
      }

      // Aşağıdan yükselen sıcak altın ışıklar
      for (let i = 0; i < embers.length; i += 1) {
        const e = embers[i];
        e.phase += 0.016;
        e.y += e.vy;
        e.x += e.vx + Math.cos(e.phase) * 0.16;

        if (e.y < -12) {
          e.y = vpH + 12;
          e.x = Math.random() * vpW;
        }
        if (e.x > vpW + 10) e.x = -10;
        if (e.x < -10) e.x = vpW + 10;

        const glow = e.alpha * (0.72 + 0.28 * Math.sin(e.phase * 1.5));
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 219, 168, ${glow})`;
        ctx.fill();
      }

      // Etkileşim kıvılcımları
      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.042;
        b.vx *= 0.985;
        b.alpha -= b.decay;

        if (b.alpha <= 0) {
          bursts.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, b.alpha);
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.restore();
      }
    }
    requestAnimationFrame(renderFrame);
  }

  resizeCanvas();
  initParticles();
  requestAnimationFrame(renderFrame);
  window.addEventListener('resize', () => {
    resizeCanvas();
    initParticles();
  });

  /* ------------------------------------------------------------------------
     2. ARKA PLAN MÜZİĞİ (FERHAT GÖÇER - AYRILSAK ÖLÜRÜZ BİZ) & GİRİŞ PERDESİ
     ------------------------------------------------------------------------ */
  const bgMusic = document.getElementById('bg-music');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicToggleLabel = document.getElementById('music-toggle-label');
  const curtainOverlay = document.getElementById('curtain-overlay');
  const openCurtainBtn = document.getElementById('open-curtain-btn');

  const TARGET_VOL = 0.65;
  let manuallyPaused = false;
  let unlockedAudible = false;
  let fadeTimer = null;

  function isMusicAudible() {
    return Boolean(bgMusic && !bgMusic.paused && !bgMusic.muted && bgMusic.volume > 0);
  }

  function syncMusicPill() {
    if (!bgMusic || !musicToggleBtn || !musicToggleLabel) return;
    const playing = isMusicAudible();
    const compact = window.innerWidth <= 520;
    musicToggleBtn.classList.toggle('is-paused', !playing);
    musicToggleBtn.setAttribute('aria-pressed', String(playing));
    if (compact) {
      musicToggleLabel.textContent = playing ? 'Ayrılsak Ölürüz Biz' : 'Müziği Çal';
    } else {
      musicToggleLabel.textContent = playing
        ? 'Ferhat Göçer · Ayrılsak Ölürüz Biz'
        : 'Ayrılsak Ölürüz Biz’i Çal';
    }
  }

  function fadeVolumeTo(target = TARGET_VOL) {
    if (!bgMusic) return;
    if (fadeTimer) clearInterval(fadeTimer);
    let vol = Math.min(Math.max(bgMusic.volume || 0.22, 0.22), target);
    bgMusic.volume = vol;
    fadeTimer = setInterval(() => {
      if (bgMusic.paused || bgMusic.muted) {
        clearInterval(fadeTimer);
        return;
      }
      vol = Math.min(target, vol + 0.05);
      bgMusic.volume = vol;
      if (vol >= target) {
        clearInterval(fadeTimer);
      }
    }, 80);
  }

  function startMusicNow(fullImmediate = false) {
    if (!bgMusic || manuallyPaused) return;
    bgMusic.muted = false;
    if (fullImmediate) {
      bgMusic.volume = TARGET_VOL;
    } else if (!isMusicAudible()) {
      bgMusic.volume = 0.22;
    }

    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          unlockedAudible = true;
          if (!fullImmediate) fadeVolumeTo(TARGET_VOL);
          syncMusicPill();
        })
        .catch(() => {
          syncMusicPill();
        });
    }
  }

  if (bgMusic) {
    bgMusic.addEventListener('play', syncMusicPill);
    bgMusic.addEventListener('pause', syncMusicPill);
    bgMusic.addEventListener('volumechange', syncMusicPill);
    window.addEventListener('resize', syncMusicPill);
    syncMusicPill();

    startMusicNow(false);
    bgMusic.addEventListener(
      'canplay',
      () => {
        if (!unlockedAudible && !manuallyPaused) startMusicNow(false);
      },
      { once: true }
    );
  }

  function openStageCurtain() {
    if (!isMusicAudible() && !manuallyPaused) {
      startMusicNow(true);
    }

    if (curtainOverlay && !curtainOverlay.hidden) {
      curtainOverlay.classList.add('is-parting');
      document.body.classList.remove('curtain-locked');
      burstWarmLights(80);
      setTimeout(() => {
        curtainOverlay.hidden = true;
      }, 650);
    }
  }

  if (openCurtainBtn) {
    openCurtainBtn.addEventListener('click', openStageCurtain);
  }

  if (musicToggleBtn && bgMusic) {
    musicToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!isMusicAudible()) {
        manuallyPaused = false;
        startMusicNow(true);
      } else {
        manuallyPaused = true;
        if (fadeTimer) clearInterval(fadeTimer);
        bgMusic.pause();
        syncMusicPill();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. AKILLI ÇİFT MODLU 00:00 SAYACI & 12 EKİM 2026 16:58 GEÇEN SÜRE
     ------------------------------------------------------------------------ */
  const NEW_YEAR_2027_MS = new Date('2027-01-01T00:00:00+03:00').getTime();
  const FIRST_MATCH_MS = new Date('2026-10-12T16:58:00+03:00').getTime();

  const nyCountdownMode = document.getElementById('ny-countdown-mode');
  const nyWelcomeMode = document.getElementById('ny-welcome-mode');
  const nyDaysUnit = document.getElementById('ny-days-unit');
  const nyDaysSep = document.getElementById('ny-days-sep');
  const nyDays = document.getElementById('ny-days');
  const nyHours = document.getElementById('ny-hours');
  const nyMins = document.getElementById('ny-mins');
  const nySecs = document.getElementById('ny-secs');
  const nySinceElapsed = document.getElementById('ny-since-elapsed');
  const stageSinceElapsed = document.getElementById('stage-since-elapsed');

  function pad2(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function formatSince(nowMs) {
    const diffSec = Math.max(0, Math.floor((nowMs - FIRST_MATCH_MS) / 1000));
    const days = Math.floor(diffSec / 86400);
    const hours = Math.floor((diffSec % 86400) / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    return `${days} gün · ${hours} saat · ${mins} dakika`;
  }

  function updateClocks() {
    const nowMs = Date.now();
    const sinceText = formatSince(nowMs);
    if (nySinceElapsed) nySinceElapsed.textContent = sinceText;
    if (stageSinceElapsed) stageSinceElapsed.textContent = sinceText;

    const remMs = NEW_YEAR_2027_MS - nowMs;
    if (remMs > 0) {
      if (nyCountdownMode) nyCountdownMode.hidden = false;
      if (nyWelcomeMode) nyWelcomeMode.hidden = true;

      const remSec = Math.floor(remMs / 1000);
      const days = Math.floor(remSec / 86400);
      const hours = Math.floor((remSec % 86400) / 3600);
      const mins = Math.floor((remSec % 3600) / 60);
      const secs = remSec % 60;

      const showDays = days > 0;
      if (nyDaysUnit) nyDaysUnit.hidden = !showDays;
      if (nyDaysSep) nyDaysSep.hidden = !showDays;
      if (nyDays) nyDays.textContent = pad2(days);
      if (nyHours) nyHours.textContent = pad2(hours);
      if (nyMins) nyMins.textContent = pad2(mins);
      if (nySecs) nySecs.textContent = pad2(secs);
    } else {
      if (nyCountdownMode) nyCountdownMode.hidden = true;
      if (nyWelcomeMode) nyWelcomeMode.hidden = false;
    }
  }

  updateClocks();
  setInterval(updateClocks, 1000);

  /* ------------------------------------------------------------------------
     4. "2026'DA BIRAKTIKLARIMIZ" ETKİLEŞİMLİ KARTLAR (SADECE BELLEKTE)
     ------------------------------------------------------------------------ */
  const burdenCards = Array.from(document.querySelectorAll('.burden-card'));
  const releaseProgress = document.getElementById('release-progress');
  const releaseAllBtn = document.getElementById('release-all-btn');
  const releaseCompleteNote = document.getElementById('release-complete-note');

  function syncReleaseState() {
    const releasedCount = burdenCards.filter((c) => c.classList.contains('is-released')).length;
    const total = burdenCards.length;

    if (releaseProgress) {
      releaseProgress.textContent = `${releasedCount} / ${total} bırakıldı`;
    }

    const allDone = releasedCount === total && total > 0;
    if (releaseCompleteNote) {
      releaseCompleteNote.hidden = !allDone;
    }
    if (releaseAllBtn) {
      releaseAllBtn.disabled = allDone;
      releaseAllBtn.textContent = allDone ? 'Hepsi 2026’da Bırakıldı ✓' : 'Hepsini 2026’da Bırak ✦';
    }
  }

  function releaseCard(card, triggerBurst = true) {
    if (card.classList.contains('is-released')) return;
    card.classList.add('is-released');
    card.setAttribute('aria-pressed', 'true');

    if (triggerBurst) {
      const rect = card.getBoundingClientRect();
      burstWarmLights(36, rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
    }
    syncReleaseState();
  }

  burdenCards.forEach((card) => {
    card.addEventListener('click', () => {
      const isReleased = card.classList.contains('is-released');
      if (!isReleased) {
        releaseCard(card, true);
      } else {
        card.classList.remove('is-released');
        card.setAttribute('aria-pressed', 'false');
        syncReleaseState();
      }
    });
  });

  if (releaseAllBtn) {
    releaseAllBtn.addEventListener('click', () => {
      burdenCards.forEach((card, idx) => {
        setTimeout(() => {
          releaseCard(card, idx === burdenCards.length - 1);
        }, idx * 140);
      });
      burstWarmLights(68, vpW * 0.5, vpH * 0.5);
    });
  }

  syncReleaseState();

  /* ------------------------------------------------------------------------
     5. "DAĞ GİBİ ARKANDAYIM" 4 MÜHÜRLÜ SÖZ KARTI
     ------------------------------------------------------------------------ */
  const vowCards = Array.from(document.querySelectorAll('.vow-card'));

  vowCards.forEach((card) => {
    const btn = card.querySelector('.vow-seal-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const sealed = card.classList.toggle('is-sealed');
      btn.setAttribute('aria-pressed', String(sealed));
      btn.textContent = sealed ? 'Bu Söz Mühürlendi ✦' : 'Sözü Kalbime Al';

      if (sealed) {
        const rect = card.getBoundingClientRect();
        burstWarmLights(32, rect.left + rect.width * 0.5, rect.top + rect.height * 0.45);
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. ŞEFKATLİ DAVET KAPISI ("BERABER GİRELİM" vs "BİRAZ KORKUYORUM")
     ------------------------------------------------------------------------ */
  const btnTogether = document.getElementById('btn-together');
  const btnHesitant = document.getElementById('btn-hesitant');
  const comfortNoteBox = document.getElementById('comfort-note-box');
  const togetherReveal = document.getElementById('together-reveal');

  const COMFORT_MESSAGES = [
    'Korkman çok doğal Helin… Kalbi temiz olan insan incinmekten korkar. Acelemiz hiç yok; ben senden bir gecede bütün korkularını unutmanı değil, sadece yalnız olmadığını bilmeni istiyorum.',
    'Kendine de hayata da hemen bu gece tam anlamıyla güvenmek zorunda değilsin. Sen yorulduğunda dinlen; arkana her baktığında ben yine aynı yerde, dağ gibi duruyor olacağım.',
    'Büyük sözlere hiç gerek yok; yeni yıla sadece birbirimizin sesini ve desteğini bilerek, sakin ve güvende girelim. Hazır olduğun her an elim burada seni bekliyor.'
  ];

  let comfortIdx = 0;

  if (btnHesitant && comfortNoteBox) {
    btnHesitant.addEventListener('click', () => {
      const msg = COMFORT_MESSAGES[Math.min(comfortIdx, COMFORT_MESSAGES.length - 1)];
      comfortNoteBox.hidden = false;
      comfortNoteBox.textContent = msg;
      comfortIdx += 1;

      if (comfortIdx >= COMFORT_MESSAGES.length && btnTogether) {
        btnTogether.classList.add('is-highlighted');
      }

      const rect = btnHesitant.getBoundingClientRect();
      burstWarmLights(22, rect.left + rect.width * 0.5, rect.top);
    });
  }

  if (btnTogether && togetherReveal) {
    btnTogether.addEventListener('click', () => {
      togetherReveal.hidden = false;
      btnTogether.classList.remove('is-highlighted');
      btnTogether.textContent = '2027 Bizim Yılımız Olsun ✦';
      burstWarmLights(95);
      setTimeout(() => {
        togetherReveal.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    });
  }
})();
