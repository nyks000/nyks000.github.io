/* ==========================================================================
   HELİN'E · 2027 ÖNCESİ SON ÇAĞRI (AHMET KAYA - KUM GİBİ)
   Giriş Perdesi, Tam Sesli Müzik, Sıcak-Soğuk Karar Kapısı & Vektörel Vesikalık
   (Mevcut cihaz localStorage verilerine kesinlikle dokunmaz)
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. ALTIN KOR & KIVILCIM CANVAS
     ------------------------------------------------------------------------ */
  const sparkCanvas = document.getElementById('spark-canvas');
  const sparkCtx = sparkCanvas ? sparkCanvas.getContext('2d') : null;

  const embers = [];
  const bursts = [];
  let vpW = window.innerWidth;
  let vpH = window.innerHeight;

  function resizeCanvas() {
    if (!sparkCanvas || !sparkCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    vpW = window.innerWidth;
    vpH = window.innerHeight;
    sparkCanvas.width = Math.floor(vpW * dpr);
    sparkCanvas.height = Math.floor(vpH * dpr);
    sparkCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initEmbers() {
    embers.length = 0;
    const count = vpW >= 768 ? 40 : 26;
    for (let i = 0; i < count; i += 1) {
      embers.push({
        x: Math.random() * vpW,
        y: Math.random() * vpH,
        r: Math.random() * 1.7 + 0.6,
        vy: -(Math.random() * 0.32 + 0.1),
        vx: (Math.random() - 0.5) * 0.2,
        alpha: Math.random() * 0.34 + 0.1,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function burstGoldSparks(count = 60) {
    if (!sparkCtx) return;
    const colors = ['#f7d6a0', '#e5b576', '#f0a690', '#fff6e4'];
    const cx = vpW * 0.5;
    const cy = vpH * 0.48;

    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4.2 + 1.3;
      bursts.push({
        x: cx + (Math.random() - 0.5) * 100,
        y: cy + (Math.random() - 0.5) * 44,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.6,
        r: Math.random() * 2.7 + 1.2,
        color: colors[i % colors.length],
        alpha: 1,
        decay: Math.random() * 0.014 + 0.009
      });
    }
  }

  function renderFrame() {
    if (sparkCtx && !document.hidden) {
      sparkCtx.clearRect(0, 0, vpW, vpH);

      for (let i = 0; i < embers.length; i += 1) {
        const e = embers[i];
        e.phase += 0.014;
        e.y += e.vy;
        e.x += e.vx + Math.sin(e.phase) * 0.18;

        if (e.y < -10) {
          e.y = vpH + 10;
          e.x = Math.random() * vpW;
        }
        if (e.x > vpW + 10) e.x = -10;
        if (e.x < -10) e.x = vpW + 10;

        const glow = e.alpha * (0.72 + 0.28 * Math.sin(e.phase * 1.6));
        sparkCtx.beginPath();
        sparkCtx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        sparkCtx.fillStyle = `rgba(247, 214, 160, ${glow})`;
        sparkCtx.fill();
      }

      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.045;
        b.vx *= 0.985;
        b.alpha -= b.decay;

        if (b.alpha <= 0) {
          bursts.splice(i, 1);
          continue;
        }

        sparkCtx.save();
        sparkCtx.globalAlpha = Math.max(0, b.alpha);
        sparkCtx.beginPath();
        sparkCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        sparkCtx.fillStyle = b.color;
        sparkCtx.fill();
        sparkCtx.restore();
      }
    }
    requestAnimationFrame(renderFrame);
  }

  resizeCanvas();
  initEmbers();
  requestAnimationFrame(renderFrame);
  window.addEventListener('resize', () => {
    resizeCanvas();
    initEmbers();
  });

  /* ------------------------------------------------------------------------
     2. ARKA PLAN MÜZİĞİ (AHMET KAYA - KUM GİBİ) & GİRİŞ PERDESİ
     ------------------------------------------------------------------------ */
  const bgMusic = document.getElementById('bg-music');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicToggleLabel = document.getElementById('music-toggle-label');
  const curtainOverlay = document.getElementById('curtain-overlay');
  const openCurtainBtn = document.getElementById('open-curtain-btn');

  const TARGET_VOL = 0.62;
  let manuallyPaused = false;
  let unlockedAudible = false;
  let fadeTimer = null;

  function isMusicAudible() {
    return Boolean(bgMusic && !bgMusic.paused && !bgMusic.muted && bgMusic.volume > 0);
  }

  function syncMusicPill() {
    if (!bgMusic || !musicToggleBtn || !musicToggleLabel) return;
    const playing = isMusicAudible();
    musicToggleBtn.classList.toggle('is-paused', !playing);
    musicToggleBtn.setAttribute('aria-pressed', String(playing));
    musicToggleLabel.textContent = playing ? 'Ahmet Kaya · Kum Gibi' : 'Kum Gibi’yi Çal';
  }

  function fadeVolumeTo(target = TARGET_VOL) {
    if (!bgMusic) return;
    if (fadeTimer) clearInterval(fadeTimer);
    let vol = Math.min(Math.max(bgMusic.volume || 0.2, 0.2), target);
    bgMusic.volume = vol;
    fadeTimer = setInterval(() => {
      if (bgMusic.paused || bgMusic.muted) {
        clearInterval(fadeTimer);
        return;
      }
      vol = Math.min(target, vol + 0.055);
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

    const p = bgMusic.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        unlockedAudible = true;
        if (!fullImmediate) fadeVolumeTo(TARGET_VOL);
        syncMusicPill();
      }).catch(() => {
        syncMusicPill();
      });
    }
  }

  if (bgMusic) {
    bgMusic.addEventListener('play', syncMusicPill);
    bgMusic.addEventListener('pause', syncMusicPill);
    bgMusic.addEventListener('volumechange', syncMusicPill);

    // İzin veren tarayıcılarda perde ekranındayken bile doğrudan başlasın
    startMusicNow(false);
    bgMusic.addEventListener('canplay', () => {
      if (!unlockedAudible && !manuallyPaused) startMusicNow(false);
    }, { once: true });
  }

  function openStageCurtain() {
    // Perde butonuna dokunulduğu an kullanıcı etkileşimi %100 garantidir -> şarkı anında sesli çalar
    if (!isMusicAudible() && !manuallyPaused) {
      startMusicNow(true);
    }

    if (curtainOverlay && !curtainOverlay.hidden) {
      curtainOverlay.classList.add('is-parting');
      document.body.classList.remove('curtain-locked');
      burstGoldSparks(75);
      setTimeout(() => {
        curtainOverlay.hidden = true;
      }, 620);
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
     3. 2027 EŞİĞİ GERİ SAYIMI (YABANCI GİBİ GİRMEMİZE KALAN SÜRE)
     ------------------------------------------------------------------------ */
  const NEW_YEAR_2027 = new Date('2027-01-01T00:00:00+03:00').getTime();
  const nyEls = {
    d: document.getElementById('ny-days'),
    h: document.getElementById('ny-hours'),
    m: document.getElementById('ny-mins'),
    s: document.getElementById('ny-secs')
  };

  function pad2(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function tickNewYearThreshold() {
    const remSec = Math.max(0, Math.floor((NEW_YEAR_2027 - Date.now()) / 1000));
    const days = Math.floor(remSec / 86400);
    const hours = Math.floor((remSec % 86400) / 3600);
    const mins = Math.floor((remSec % 3600) / 60);
    const secs = remSec % 60;

    if (nyEls.d) nyEls.d.textContent = pad2(days);
    if (nyEls.h) nyEls.h.textContent = pad2(hours);
    if (nyEls.m) nyEls.m.textContent = pad2(mins);
    if (nyEls.s) nyEls.s.textContent = pad2(secs);
  }

  tickNewYearThreshold();
  setInterval(tickNewYearThreshold, 1000);

  /* ------------------------------------------------------------------------
     4. VESİKALIK KART ARKASI ÇEVİRME (%100 DÜZ VEKTÖREL NETLİK)
     ------------------------------------------------------------------------ */
  const vesikalikCard = document.getElementById('vesikalik-card');
  const vesikalikFront = document.getElementById('vesikalik-front');
  const vesikalikBack = document.getElementById('vesikalik-back');
  const flipVesikalikBtn = document.getElementById('flip-vesikalik-btn');

  let isFlipped = false;
  let isAnimatingFlip = false;

  function toggleVesikalik() {
    if (!vesikalikCard || !vesikalikFront || !vesikalikBack || isAnimatingFlip) return;
    isAnimatingFlip = true;
    isFlipped = !isFlipped;

    vesikalikCard.setAttribute('aria-pressed', String(isFlipped));
    if (flipVesikalikBtn) {
      flipVesikalikBtn.textContent = isFlipped
        ? 'Fotoğrafın Ön Yüzüne Dön'
        : 'Fotoğrafın Arkasını Çevir';
    }

    vesikalikCard.classList.add('is-turning-out');

    setTimeout(() => {
      vesikalikFront.hidden = isFlipped;
      vesikalikBack.hidden = !isFlipped;

      vesikalikCard.classList.remove('is-turning-out');
      vesikalikCard.classList.add('is-turning-in-start');
      void vesikalikCard.offsetWidth;

      vesikalikCard.classList.remove('is-turning-in-start');
      vesikalikCard.classList.add('is-turning-in-end');

      if (isFlipped) burstGoldSparks(28);

      setTimeout(() => {
        vesikalikCard.classList.remove('is-turning-in-end');
        isAnimatingFlip = false;
      }, 250);
    }, 190);
  }

  if (vesikalikCard) {
    vesikalikCard.addEventListener('click', toggleVesikalik);
    vesikalikCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleVesikalik();
      }
    });
  }

  if (flipVesikalikBtn) {
    flipVesikalikBtn.addEventListener('click', toggleVesikalik);
  }

  /* ------------------------------------------------------------------------
     5. 4 MANİDAR ŞİİR SEÇKİSİ (SEKME + OKLAR + DOKUNMATİK KAYDIRMA)
     ------------------------------------------------------------------------ */
  const POEMS = [
    {
      author: 'Nazım Hikmet · Tahir ile Zühre Meselesi',
      work: '“Bütün İş Tahir’le Zühre Olabilmekte, Yani Yürekte”',
      lines:
        'Tahiri olmak da ayıp değil Zühre olmak da<br />' +
        'hatta sevda yüzünden ölmek de ayıp değil,<br />' +
        'bütün iş Tahir’le Zühre olabilmekte<br />' +
        'yani yürekte…<br /><br />' +
        'Seversin dünyayı doludizgin<br />' +
        'ama o bunun farkında değildir<br />' +
        'ayrılmak istemezsin dünyadan<br />' +
        'ama o senden ayrılacak…<br />' +
        'Yani sen elmayı seviyorsun diye<br />' +
        'elmanın da seni sevmesi şart mı?',
      note:
        'Mesafe, sınav senesi ya da eski kırgınlıklar bahane Helin; bütün iş korkuya yenilmeyen o yürekte.'
    },
    {
      author: 'Attilâ İlhan · Ben Sana Mecburum',
      work: '“Adını Mıh Gibi Aklımda Tutuyorum”',
      lines:
        'Ben sana mecburum bilemezsin<br />' +
        'Adını mıh gibi aklımda tutuyorum<br />' +
        'Büyüdükçe büyüyor gözlerin<br />' +
        'Ben sana mecburum bilemezsin<br />' +
        'İçimi seninle ısıtıyorum.',
      note:
        'Sen bir haftadır soğuk dursan da içimi ısıtan tek gerçek yine senin adın.'
    },
    {
      author: 'Özdemir Asaf · Yanımda Kal',
      work: '“Sana Gitme Demeyeceğim, Ama Gitme”',
      lines:
        'Sana gitme demeyeceğim.<br />' +
        'Üşüyorsun ceketimi al.<br />' +
        'Günün en güzel saatleri bunlar.<br />' +
        'Yanımda kal.<br /><br />' +
        'Sana gitme demeyeceğim.<br />' +
        'Yalanlar istiyorsan yalanlar söyleyeyim,<br />' +
        'İncinirsin.<br />' +
        'Sana gitme demeyeceğim,<br />' +
        'Ama gitme, Lavinia.',
      note:
        'Zorla tutmak için değil; üşüdüğün o duvarın arkasından çıkıp yanımda kalman ikimize de en iyi gelecek şey olduğu için.'
    },
    {
      author: 'Cemal Süreya · Üvercinka & İki Kalp',
      work: '“Onunla Daha Bir Değere Biniyor Soluk Almak”',
      lines:
        'Senin bir havan var beni asıl saran o<br />' +
        'Onunla daha bir değere biniyor soluk almak<br />' +
        'Sabahları acıktığı için haklı<br />' +
        'Gününü kazanıp kurtardığı için.<br /><br />' +
        'İki kalp arasında en kısa yol:<br />' +
        'Birbirine uzanmış ve zaman zaman<br />' +
        'Ancak parmak uçlarıyla değebilen<br />' +
        'İki kol.',
      note:
        'Aradaki kilometreler ne olursa olsun, iki kalp arasındaki en kısa yol korkmadan uzattığın o el.'
    }
  ];

  const poemStage = document.getElementById('poem-stage');
  const poemAuthor = document.getElementById('poem-author');
  const poemHeading = document.getElementById('poem-heading');
  const poemLines = document.getElementById('poem-lines');
  const poemMarginNote = document.getElementById('poem-margin-note');
  const poemCounter = document.getElementById('poem-counter');
  const poemPrevBtn = document.getElementById('poem-prev-btn');
  const poemNextBtn = document.getElementById('poem-next-btn');
  const poemChips = Array.from(document.querySelectorAll('.poem-chip'));

  let activePoem = 0;
  let poemTimer = null;

  function renderPoem(idx) {
    const target = (idx + POEMS.length) % POEMS.length;
    if (target === activePoem && poemAuthor && poemAuthor.textContent === POEMS[target].author) {
      return;
    }
    activePoem = target;
    const data = POEMS[activePoem];

    poemChips.forEach((chip, i) => {
      const active = i === activePoem;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-selected', String(active));
    });

    if (poemCounter) poemCounter.textContent = `${activePoem + 1} / ${POEMS.length}`;
    if (!poemStage) return;

    poemStage.classList.add('is-fading');
    if (poemTimer) clearTimeout(poemTimer);

    poemTimer = setTimeout(() => {
      if (poemAuthor) poemAuthor.textContent = data.author;
      if (poemHeading) poemHeading.textContent = data.work;
      if (poemLines) poemLines.innerHTML = data.lines;
      if (poemMarginNote) poemMarginNote.textContent = data.note;
      poemStage.classList.remove('is-fading');
    }, 170);
  }

  poemChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      renderPoem(Number(chip.getAttribute('data-poem') || '0'));
    });
  });

  if (poemPrevBtn) poemPrevBtn.addEventListener('click', () => renderPoem(activePoem - 1));
  if (poemNextBtn) poemNextBtn.addEventListener('click', () => renderPoem(activePoem + 1));

  if (poemStage) {
    let sx = 0;
    let sy = 0;
    poemStage.addEventListener('touchstart', (e) => {
      if (!e.touches || !e.touches[0]) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, { passive: true });

    poemStage.addEventListener('touchend', (e) => {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (dx < 0) renderPoem(activePoem + 1);
        else renderPoem(activePoem - 1);
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     6. 2027 KARAR KAPISI ("BERABER GİRELİM" vs "SOĞUK YAPMAYA ÇALIŞIYORUM")
     ------------------------------------------------------------------------ */
  const btnTogether = document.getElementById('btn-together');
  const btnCold = document.getElementById('btn-cold');
  const coldBanterBox = document.getElementById('cold-banter-box');
  const togetherReveal = document.getElementById('together-reveal');

  const COLD_REPLIES = [
    'Yeme beni Fırıldak Hanım; bu satıra kadar nefes bile almadan okuduğunu ikimiz de biliyoruz.',
    '22 Aralık saat 21:00’de “duygulandım, canımsın” yazıp 56 dakika sonra buz kraliçesi olduğuna kimseyi inandıramazsın.',
    'Fincandaki kalp şahit, kaçışın yok demiştim. Bu buton bile senin inadına ortak olmuyor — hadi diğer butona bas da yeni yıla küskün girmeyelim.'
  ];

  let coldClicks = 0;

  if (btnCold && coldBanterBox) {
    btnCold.addEventListener('click', () => {
      const msg = COLD_REPLIES[Math.min(coldClicks, COLD_REPLIES.length - 1)];
      coldBanterBox.hidden = false;
      coldBanterBox.textContent = msg;
      coldClicks += 1;

      if (coldClicks >= COLD_REPLIES.length) {
        btnCold.textContent = 'Soğuk yapma modu iptal edildi ✦';
        btnCold.disabled = true;
        if (btnTogether) btnTogether.classList.add('is-highlighted');
      }
    });
  }

  if (btnTogether && togetherReveal) {
    btnTogether.addEventListener('click', () => {
      togetherReveal.hidden = false;
      btnTogether.classList.remove('is-highlighted');
      btnTogether.textContent = '2027 Bizim Yılımız Olsun ✦';
      burstGoldSparks(95);
      setTimeout(() => {
        togetherReveal.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    });
  }

  /* ------------------------------------------------------------------------
     7. FOTOĞRAF LIGHTBOX
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('photo-lightbox');
  const lightboxBackdrop = document.getElementById('lightbox-backdrop');
  const lightboxCloseBtn = document.getElementById('lightbox-close-btn');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const zoomBtns = document.querySelectorAll('[data-lightbox-src]');

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Fotoğraf önizleme';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.hidden = false;
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    if (lightboxImg) lightboxImg.src = '';
  }

  zoomBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-lightbox-src');
      const cap = btn.getAttribute('data-lightbox-caption') || '';
      if (src) openLightbox(src, cap);
    });
  });

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });
})();
