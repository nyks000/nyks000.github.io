/* ==========================================================================
   FIRILDAK HANIM · 2027 YILBAŞI & 8 OCAK ÖZEL İNTERAKTİF MOTOR
   %100 Statik, %100 Sessiz Varsayılan, Sunucusuz & iOS/Tablet Uyumlu
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. KAR YAĞIŞI & KONFETİ / KAR IŞILTISI CANVAS EFEKTLERİ
     ------------------------------------------------------------------------ */
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;

  const snowflakes = [];
  const bursts = [];
  let viewportW = window.innerWidth;
  let viewportH = window.innerHeight;

  function resizeFxCanvas() {
    if (!fxCanvas || !fxCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewportW = window.innerWidth;
    viewportH = window.innerHeight;
    fxCanvas.width = Math.floor(viewportW * dpr);
    fxCanvas.height = Math.floor(viewportH * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initSnow() {
    snowflakes.length = 0;
    const count = viewportW >= 768 ? 58 : 38;
    for (let i = 0; i < count; i += 1) {
      snowflakes.push({
        x: Math.random() * viewportW,
        y: Math.random() * viewportH,
        r: Math.random() * 2.1 + 0.8,
        vy: Math.random() * 0.55 + 0.25,
        vx: (Math.random() - 0.5) * 0.35,
        alpha: Math.random() * 0.45 + 0.2,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function burstCelebration(particleCount = 80) {
    if (!fxCtx) return;
    const palette = ['#fbd38d', '#f4a261', '#fff3d1', '#f09aa7', '#ffffff', '#ff8c3b'];
    const originX = viewportW * 0.5;
    const originY = viewportH * 0.38;

    for (let i = 0; i < particleCount; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6.5 + 2.2;
      bursts.push({
        x: originX + (Math.random() - 0.5) * 80,
        y: originY + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.4,
        size: Math.random() * 5 + 2.5,
        color: palette[i % palette.length],
        alpha: 1,
        decay: Math.random() * 0.013 + 0.01,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.16
      });
    }
  }

  function renderFxFrame() {
    if (fxCtx && !document.hidden) {
      fxCtx.clearRect(0, 0, viewportW, viewportH);

      // Hafif kar taneleri
      for (let i = 0; i < snowflakes.length; i += 1) {
        const f = snowflakes[i];
        f.phase += 0.015;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * 0.22;

        if (f.y > viewportH + 8) {
          f.y = -8;
          f.x = Math.random() * viewportW;
        }
        if (f.x > viewportW + 8) f.x = -8;
        if (f.x < -8) f.x = viewportW + 8;

        fxCtx.beginPath();
        fxCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        fxCtx.fillStyle = `rgba(248, 242, 234, ${f.alpha})`;
        fxCtx.fill();
      }

      // Kutlama konfetisi & kar ışıltıları
      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const p = bursts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.11;
        p.vx *= 0.985;
        p.rot += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          bursts.splice(i, 1);
          continue;
        }

        fxCtx.save();
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.globalAlpha = Math.max(0, p.alpha);
        fxCtx.fillStyle = p.color;
        fxCtx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size * 0.68);
        fxCtx.restore();
      }
    }
    requestAnimationFrame(renderFxFrame);
  }

  resizeFxCanvas();
  initSnow();
  requestAnimationFrame(renderFxFrame);
  window.addEventListener('resize', () => {
    resizeFxCanvas();
    initSnow();
  });

  /* ------------------------------------------------------------------------
     2. VARSAYILAN SESSİZ MOD & SPOTIFY ŞARKI KARTI ÇEKMECESİ
     ------------------------------------------------------------------------ */
  const silentBtn = document.getElementById('silent-mode-btn');
  const spotifyDrawer = document.getElementById('spotify-drawer');
  const spotifyCloseBtn = document.getElementById('spotify-close-btn');

  function closeSpotifyDrawer() {
    if (!spotifyDrawer || !silentBtn) return;
    spotifyDrawer.hidden = true;
    silentBtn.setAttribute('aria-expanded', 'false');
  }

  if (silentBtn && spotifyDrawer) {
    silentBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = spotifyDrawer.hidden;
      spotifyDrawer.hidden = !willOpen;
      silentBtn.setAttribute('aria-expanded', String(willOpen));
    });

    if (spotifyCloseBtn) {
      spotifyCloseBtn.addEventListener('click', closeSpotifyDrawer);
    }

    document.addEventListener('click', (e) => {
      if (!spotifyDrawer.hidden && !spotifyDrawer.contains(e.target) && !silentBtn.contains(e.target)) {
        closeSpotifyDrawer();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. BÖLÜM 1: GİRİŞ KİLİDİ — "GERÇEK HELİN DOĞRULAMA TESTİ"
     ------------------------------------------------------------------------ */
  const QUIZ_QUESTIONS = [
    {
      question: 'Sabah kahvaltısında önüne hangisi konursa masadan kaçarsın?',
      options: [
        {
          label: 'Yumurta & Patates 🍳🥔',
          correct: true,
          feedback: 'Doğru! O tabağı masadan ışık hızıyla uzaklaştırıyoruz 😄'
        },
        {
          label: 'Sucuk + Puding + Fırından Açma 🥐🍮',
          correct: false,
          feedback: 'Dur, o senin favori menün! Ondan kaçılmaz, ona koşulur 😋'
        }
      ]
    },
    {
      question: 'Bu siteye girişi kesinlikle yasak olan meyve hangisidir?',
      options: [
        {
          label: 'Çilek 🍓',
          correct: false,
          feedback: 'Tatlı meyveyi çok seversin sen; yasaklı olan sarı olanıydı! 🍓'
        },
        {
          label: 'Muz 🍌',
          correct: true,
          feedback: 'Kesinlikle! Kapıdaki güvenlik muz girişini süresiz yasakladı 🚫🍌'
        }
      ]
    },
    {
      question: 'Gözlük seçerken hangisini asla takmazsın?',
      options: [
        {
          label: 'Gri şeffaf çerçeve 👓',
          correct: true,
          feedback: 'İşte gerçek Helin! Gri şeffaf ve küçük çerçeveler bizden uzak dursun ✨'
        },
        {
          label: 'Kendi seçtiğin büyük çerçeve ✨',
          correct: false,
          feedback: 'Yok artık, belirgin büyük çerçeve senin imza tarzın! Diğerini seç 😉'
        }
      ]
    },
    {
      question: 'Götüm ağrıyor desen Rıfat\'ın vereceği ilk tavsiye nedir?',
      options: [
        {
          label: 'Geçmiş olsun',
          correct: false,
          feedback: 'Sadece geçmiş olsun deyip bırakır mı hiç? Reçeteyi biliyorsun 😂'
        },
        {
          label: 'Bol bol su iç aşkım 💧',
          correct: true,
          feedback: 'Tıbbın ve Rıfat\'ın şaşmaz tek reçetesi: Bol bol su iç! 😂💧'
        }
      ]
    }
  ];

  const SESSION_UNLOCK_KEY = 'helin_2027_verified';
  const gateOverlay = document.getElementById('gate-overlay');
  const sanctuaryMain = document.getElementById('sanctuary-main');
  const quizView = document.getElementById('quiz-view');
  const quizSuccess = document.getElementById('quiz-success');
  const quizStepLabel = document.getElementById('quiz-step-label');
  const quizProgressFill = document.getElementById('quiz-progress-fill');
  const quizQuestionEl = document.getElementById('quiz-question');
  const quizOptionsEl = document.getElementById('quiz-options');
  const quizFeedbackEl = document.getElementById('quiz-feedback');
  const enterSanctuaryBtn = document.getElementById('enter-sanctuary-btn');
  const replayQuizBtn = document.getElementById('replay-quiz-btn');

  let currentQuizIndex = 0;
  let quizTransitionLock = false;
  let autoEnterTimer = null;

  function renderQuizStep() {
    const item = QUIZ_QUESTIONS[currentQuizIndex];
    if (!item || !quizQuestionEl || !quizOptionsEl) return;

    quizTransitionLock = false;
    quizStepLabel.textContent = `Soru ${currentQuizIndex + 1} / ${QUIZ_QUESTIONS.length}`;
    quizProgressFill.style.width = `${((currentQuizIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`;
    quizQuestionEl.textContent = item.question;
    quizFeedbackEl.textContent = '';
    quizFeedbackEl.className = 'quiz-feedback';
    quizOptionsEl.innerHTML = '';

    item.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option-btn';
      btn.innerHTML = `<span>${opt.label}</span><span aria-hidden="true">→</span>`;

      btn.addEventListener('click', () => {
        if (quizTransitionLock) return;

        if (opt.correct) {
          quizTransitionLock = true;
          btn.classList.add('is-correct');
          quizFeedbackEl.textContent = opt.feedback;
          quizFeedbackEl.className = 'quiz-feedback is-ok';

          setTimeout(() => {
            if (currentQuizIndex < QUIZ_QUESTIONS.length - 1) {
              currentQuizIndex += 1;
              renderQuizStep();
            } else {
              completeQuizVerification();
            }
          }, 680);
        } else {
          btn.classList.remove('is-wrong');
          // Tekrar animasyon tetiklemek için reflow
          void btn.offsetWidth;
          btn.classList.add('is-wrong');
          quizFeedbackEl.textContent = opt.feedback;
          quizFeedbackEl.className = 'quiz-feedback is-warn';
        }
      });

      quizOptionsEl.appendChild(btn);
    });
  }

  function openSanctuary() {
    if (autoEnterTimer) {
      clearTimeout(autoEnterTimer);
      autoEnterTimer = null;
    }
    try {
      sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
    } catch (_) {
      // Gizli sekme kısıtlamalarında sessizce devam et
    }
    if (gateOverlay) gateOverlay.hidden = true;
    if (sanctuaryMain) sanctuaryMain.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function completeQuizVerification() {
    if (quizView) quizView.hidden = true;
    if (quizSuccess) quizSuccess.hidden = false;
    burstCelebration(95);

    autoEnterTimer = setTimeout(() => {
      openSanctuary();
    }, 2300);
  }

  if (enterSanctuaryBtn) {
    enterSanctuaryBtn.addEventListener('click', openSanctuary);
  }

  if (replayQuizBtn) {
    replayQuizBtn.addEventListener('click', () => {
      try {
        sessionStorage.removeItem(SESSION_UNLOCK_KEY);
      } catch (_) {}
      currentQuizIndex = 0;
      if (quizView) quizView.hidden = false;
      if (quizSuccess) quizSuccess.hidden = true;
      if (sanctuaryMain) sanctuaryMain.hidden = true;
      if (gateOverlay) gateOverlay.hidden = false;
      renderQuizStep();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Oturum içinde zaten doğrulandıysa doğrudan aç, ilk girişte testi göster
  let alreadyVerified = false;
  try {
    alreadyVerified = sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1';
  } catch (_) {}

  if (alreadyVerified) {
    if (gateOverlay) gateOverlay.hidden = true;
    if (sanctuaryMain) sanctuaryMain.hidden = false;
  } else {
    renderQuizStep();
  }

  /* ------------------------------------------------------------------------
     4. SAATE DUYARLI CANLI RUTİN ROZETİ & LAKAP SEÇİCİ
     ------------------------------------------------------------------------ */
  const liveRoutineChip = document.getElementById('live-routine-chip');

  function updateRoutineChip() {
    if (!liveRoutineChip) return;
    const now = new Date();
    const minutesOfDay = now.getHours() * 60 + now.getMinutes();

    if (minutesOfDay >= 15 * 60 + 30 && minutesOfDay <= 16 * 60 + 45) {
      liveRoutineChip.textContent = '🕒 15:40 Okul Çıkışı · Forma Çıkarmadan Dinlenme Molası';
    } else if (minutesOfDay >= 21 * 60 + 40 && minutesOfDay <= 22 * 60 + 20) {
      liveRoutineChip.textContent = '☕ Saat Tam Tomurcuk Çay Vakti (21:50 – 22:00)!';
    } else if (minutesOfDay >= 22 * 60 + 45 || minutesOfDay <= 1 * 60 + 30) {
      liveRoutineChip.textContent = '🌙 Gece 23:00 Ders Sonrası · Göz Yormayan Sıcak Sığınak';
    } else {
      liveRoutineChip.textContent = '🔥 Ağrı Soğuğuna Korumalı Sıcak Kış Sığınağı';
    }
  }
  updateRoutineChip();

  const NICKNAME_MEANINGS = {
    firildak: '<strong>Fırıldak Hanım:</strong> Her hali ayrı tatlı, inatçılığı bile insanı gülümseten başrolümüz.',
    cikolata: '<strong>Çikolata Canavarı:</strong> Ben “Çikolata Prensesi” dedikçe senin <em>“Prenses değil, Çikolata Canavarı olmasın o”</em> diye düzelttiğin, Eti Karam sponsorluğundaki resmi unvanın 🍫',
    tomurcuk: '<strong>Tomurcuk Canavarı:</strong> Her akşam 21:50 – 22:00 civarı çaydanlığın ağzı kapalı demlenen o meşhur Tomurcuk çayın baş tiryakisi ☕',
    tekcevap: '<strong>Tek Cevap Prensesi:</strong> Mesajlarda bazen tek kelimeyle rekor kırıp seslide bülbüle dönen o çok tatlı huyun 💬',
    helinsu: '<strong>Helinsu:</strong> Bol bol su içmen gerektiğini hatırlatan yarı şaka yarı tıbbi özel ismin 💧😄',
    gulum: '<strong>Gülüm:</strong> Dışarıdan sert bir Oğlak gibi dursa da içi pamuk gibi şefkatli olan en kıymetlim 🤍'
  };

  const nickChips = document.querySelectorAll('.nick-chip');
  const nicknameMeaningEl = document.getElementById('nickname-meaning');

  nickChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      nickChips.forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      const key = chip.getAttribute('data-nick');
      if (nicknameMeaningEl && NICKNAME_MEANINGS[key]) {
        nicknameMeaningEl.innerHTML = NICKNAME_MEANINGS[key];
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. BÖLÜM 2: ÇİFTE GERİ SAYIM (1 OCAK 2027 & 8 OCAK) + KÖY SOBASI
     ------------------------------------------------------------------------ */
  const TARGET_NEW_YEAR = new Date('2027-01-01T00:00:00+03:00').getTime();
  const TARGET_BIRTHDAY = new Date('2027-01-08T00:00:00+03:00').getTime();

  const nyEls = {
    d: document.getElementById('cd-ny-days'),
    h: document.getElementById('cd-ny-hours'),
    m: document.getElementById('cd-ny-mins'),
    s: document.getElementById('cd-ny-secs'),
    status: document.getElementById('cd-ny-status')
  };

  const bdayEls = {
    d: document.getElementById('cd-bday-days'),
    h: document.getElementById('cd-bday-hours'),
    m: document.getElementById('cd-bday-mins'),
    s: document.getElementById('cd-bday-secs'),
    lockBtn: document.getElementById('bday-lock-btn'),
    lockIcon: document.getElementById('bday-lock-icon'),
    lockLabel: document.getElementById('bday-lock-label'),
    panel: document.getElementById('bday-lock-panel'),
    warning: document.getElementById('bday-lock-warning'),
    hintBtn: document.getElementById('bday-hint-btn'),
    hintBox: document.getElementById('bday-hint-box')
  };

  function pad2(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function splitRemaining(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return { days, hours, mins, secs };
  }

  let isBirthdayUnlocked = false;

  function tickCountdowns() {
    const now = Date.now();

    // 1 Ocak 2027 Yılbaşı
    const nyDiff = TARGET_NEW_YEAR - now;
    const nyParts = splitRemaining(nyDiff);
    if (nyEls.d) nyEls.d.textContent = pad2(nyParts.days);
    if (nyEls.h) nyEls.h.textContent = pad2(nyParts.hours);
    if (nyEls.m) nyEls.m.textContent = pad2(nyParts.mins);
    if (nyEls.s) nyEls.s.textContent = pad2(nyParts.secs);
    if (nyDiff <= 0 && nyEls.status) {
      nyEls.status.textContent = '🎄 Mutlu Yıllar Fırıldak Hanım! 2027 sana huzur, başarı ve bol kahkaha getirsin ✨';
    }

    // 8 Ocak Doğum Günü
    const bdayDiff = TARGET_BIRTHDAY - now;
    const bdayParts = splitRemaining(bdayDiff);
    if (bdayEls.d) bdayEls.d.textContent = pad2(bdayParts.days);
    if (bdayEls.h) bdayEls.h.textContent = pad2(bdayParts.hours);
    if (bdayEls.m) bdayEls.m.textContent = pad2(bdayParts.mins);
    if (bdayEls.s) bdayEls.s.textContent = pad2(bdayParts.secs);

    if (bdayDiff <= 0 && !isBirthdayUnlocked) {
      isBirthdayUnlocked = true;
      if (bdayEls.lockIcon) bdayEls.lockIcon.textContent = '🎂';
      if (bdayEls.lockLabel) {
        bdayEls.lockLabel.textContent = '8 Ocak geldi! Özel doğum günü mesajını açmak için dokun ✨';
      }
    }
  }

  tickCountdowns();
  setInterval(tickCountdowns, 1000);

  if (bdayEls.lockBtn && bdayEls.panel) {
    bdayEls.lockBtn.addEventListener('click', () => {
      bdayEls.panel.hidden = false;
      bdayEls.lockBtn.setAttribute('aria-expanded', 'true');

      if (isBirthdayUnlocked) {
        burstCelebration(90);
        bdayEls.warning.textContent = '🎂 İyi ki Doğdun Fırıldak Hanım! (8 Ocak Özel Mesajı)';
        if (bdayEls.hintBtn) bdayEls.hintBtn.hidden = true;
        if (bdayEls.hintBox) {
          bdayEls.hintBox.hidden = false;
          bdayEls.hintBox.innerHTML =
            'Dışarıdan ne kadar güçlü, inatçı ve kimseye yük olmak istemeyen bir Oğlak burcu dursan da içinin pamuk gibi olduğunu, bebeklerin ve çocukların bile o güzel şefkatini hissedip hemen kucağına sokulduğunu biliyorum. İyi ki doğdun, iyi ki varsın Gülüm! Yeni yaşında yüzün hep gülsün, başın hiç ağrımasın ✨🤍';
        }
      } else {
        bdayEls.lockBtn.classList.remove('is-shaking');
        void bdayEls.lockBtn.offsetWidth;
        bdayEls.lockBtn.classList.add('is-shaking');
      }
    });
  }

  if (bdayEls.hintBtn && bdayEls.hintBox) {
    bdayEls.hintBtn.addEventListener('click', () => {
      const willShow = bdayEls.hintBox.hidden;
      bdayEls.hintBox.hidden = !willShow;
      bdayEls.hintBtn.textContent = willShow
        ? '🙈 Gizli Önizleme İpucunu Gizle'
        : '👀 Küçük Bir Gizli Önizleme İpucu Gör';
    });
  }

  /* ÇATIR ÇUTUR KÖY SOBASI & TOMURCUK ÇAY ETKİLEŞİMİ */
  const STOVE_NOTES = [
    'Soğukta kulaklıkla yavaş yavaş yürürken ellerin üşümüştür, uzat ısın 🔥',
    'Çaydanlığın ağzı kapalı demlendi, serçe parmağını batırma acı olmasın ☕',
    'Migrenin tutmasın diye içeriyi sıcacık yaptık, soğuk buraya giremez 🧡',
    'Saat 21:50 – 22:00 Tomurcuk çay mesaisine hazırız, yanında Eti Karam da var 🍫☕',
    'Karda yine arabaya binmeyip kafanı dinleyerek yürüdün değil mi? Gel sobanın yanına ❄️🔥',
    'Tansiyonun düşerse veya miden bulanırsa diye kenarda tuzlu ayran da hazır bekliyor 🥛',
    'Busbus da sobanın yanına kıvrıldı, üstü örtülü mışıl mışıl uyuyor 🐣🧣',
    'Odunlar çatır çutur yanarken Matematik ve Fizik bile gözüne daha şirin görünür ✨',
    'İpek saçlarının o yeni düz kesimi soba ışığında bile ayrı güzel parlıyor ✨'
  ];

  const stoveCard = document.getElementById('stove-card');
  const stoveTrigger = document.getElementById('stove-trigger');
  const stoveWoodBtn = document.getElementById('stove-wood-btn');
  const stoveSparks = document.getElementById('stove-sparks');
  const stoveNoteText = document.getElementById('stove-note-text');
  const stoveHeatBadge = document.getElementById('stove-heat-badge');
  const stoveTapCountEl = document.getElementById('stove-tap-count');

  let stoveTaps = 1;
  let lastStoveNoteIdx = 0;
  let stokeTimer = null;

  function spawnStoveEmbers() {
    if (!stoveSparks) return;
    for (let i = 0; i < 9; i += 1) {
      const spark = document.createElement('span');
      spark.className = 'ember-spark';
      const leftPct = 36 + Math.random() * 28;
      const dx = (Math.random() - 0.5) * 60;
      spark.style.left = `${leftPct}%`;
      spark.style.bottom = `${36 + Math.random() * 14}%`;
      spark.style.setProperty('--dx', `${dx}px`);
      stoveSparks.appendChild(spark);
      setTimeout(() => spark.remove(), 1200);
    }
  }

  function stokeVillageStove() {
    stoveTaps += 1;
    spawnStoveEmbers();

    if (stoveCard) {
      stoveCard.classList.add('is-stoked');
      if (stokeTimer) clearTimeout(stokeTimer);
      stokeTimer = setTimeout(() => {
        stoveCard.classList.remove('is-stoked');
      }, 950);
    }

    // Ardışık tekrarı önleyerek sıcak not seç
    let nextIdx = Math.floor(Math.random() * STOVE_NOTES.length);
    if (nextIdx === lastStoveNoteIdx) {
      nextIdx = (nextIdx + 1) % STOVE_NOTES.length;
    }
    lastStoveNoteIdx = nextIdx;

    if (stoveNoteText) {
      stoveNoteText.style.opacity = '0.25';
      setTimeout(() => {
        stoveNoteText.textContent = STOVE_NOTES[nextIdx];
        stoveNoteText.style.opacity = '1';
      }, 130);
    }

    if (stoveTapCountEl) {
      stoveTapCountEl.textContent = `Isınma dokunuşu: ${stoveTaps}`;
    }

    if (stoveHeatBadge) {
      if (stoveTaps < 4) {
        stoveHeatBadge.textContent = '🔥 Soba Harı: Sıcacık';
      } else if (stoveTaps < 8) {
        stoveHeatBadge.textContent = '🔥🔥 Soba Harı: Gürül Gürül';
      } else {
        stoveHeatBadge.textContent = '🔥🔥🔥 Soba Harı: Ağrı Kışına Meydan Okuyor!';
      }
    }
  }

  if (stoveTrigger) stoveTrigger.addEventListener('click', stokeVillageStove);
  if (stoveWoodBtn) stoveWoodBtn.addEventListener('click', stokeVillageStove);

  /* ------------------------------------------------------------------------
     6. BÖLÜM 3: "SENİ SENDEN İYİ TANIYORUM" — 6 FLIP KART
     ------------------------------------------------------------------------ */
  const flipCards = Array.from(document.querySelectorAll('.flip-card'));
  const flipAllBtn = document.getElementById('flip-all-btn');

  function syncFlipAllButton() {
    if (!flipAllBtn) return;
    const allOpen = flipCards.every((c) => c.classList.contains('is-flipped'));
    flipAllBtn.textContent = allOpen ? 'Hepsini Kapat ↺' : 'Hepsini Çevir ↻';
  }

  function toggleFlipCard(card) {
    const flipped = card.classList.toggle('is-flipped');
    card.setAttribute('aria-pressed', String(flipped));
    syncFlipAllButton();
  }

  flipCards.forEach((card) => {
    card.addEventListener('click', () => toggleFlipCard(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleFlipCard(card);
      }
    });
  });

  if (flipAllBtn) {
    flipAllBtn.addEventListener('click', () => {
      const allOpen = flipCards.every((c) => c.classList.contains('is-flipped'));
      flipCards.forEach((card) => {
        card.classList.toggle('is-flipped', !allOpen);
        card.setAttribute('aria-pressed', String(!allOpen));
      });
      syncFlipAllButton();
    });
  }

  /* ------------------------------------------------------------------------
     7. BÖLÜM 4: "ŞU AN HANGİ MODDASIN?" (4 İNTERAKTİF MOLA PENCERESİ)
     ------------------------------------------------------------------------ */
  const modeModal = document.getElementById('mode-modal');
  const modeModalBackdrop = document.getElementById('mode-modal-backdrop');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalBadge = document.getElementById('modal-badge');
  const modalBody = document.getElementById('modal-body');
  const modeButtons = document.querySelectorAll('.mode-card');

  let stressRafId = null;

  function cleanupModalTimers() {
    if (stressRafId) {
      cancelAnimationFrame(stressRafId);
      stressRafId = null;
    }
    document.body.classList.remove('sleep-dimmed');
  }

  function closeModeModal() {
    if (!modeModal) return;
    cleanupModalTimers();
    modeModal.hidden = true;
    modeModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  function openModeModal(modeKey) {
    if (!modeModal || !modalBody || !modalBadge) return;
    cleanupModalTimers();

    if (modeKey === 'math') {
      modalBadge.textContent = '📐 Sınav & Deneme Molası';
      modalBody.innerHTML = `
        <h3 id="modal-title" class="modal-title">Sana Yürekten İnanıyorum ✨</h3>
        <p class="modal-copy">
          Gece 23:00'lere kadar Matematik ve Fizik sorularıyla nasıl inatla uğraştığını, ne kadar emek verdiğini çok iyi biliyorum. Bazen denemeler yorar ama senin o inatçı Oğlak azmin hepsinin üstesinden gelecek.
        </p>
        <p class="modal-copy">
          Tek ricam; telefon masadayken tek elle mesaj yazmaya çalışıp bana yanlışlıkla <strong>“sapık”</strong> yazacak kadar kendini yorma yeter 😄 <em>(Gerçi hemen silip panikle “Ay sağol” diye düzeltmen hâlâ yüzümü güldürüyor.)</em> <strong>6 ayın sonunda</strong> bütün bu yorgunluk bitecek ve her şey çok güzel olacak.
        </p>
        <button id="modal-water-btn" class="primary-glow-btn" type="button" style="max-width:100%;">
          💧 Söz, Şimdi 1 Bardak Su İçip Dinleniyorum
        </button>
      `;

      const waterBtn = document.getElementById('modal-water-btn');
      if (waterBtn) {
        waterBtn.addEventListener('click', () => {
          burstCelebration(55);
          waterBtn.textContent = '✨ Afiyet Olsun Helinsu! Zihnin Açılsın 💧';
        });
      }
    } else if (modeKey === 'hungry') {
      modalBadge.textContent = '🍫 VIP İkram Kuponu';
      modalBody.innerHTML = `
        <h3 id="modal-title" class="modal-title">Çikolata Canavarı Acil İkram Paketi</h3>
        <p class="modal-copy">
          Sabahtan beri yine yarım Eti Karam veya tek bardak sütle durduysan bu kupon doğrudan senin adına düzenlendi:
        </p>
        <div class="vip-ticket" id="vip-ticket-card">
          <div class="vip-ticket-head">
            <span>FIRILDAK HANIM VIP KUPON</span>
            <span>NO: #0801</span>
          </div>
          <p class="vip-ticket-items">
            1 Porsiyon Fırından Taze Sıcak Açma + Sucuk + Puding + Sınırsız Eti Karam + Ağzı Kapalı Demlenmiş Tomurcuk Çay ☕🍫
          </p>
          <p class="vip-ticket-ban">
            ⚠️ Kesin Güvence Notu: Yumurta, patates ve muz kesinlikle içermez! (İhtiyaç halinde soğuk Tuzlu Ayran dahildir 🥛)
          </p>
          <div id="vip-stamp-box" hidden>
            <span class="vip-stamp">✓ ONAYLANDI · İSTEDİĞİN AN GEÇERLİ</span>
          </div>
        </div>
        <button id="cut-coupon-btn" class="primary-glow-btn" type="button" style="max-width:100%;">
          ✂️ Tek Tıkla VIP Kuponu Kes
        </button>
      `;

      const cutBtn = document.getElementById('cut-coupon-btn');
      const stampBox = document.getElementById('vip-stamp-box');
      if (cutBtn && stampBox) {
        cutBtn.addEventListener('click', () => {
          stampBox.hidden = false;
          cutBtn.textContent = '🎉 Kupon Kesildi! Afiyet Bal Şeker Olsun';
          burstCelebration(70);
        });
      }
    } else if (modeKey === 'angry') {
      modalBadge.textContent = '😤 Sinir & Stres Boşaltma';
      modalBody.innerHTML = `
        <h3 id="modal-title" class="modal-title">Birlikte “Ammmmaaaan” Çekiyoruz</h3>
        <p class="modal-copy">
          Kafanı bozan ne varsa aşağıdaki butona parmağını <strong>basılı tut</strong>; stres barı eriyip sıfırlanana kadar birlikte boşverelim:
        </p>
        <div class="stress-meter-box">
          <div class="stress-meter-top">
            <span>Gerginlik &amp; Bunalım Seviyesi</span>
            <span id="stress-pct-label">%100</span>
          </div>
          <div class="stress-track">
            <div id="stress-fill-bar" class="stress-fill" style="width:100%;"></div>
          </div>
          <p id="amaan-live-scream" class="amaan-live-scream">Basılı tutmaya hazır...</p>
        </div>
        <button id="amaan-hold-btn" class="amaan-hold-btn" type="button">
          😮‍💨 Basılı Tut: “Ammmmaaaan” Çek
        </button>
      `;

      let stressLevel = 100;
      let isHolding = false;
      let isCleared = false;

      const fillBar = document.getElementById('stress-fill-bar');
      const pctLabel = document.getElementById('stress-pct-label');
      const liveScream = document.getElementById('amaan-live-scream');
      const holdBtn = document.getElementById('amaan-hold-btn');

      const updateAmaanStep = () => {
        if (!isHolding || isCleared) return;
        stressLevel = Math.max(0, stressLevel - 1.15);
        const rounded = Math.ceil(stressLevel);
        if (fillBar) fillBar.style.width = `${stressLevel}%`;
        if (pctLabel) pctLabel.textContent = `%${rounded}`;

        if (liveScream) {
          const mCount = Math.min(8, 2 + Math.floor((100 - stressLevel) / 14));
          const aCount = Math.min(10, 2 + Math.floor((100 - stressLevel) / 11));
          liveScream.textContent = `A${'m'.repeat(mCount)}${'a'.repeat(aCount)}n!`;
        }

        if (stressLevel <= 0) {
          isCleared = true;
          isHolding = false;
          if (holdBtn) {
            holdBtn.classList.remove('is-holding');
            holdBtn.textContent = '🔄 Tekrar Deşarj Olmak İstersen Dokun';
          }
          if (pctLabel) pctLabel.textContent = '%0';
          if (liveScream) {
            liveScream.textContent = 'Ammmmaaaan be gülüm, senden kıymetli mi? Boşver gitsin ✨';
          }
          burstCelebration(85);
          return;
        }

        stressRafId = requestAnimationFrame(updateAmaanStep);
      };

      const startHold = (e) => {
        if (e.type === 'pointerdown') e.preventDefault();
        if (isCleared) {
          stressLevel = 100;
          isCleared = false;
          if (fillBar) fillBar.style.width = '100%';
          if (pctLabel) pctLabel.textContent = '%100';
          if (holdBtn) holdBtn.textContent = '😮‍💨 Basılı Tut: “Ammmmaaaan” Çek';
        }
        if (isHolding) return;
        isHolding = true;
        if (holdBtn) holdBtn.classList.add('is-holding');
        stressRafId = requestAnimationFrame(updateAmaanStep);
      };

      const stopHold = () => {
        if (!isHolding) return;
        isHolding = false;
        if (holdBtn) holdBtn.classList.remove('is-holding');
        if (stressRafId) {
          cancelAnimationFrame(stressRafId);
          stressRafId = null;
        }
        if (!isCleared && liveScream) {
          liveScream.textContent = 'Bırakma, basılı tutmaya devam et tamamen sıfırlansın 😄';
        }
      };

      if (holdBtn) {
        holdBtn.addEventListener('pointerdown', startHold);
        holdBtn.addEventListener('pointerup', stopHold);
        holdBtn.addEventListener('pointerleave', stopHold);
        holdBtn.addEventListener('pointercancel', stopHold);
        holdBtn.addEventListener('contextmenu', (e) => e.preventDefault());
        holdBtn.addEventListener('keydown', (e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            startHold(e);
          }
        });
        holdBtn.addEventListener('keyup', stopHold);
      }
    } else if (modeKey === 'sleep') {
      document.body.classList.add('sleep-dimmed');
      modalBadge.textContent = '🌙 23:00 İyi Geceler Modu';
      modalBody.innerHTML = `
        <h3 id="modal-title" class="modal-title">Rahatça Uyu Gülüm, İyi Geceler ✨</h3>
        <p class="modal-copy">
          Bugün de çok yoruldun gülüm; okul, dersler, sorular derken elinden gelenin en güzelini yaptın.
        </p>
        <p class="modal-copy">
          <strong>Mesaj yazacağım diye sakın uykundan olma</strong>, tek kelime bile yazmana hiç gerek yok. Telefonu yavaşça kenara koy, yorganını iyice üstüne çek, gözlerini kapat ve 23:30 olmadan mışıl mışıl uyu. İyi geceler Fırıldak Hanım 🌙🤍
        </p>
        <button id="sleep-close-action" class="warm-action-btn" type="button" style="width:100%;">
          🌙 İyi Geceler · Ekranı Kapatıyorum
        </button>
      `;

      const sleepClose = document.getElementById('sleep-close-action');
      if (sleepClose) sleepClose.addEventListener('click', closeModeModal);
    }

    modeModal.hidden = false;
    modeModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-mode');
      openModeModal(mode);
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModeModal);
  if (modeModalBackdrop) modeModalBackdrop.addEventListener('click', closeModeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modeModal && !modeModal.hidden) closeModeModal();
      if (spotifyDrawer && !spotifyDrawer.hidden) closeSpotifyDrawer();
    }
  });

  /* ------------------------------------------------------------------------
     8. BÖLÜM 5: "BİZİM 2026 WRAPPED ÖZETİ" KAYDIRMALI STORY DECK
     ------------------------------------------------------------------------ */
  const wrappedTrack = document.getElementById('wrapped-track');
  const storyCards = Array.from(document.querySelectorAll('.story-card'));
  const wrappedBars = Array.from(document.querySelectorAll('.w-bar'));
  const wrappedCounter = document.getElementById('wrapped-counter');
  const wrappedPrevBtn = document.getElementById('wrapped-prev');
  const wrappedNextBtn = document.getElementById('wrapped-next');

  let activeStoryIndex = 0;

  function updateWrappedIndicators(index) {
    activeStoryIndex = Math.max(0, Math.min(storyCards.length - 1, index));
    wrappedBars.forEach((bar, i) => {
      bar.classList.toggle('is-active', i === activeStoryIndex);
    });
    if (wrappedCounter) {
      wrappedCounter.textContent = `${activeStoryIndex + 1} / ${storyCards.length}`;
    }
  }

  function scrollToStory(index) {
    const clamped = Math.max(0, Math.min(storyCards.length - 1, index));
    const card = storyCards[clamped];
    if (!wrappedTrack || !card) return;
    const targetLeft = card.offsetLeft - (wrappedTrack.clientWidth - card.clientWidth) / 2;
    wrappedTrack.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    updateWrappedIndicators(clamped);
  }

  if (wrappedTrack && storyCards.length > 0) {
    let scrollTicking = false;
    wrappedTrack.addEventListener('scroll', () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        const trackCenter = wrappedTrack.scrollLeft + wrappedTrack.clientWidth / 2;
        let closestIdx = 0;
        let minDist = Infinity;
        storyCards.forEach((card, idx) => {
          const cardCenter = card.offsetLeft + card.clientWidth / 2;
          const dist = Math.abs(trackCenter - cardCenter);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = idx;
          }
        });
        updateWrappedIndicators(closestIdx);
        scrollTicking = false;
      });
    }, { passive: true });
  }

  if (wrappedPrevBtn) {
    wrappedPrevBtn.addEventListener('click', () => scrollToStory(activeStoryIndex - 1));
  }
  if (wrappedNextBtn) {
    wrappedNextBtn.addEventListener('click', () => scrollToStory(activeStoryIndex + 1));
  }
  wrappedBars.forEach((bar) => {
    bar.addEventListener('click', () => {
      const idx = Number(bar.getAttribute('data-slide') || '0');
      scrollToStory(idx);
    });
  });

  /* ------------------------------------------------------------------------
     9. BÖLÜM 6: "SADECE SENİN KASANDA" (LOCALSTORAGE 4 HANELİ PIN DEFTERİ)
        Hiçbir veri ağa çıkmaz; PIN hash'lenir ve not cihazda PIN ile şifrelenir.
     ------------------------------------------------------------------------ */
  const VAULT_HASH_KEY = 'helin_vault_pin_h1';
  const VAULT_NOTE_KEY = 'helin_vault_note_c1';
  const VAULT_TIME_KEY = 'helin_vault_time_t1';

  const vaultLockView = document.getElementById('vault-lock-view');
  const vaultOpenView = document.getElementById('vault-open-view');
  const vaultLockTitle = document.getElementById('vault-lock-title');
  const vaultLockDesc = document.getElementById('vault-lock-desc');
  const pinDotsWrap = document.getElementById('pin-dots');
  const pinDots = Array.from(document.querySelectorAll('.pin-dot'));
  const pinFeedback = document.getElementById('pin-feedback');
  const pinKeys = document.querySelectorAll('.pin-key');
  const vaultResetBtn = document.getElementById('vault-reset-btn');
  const vaultLockBtn = document.getElementById('vault-lock-btn');
  const vaultTextarea = document.getElementById('vault-textarea');
  const vaultSaveBtn = document.getElementById('vault-save-btn');
  const vaultBurnBtn = document.getElementById('vault-burn-btn');
  const vaultSavedStatus = document.getElementById('vault-saved-status');
  const burnCanvas = document.getElementById('burn-canvas');

  let enteredPin = '';
  let setupFirstPin = null;
  let activeUnlockedPin = null;
  let resetConfirmArmed = false;

  // Tamamen cihaz içi deterministik PIN özetleme
  function hashPinLocal(pin) {
    const salted = `FirilDak_08Ocak_${pin}_SobaKey`;
    let h1 = 0x811c9dc5;
    for (let i = 0; i < salted.length; i += 1) {
      h1 ^= salted.charCodeAt(i);
      h1 = Math.imul(h1, 0x01000193);
    }
    return (h1 >>> 0).toString(16).padStart(8, '0');
  }

  // Türkçe karakter (UTF-8) güvenli yerel PIN şifreleme / çözme
  function transformWithPin(bytes, pin) {
    const keySeed = `HelinLocalVault_${pin}_2027`;
    const out = new Uint8Array(bytes.length);
    let state = 137;
    for (let k = 0; k < keySeed.length; k += 1) {
      state = (state * 31 + keySeed.charCodeAt(k)) & 0xff;
    }
    for (let i = 0; i < bytes.length; i += 1) {
      const kChar = keySeed.charCodeAt(i % keySeed.length);
      state = (state + kChar + (i & 0xff)) & 0xff;
      out[i] = bytes[i] ^ state;
    }
    return out;
  }

  function encryptNoteLocal(plainText, pin) {
    if (!plainText) return '';
    const bytes = new TextEncoder().encode(plainText);
    const cipher = transformWithPin(bytes, pin);
    let bin = '';
    for (let i = 0; i < cipher.length; i += 1) {
      bin += String.fromCharCode(cipher[i]);
    }
    return btoa(bin);
  }

  function decryptNoteLocal(cipherB64, pin) {
    if (!cipherB64) return '';
    try {
      const bin = atob(cipherB64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) {
        bytes[i] = bin.charCodeAt(i);
      }
      const plainBytes = transformWithPin(bytes, pin);
      return new TextDecoder().decode(plainBytes);
    } catch (_) {
      return '';
    }
  }

  function getStoredPinHash() {
    try {
      return localStorage.getItem(VAULT_HASH_KEY);
    } catch (_) {
      return null;
    }
  }

  function updatePinDotsUI() {
    pinDots.forEach((dot, idx) => {
      dot.classList.toggle('is-filled', idx < enteredPin.length);
    });
  }

  function syncVaultLockScreen() {
    const existingHash = getStoredPinHash();
    enteredPin = '';
    setupFirstPin = null;
    resetConfirmArmed = false;
    updatePinDotsUI();

    if (pinFeedback) pinFeedback.textContent = '';

    if (existingHash) {
      if (vaultLockTitle) vaultLockTitle.textContent = 'Kasan Kilitli · 4 Haneli PIN Gir';
      if (vaultLockDesc) {
        vaultLockDesc.textContent = 'Özel defterini açmak için kendi belirlediğin 4 haneli şifreni gir.';
      }
      if (vaultResetBtn) {
        vaultResetBtn.hidden = false;
        vaultResetBtn.textContent = 'PIN\'i unuttum (İçeriği silerek kasayı sıfırla)';
      }
    } else {
      if (vaultLockTitle) vaultLockTitle.textContent = 'Kendi 4 Haneli PIN Kodunu Belirle';
      if (vaultLockDesc) {
        vaultLockDesc.textContent = 'İlk girişin olduğu için sadece senin bileceğin 4 haneli bir şifre seç.';
      }
      if (vaultResetBtn) vaultResetBtn.hidden = true;
    }
  }

  function shakePinError(msg) {
    if (pinFeedback) pinFeedback.textContent = msg;
    if (pinDotsWrap) {
      pinDotsWrap.classList.remove('is-error');
      void pinDotsWrap.offsetWidth;
      pinDotsWrap.classList.add('is-error');
    }
    setTimeout(() => {
      enteredPin = '';
      updatePinDotsUI();
    }, 280);
  }

  function unlockVaultWithPin(pin) {
    activeUnlockedPin = pin;
    let savedCipher = '';
    let savedTime = '';
    try {
      savedCipher = localStorage.getItem(VAULT_NOTE_KEY) || '';
      savedTime = localStorage.getItem(VAULT_TIME_KEY) || '';
    } catch (_) {}

    if (vaultTextarea) {
      vaultTextarea.classList.remove('is-burning');
      vaultTextarea.value = savedCipher ? decryptNoteLocal(savedCipher, pin) : '';
    }

    if (vaultSavedStatus) {
      vaultSavedStatus.textContent = savedTime
        ? `Son kayıt: ${savedTime} (Sadece bu cihazda)`
        : 'Henüz kayıtlı not yok · Yazdıkların cihazında kalır';
    }

    if (vaultLockView) vaultLockView.hidden = true;
    if (vaultOpenView) vaultOpenView.hidden = false;
  }

  function evaluateCompletedPin() {
    const existingHash = getStoredPinHash();

    // Yeni PIN oluşturma akışı
    if (!existingHash) {
      if (!setupFirstPin) {
        setupFirstPin = enteredPin;
        enteredPin = '';
        updatePinDotsUI();
        if (vaultLockTitle) vaultLockTitle.textContent = 'PIN Kodunu Onayla';
        if (pinFeedback) pinFeedback.textContent = 'Doğrulamak için aynı 4 haneyi bir kez daha gir ✨';
        return;
      }

      if (enteredPin === setupFirstPin) {
        try {
          localStorage.setItem(VAULT_HASH_KEY, hashPinLocal(enteredPin));
        } catch (_) {}
        unlockVaultWithPin(enteredPin);
      } else {
        setupFirstPin = null;
        if (vaultLockTitle) vaultLockTitle.textContent = 'Kendi 4 Haneli PIN Kodunu Belirle';
        shakePinError('İki PIN eşleşmedi, baştan belirleyelim 🔒');
      }
      return;
    }

    // Mevcut PIN doğrulama akışı
    if (hashPinLocal(enteredPin) === existingHash) {
      unlockVaultWithPin(enteredPin);
    } else {
      shakePinError('PIN yanlış oldu Fırıldak Hanım, tekrar dene 🔒');
    }
  }

  function handlePinInput(key) {
    if (key === 'clear') {
      enteredPin = '';
      updatePinDotsUI();
      return;
    }
    if (key === 'back') {
      enteredPin = enteredPin.slice(0, -1);
      updatePinDotsUI();
      return;
    }
    if (/^\d$/.test(key) && enteredPin.length < 4) {
      enteredPin += key;
      updatePinDotsUI();
      if (enteredPin.length === 4) {
        setTimeout(evaluateCompletedPin, 140);
      }
    }
  }

  pinKeys.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.getAttribute('data-key');
      if (k) handlePinInput(k);
    });
  });

  if (vaultLockView) {
    vaultLockView.addEventListener('keydown', (e) => {
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        handlePinInput(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handlePinInput('back');
      }
    });
  }

  if (vaultResetBtn) {
    vaultResetBtn.addEventListener('click', () => {
      if (!resetConfirmArmed) {
        resetConfirmArmed = true;
        vaultResetBtn.textContent = '⚠️ Emin misin? Notun tamamen silinecek (Onaylamak için tekrar dokun)';
        return;
      }
      try {
        localStorage.removeItem(VAULT_HASH_KEY);
        localStorage.removeItem(VAULT_NOTE_KEY);
        localStorage.removeItem(VAULT_TIME_KEY);
      } catch (_) {}
      syncVaultLockScreen();
      if (pinFeedback) pinFeedback.textContent = 'Kasa sıfırlandı. Yeni bir 4 haneli PIN belirleyebilirsin.';
    });
  }

  if (vaultLockBtn) {
    vaultLockBtn.addEventListener('click', () => {
      activeUnlockedPin = null;
      if (vaultTextarea) vaultTextarea.value = '';
      if (vaultOpenView) vaultOpenView.hidden = true;
      if (vaultLockView) vaultLockView.hidden = false;
      syncVaultLockScreen();
    });
  }

  function saveVaultNote() {
    if (!activeUnlockedPin || !vaultTextarea) return;
    const text = vaultTextarea.value;
    const nowStr = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    try {
      if (text.trim().length === 0) {
        localStorage.removeItem(VAULT_NOTE_KEY);
        localStorage.removeItem(VAULT_TIME_KEY);
        if (vaultSavedStatus) vaultSavedStatus.textContent = 'Defter boş olarak güncellendi';
      } else {
        localStorage.setItem(VAULT_NOTE_KEY, encryptNoteLocal(text, activeUnlockedPin));
        localStorage.setItem(VAULT_TIME_KEY, nowStr);
        if (vaultSavedStatus) {
          vaultSavedStatus.textContent = `✓ Kaydedildi (${nowStr}) · Sadece senin cihazında`;
        }
      }
    } catch (_) {
      if (vaultSavedStatus) {
        vaultSavedStatus.textContent = 'Tarayıcı gizli mod kısıtlaması nedeniyle kayıt yapılamadı.';
      }
    }
  }

  if (vaultSaveBtn) {
    vaultSaveBtn.addEventListener('click', saveVaultNote);
  }

  // "Tek Tuşla Yak 🔥" Küle Dönüşme Animasyonu + Tam Silme
  function burnVaultNote() {
    if (!vaultTextarea) return;

    try {
      localStorage.removeItem(VAULT_NOTE_KEY);
      localStorage.removeItem(VAULT_TIME_KEY);
    } catch (_) {}

    vaultTextarea.classList.add('is-burning');

    if (burnCanvas) {
      const rect = burnCanvas.getBoundingClientRect();
      const bCtx = burnCanvas.getContext('2d');
      burnCanvas.width = Math.max(1, Math.floor(rect.width));
      burnCanvas.height = Math.max(1, Math.floor(rect.height));

      const ashes = [];
      for (let i = 0; i < 85; i += 1) {
        ashes.push({
          x: Math.random() * burnCanvas.width,
          y: burnCanvas.height * (0.35 + Math.random() * 0.65),
          vx: (Math.random() - 0.5) * 1.9,
          vy: -(Math.random() * 2.6 + 1.1),
          r: Math.random() * 3.8 + 1.5,
          life: 1,
          ember: Math.random() > 0.38
        });
      }

      const animateBurn = () => {
        if (!bCtx) return;
        bCtx.clearRect(0, 0, burnCanvas.width, burnCanvas.height);
        let alive = 0;

        for (let i = 0; i < ashes.length; i += 1) {
          const a = ashes[i];
          if (a.life <= 0) continue;
          alive += 1;
          a.x += a.vx;
          a.y += a.vy;
          a.life -= 0.022;

          bCtx.beginPath();
          bCtx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
          bCtx.fillStyle = a.ember
            ? `rgba(255, 132, 46, ${Math.max(0, a.life)})`
            : `rgba(148, 152, 166, ${Math.max(0, a.life * 0.8)})`;
          bCtx.fill();
        }

        if (alive > 0) {
          requestAnimationFrame(animateBurn);
        } else {
          bCtx.clearRect(0, 0, burnCanvas.width, burnCanvas.height);
        }
      };

      requestAnimationFrame(animateBurn);
    }

    setTimeout(() => {
      vaultTextarea.value = '';
      vaultTextarea.classList.remove('is-burning');
      if (vaultSavedStatus) {
        vaultSavedStatus.textContent = '🔥 Yazdıkların küle döndü ve cihazından tamamen silindi';
      }
    }, 520);
  }

  if (vaultBurnBtn) {
    vaultBurnBtn.addEventListener('click', burnVaultNote);
  }

  syncVaultLockScreen();
})();
