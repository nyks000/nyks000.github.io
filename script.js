/* ==========================================================================
   HELİN'E · KIŞ 2027 & 8 OCAK
   Sohbetteki Gerçek Detaylarla Yazılmış İnteraktif Akış
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. KAR YAĞIŞI & KUTLAMA IŞILTISI CANVAS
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
    const count = viewportW >= 768 ? 52 : 34;
    for (let i = 0; i < count; i += 1) {
      snowflakes.push({
        x: Math.random() * viewportW,
        y: Math.random() * viewportH,
        r: Math.random() * 1.9 + 0.7,
        vy: Math.random() * 0.48 + 0.22,
        vx: (Math.random() - 0.5) * 0.3,
        alpha: Math.random() * 0.4 + 0.16,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function burstCelebration(particleCount = 70) {
    if (!fxCtx) return;
    const palette = ['#f5d293', '#eea972', '#fff3d6', '#eab2bd', '#ffffff'];
    const originX = viewportW * 0.5;
    const originY = viewportH * 0.38;

    for (let i = 0; i < particleCount; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5.8 + 2;
      bursts.push({
        x: originX + (Math.random() - 0.5) * 70,
        y: originY + (Math.random() - 0.5) * 36,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        size: Math.random() * 4.5 + 2.2,
        color: palette[i % palette.length],
        alpha: 1,
        decay: Math.random() * 0.013 + 0.01,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.14
      });
    }
  }

  function renderFxFrame() {
    if (fxCtx && !document.hidden) {
      fxCtx.clearRect(0, 0, viewportW, viewportH);

      for (let i = 0; i < snowflakes.length; i += 1) {
        const f = snowflakes[i];
        f.phase += 0.014;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * 0.2;

        if (f.y > viewportH + 8) {
          f.y = -8;
          f.x = Math.random() * viewportW;
        }
        if (f.x > viewportW + 8) f.x = -8;
        if (f.x < -8) f.x = viewportW + 8;

        fxCtx.beginPath();
        fxCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        fxCtx.fillStyle = `rgba(246, 239, 230, ${f.alpha})`;
        fxCtx.fill();
      }

      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const p = bursts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.1;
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
        fxCtx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size * 0.65);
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
     2. ARKA PLAN MÜZİĞİ: "İHANETTEN GERİ KALAN" (OTOMATİK + İLK DOKUNUŞ + 1-TIK KONTROL)
     ------------------------------------------------------------------------ */
  const bgMusic = document.getElementById('bg-music');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicToggleLabel = document.getElementById('music-toggle-label');

  const DEFAULT_MUSIC_VOL = 0.55;
  let userManuallyPaused = false;
  let fadeTimer = null;

  function syncMusicButtonUI() {
    if (!bgMusic || !musicToggleBtn || !musicToggleLabel) return;
    const isPlaying = !bgMusic.paused && !bgMusic.muted;
    musicToggleBtn.classList.toggle('is-paused', !isPlaying);
    musicToggleBtn.setAttribute('aria-pressed', String(isPlaying));
    musicToggleLabel.textContent = isPlaying ? 'İhanetten Geri Kalan' : 'Müziği Aç';
  }

  function fadeInMusic(targetVol = DEFAULT_MUSIC_VOL) {
    if (!bgMusic) return;
    if (fadeTimer) clearInterval(fadeTimer);
    let vol = Math.min(bgMusic.volume || 0.08, targetVol);
    bgMusic.volume = vol;
    fadeTimer = setInterval(() => {
      if (bgMusic.paused) {
        clearInterval(fadeTimer);
        return;
      }
      vol = Math.min(targetVol, vol + 0.05);
      bgMusic.volume = vol;
      if (vol >= targetVol) {
        clearInterval(fadeTimer);
      }
    }, 90);
  }

  function tryStartBackgroundMusic() {
    if (!bgMusic || userManuallyPaused || !bgMusic.paused) return;
    bgMusic.volume = 0.1;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          fadeInMusic(DEFAULT_MUSIC_VOL);
          syncMusicButtonUI();
          removeFirstGestureListeners();
        })
        .catch(() => {
          // iOS Safari / mobil tarayıcı ilk dokunuşu bekliyorsa sessizce bekle
          syncMusicButtonUI();
        });
    }
  }

  function onFirstUserGesture(e) {
    if (musicToggleBtn && musicToggleBtn.contains(e.target)) return;
    tryStartBackgroundMusic();
  }

  function removeFirstGestureListeners() {
    document.removeEventListener('pointerdown', onFirstUserGesture);
    document.removeEventListener('touchstart', onFirstUserGesture);
    document.removeEventListener('keydown', onFirstUserGesture);
  }

  if (bgMusic) {
    bgMusic.addEventListener('play', syncMusicButtonUI);
    bgMusic.addEventListener('pause', syncMusicButtonUI);

    document.addEventListener('pointerdown', onFirstUserGesture, { passive: true });
    document.addEventListener('touchstart', onFirstUserGesture, { passive: true });
    document.addEventListener('keydown', onFirstUserGesture);

    tryStartBackgroundMusic();
  }

  if (musicToggleBtn && bgMusic) {
    musicToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (bgMusic.paused) {
        userManuallyPaused = false;
        removeFirstGestureListeners();
        bgMusic.volume = DEFAULT_MUSIC_VOL;
        bgMusic.play().then(syncMusicButtonUI).catch(syncMusicButtonUI);
      } else {
        userManuallyPaused = true;
        if (fadeTimer) clearInterval(fadeTimer);
        bgMusic.pause();
        syncMusicButtonUI();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. BÖLÜM 1: GİRİŞ KİLİDİ — 4 SORULUK DOĞRULAMA TESTİ
     ------------------------------------------------------------------------ */
  const QUIZ_QUESTIONS = [
    {
      question: 'Beraber kahvaltı hazırlasak önüne hangisini koyduğum an sofradan kaçarsın?',
      options: [
        {
          label: 'Yumurta ve patates',
          correct: true,
          feedback: 'Biliyorum, ikisini de sevmezsin. Sevmediğin şeyi sofraya koymam.'
        },
        {
          label: 'Sucuk, puding ve fırından taze açma',
          correct: false,
          feedback: 'Dur kız, “sucuk mu puding mi” dediğimde “ikisi de” diyen sensin zaten 😄'
        }
      ]
    },
    {
      question: 'Meyve tabağında tatlı olan her şey serbest ama hangisi kesinlikle yasaklı?',
      options: [
        {
          label: 'Çilek',
          correct: false,
          feedback: 'Tatlı meyveyi seversin sen, yasaklı olan öbürüydü.'
        },
        {
          label: 'Muz',
          correct: true,
          feedback: '“Muz dışında her şey” kuralı geçerli, mutfaktan bile çıkardık.'
        }
      ]
    },
    {
      question: 'Gözlük çerçevesi seçerken hangisini önerirsem anında “hiç sevmem onu” dersin?',
      options: [
        {
          label: 'Küçük, gri şeffaf çerçeve',
          correct: true,
          feedback: 'Tamam tamam, senin seçtiğin büyük çerçeve çok daha güzel oldu.'
        },
        {
          label: 'Kendi seçtiğin belirgin büyük çerçeve',
          correct: false,
          feedback: 'O senin beğendiğindi; gri şeffaf önerdiğimde anında veto etmiştin.'
        }
      ]
    },
    {
      question: 'Soğuktan migrenin tutsa ya da “götüm ağrıyor” desen benden duyacağın ilk cümle ne olur?',
      options: [
        {
          label: 'Geçmiş olsun, biraz uzan',
          correct: false,
          feedback: 'Sadece geçmiş olsun deyip bıraktığımı ne zaman gördün 😄'
        },
        {
          label: 'Bol bol su iç aşkım',
          correct: true,
          feedback: 'Sen dalga geçsen de reçete değişmiyor: su iç aşkım.'
        }
      ]
    }
  ];

  const SESSION_UNLOCK_KEY = 'helin_2027_verified_v2';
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
    quizStepLabel.textContent = `${currentQuizIndex + 1} / ${QUIZ_QUESTIONS.length}`;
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
    } catch (_) {}
    if (gateOverlay) gateOverlay.hidden = true;
    if (sanctuaryMain) sanctuaryMain.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function completeQuizVerification() {
    if (quizView) quizView.hidden = true;
    if (quizSuccess) quizSuccess.hidden = false;
    burstCelebration(85);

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
     3B. KAPI ALTINDAN TEK SEFERLİK ZARF (VAULT ANAHTARLARINA ASLA DOKUNMAZ)
     ------------------------------------------------------------------------ */
  const DOOR_NOTE_READ_KEY = 'helin_door_note_v1_read';
  const doorEnvelopeSection = document.getElementById('door-envelope-section');
  const doorEnvelopeBtn = document.getElementById('door-envelope-btn');
  const doorLetterCard = document.getElementById('door-letter-card');
  const doorDismissBtn = document.getElementById('door-dismiss-btn');

  let doorNoteAlreadyRead = false;
  try {
    doorNoteAlreadyRead = localStorage.getItem(DOOR_NOTE_READ_KEY) === '1';
  } catch (_) {}

  if (doorEnvelopeSection && !doorNoteAlreadyRead) {
    doorEnvelopeSection.hidden = false;
  }

  if (doorEnvelopeBtn && doorLetterCard) {
    doorEnvelopeBtn.addEventListener('click', () => {
      doorEnvelopeBtn.setAttribute('aria-expanded', 'true');
      doorEnvelopeBtn.hidden = true;
      doorLetterCard.hidden = false;
      burstCelebration(36);
    });
  }

  if (doorDismissBtn && doorEnvelopeSection) {
    doorDismissBtn.addEventListener('click', () => {
      try {
        localStorage.setItem(DOOR_NOTE_READ_KEY, '1');
      } catch (_) {}
      doorEnvelopeSection.hidden = true;
    });
  }

  /* ------------------------------------------------------------------------
     4. SAATE DUYARLI EL YAZISI NOTU & LAKAPLAR
     ------------------------------------------------------------------------ */
  const liveRoutineNote = document.getElementById('live-routine-note');

  function updateRoutineNote() {
    if (!liveRoutineNote) return;
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();

    if (mins >= 15 * 60 + 30 && mins <= 16 * 60 + 45) {
      liveRoutineNote.textContent = '15:40 okul çıkışı · formayı çıkarmadan dinlenme saati';
    } else if (mins >= 21 * 60 + 40 && mins <= 22 * 60 + 20) {
      liveRoutineNote.textContent = 'Saat tam Tomurcuk çayı vakti (21:50 – 22:00)';
    } else if (mins >= 22 * 60 + 45 || mins <= 1 * 60 + 30) {
      liveRoutineNote.textContent = 'Gece ders sonrası · göz yormayan sakin köşen';
    } else {
      liveRoutineNote.textContent = 'Konya\'dan Ağrı\'ya sıcak bir kış notu';
    }
  }
  updateRoutineNote();

  const NICKNAME_MEANINGS = {
    firildak:
      'Hem video atıp hem <em>“hadi kış ve yallah, boşadım seni”</em> dedikten biraz sonra <em>“gece rahatsız edicem seni canım benim”</em> diye yazan o tatlı hallerin.',
    cikolata:
      'Ben <em>“Çikolata Prensesi”</em> diye sevdim, sen <em>“Canavarı olmasın o”</em> diye düzelttin. Öğle arasında tost ya da popkek yerine bile çikolata seçen birine ikisi de yakışır.',
    tomurcuk:
      'Saat 21:50 – 22:00 civarı şaşmadan demlenen, kaynamış suyla ağzı kapalı çaydanlığın baş tiryakisi.',
    tekcevap:
      'Mesajda <em>“İyi, Evet, Hmhm, Öyle”</em> yazıp kelime tasarrufu yaparken, saat 23:10\'da sırf <em>“Aşko… Bay”</em> demek için yeniden yazan; seslide ise bülbüle dönen huyun.',
    helinsu:
      '<em>“O kadar çok su içiyorum ki ben”</em> desen de benden ömür boyu su iç tavsiyesi duymaktan kurtulamayacak olan yanın.',
    gulum:
      '<em>“İstemiyorum, Helin yeterli”</em> diye inat ettiğin gece sana ballı sütüm, çilekli turtam, gelinciğim, hatta kürt böreğim diye peş peşe saydırsam da dilime en çok yakışan asıl adın.'
  };

  const nickTabs = document.querySelectorAll('.nick-tab');
  const nicknameMeaningEl = document.getElementById('nickname-meaning');

  nickTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      nickTabs.forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      const key = tab.getAttribute('data-nick');
      if (nicknameMeaningEl && NICKNAME_MEANINGS[key]) {
        nicknameMeaningEl.innerHTML = NICKNAME_MEANINGS[key];
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. BÖLÜM 2: ÇİFTE GERİ SAYIM & KÖY SOBASI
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
    return {
      days: Math.floor(totalSec / 86400),
      hours: Math.floor((totalSec % 86400) / 3600),
      mins: Math.floor((totalSec % 3600) / 60),
      secs: totalSec % 60
    };
  }

  let isBirthdayUnlocked = false;

  function tickCountdowns() {
    const now = Date.now();

    const nyDiff = TARGET_NEW_YEAR - now;
    const nyParts = splitRemaining(nyDiff);
    if (nyEls.d) nyEls.d.textContent = pad2(nyParts.days);
    if (nyEls.h) nyEls.h.textContent = pad2(nyParts.hours);
    if (nyEls.m) nyEls.m.textContent = pad2(nyParts.mins);
    if (nyEls.s) nyEls.s.textContent = pad2(nyParts.secs);
    if (nyDiff <= 0 && nyEls.status) {
      nyEls.status.textContent = 'Mutlu yıllar Fırıldak Hanım; 2027 gönlünden geçen her şeyi getirsin.';
    }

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
        bdayEls.lockLabel.textContent = '8 Ocak geldi — doğum günü notunu açmak için dokun';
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
        burstCelebration(85);
        bdayEls.warning.textContent = 'İyi ki doğdun Fırıldak Hanım (8 Ocak)';
        if (bdayEls.hintBtn) bdayEls.hintBtn.hidden = true;
        if (bdayEls.hintBox) {
          bdayEls.hintBox.hidden = false;
          bdayEls.hintBox.innerHTML =
            'Dışarıdan ne kadar güçlü, inatçı ve kimseye yük olmak istemeyen bir Oğlak gibi dursan da içinin ne kadar şefkat dolu olduğunu, çocukların ve bebeklerin bile bunu hissedip doğrudan kucağına koştuğunu biliyorum. İyi ki doğdun, iyi ki varsın gülüm. Yeni yaşında yüzün hep gülsün, başın hiç ağrımasın.';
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
        ? 'İpucunu gizle'
        : '“Konuşmam bak senle, şimdi söyle” diyorsan küçük bir ipucu gör →';
    });
  }

  /* KÖY SOBASI NOTLARI (Sohbetten Gerçek Anılar) */
  const STOVE_NOTES = [
    'Bana yazacağım diye Ağrı\'nın soğuğunda ellerini cebine sokmuyorsun, sonra ellerin buz kesiyor, arkasından soğuk migrenini tetikliyor. Önce şu sobada ellerini ısıt.',
    'Çaydanlığın ağzı kapalı, kaynamış suyla demlendi. Tatlılık katsın diye serçe parmağını batır da içelim — sen batırınca acı oluyormuş, olsun ben çayı acı severim zaten.',
    'Dershanede kaloriferi yakmaya üşendikleri, “bir de para veriyoruz ağağa” dediğin o 3 saatlik buz gibi denemenin üşümesini bu soba alsın.',
    '-25 derecede Ağrı\'da okullar tatil olduğunda bile kalkıp dershaneye giden o inatçı azmine hayranım.',
    'Babanın arabayla gelmesine yine izin vermeyip kulaklığı takarak karda yavaş yavaş yürüdün değil mi? Geç şöyle en sıcak köşeye.',
    'Tansiyonun düşüp miden bulandığında evdekiler telaş yapmasın diye kimseye söylemeden içtiğin o tuzlu ayran da kenarda hazır.',
    'Busbus\'u sana postalayacaktım ama “babası baksın” dedin; merak etme sobanın yanına yatırdım, üşütmesi geçti.',
    'Anneannemin yaprak sarmasıyla tarhana çorbasına “canım çekti, çok kötüsün” demiştin; konuları bitirip geldiğinde sobanın yanında sözüm olsun.',
    'Fizikçine bile giden genel Snap\'i sadece bana özel attın sanıp sevindiğim günü de sobanın defterine yazdım, unutmadım 😄'
  ];

  const stoveCard = document.getElementById('stove-card');
  const stoveTrigger = document.getElementById('stove-trigger');
  const stoveWoodBtn = document.getElementById('stove-wood-btn');
  const stoveSparks = document.getElementById('stove-sparks');
  const stoveNoteText = document.getElementById('stove-note-text');
  const stoveStatusLine = document.getElementById('stove-status-line');
  const stoveTapCountEl = document.getElementById('stove-tap-count');

  let stoveTaps = 1;
  let noteOrder = [];
  let stokeTimer = null;

  function nextStoveNote() {
    if (noteOrder.length === 0) {
      noteOrder = STOVE_NOTES.map((_, i) => i).filter((i) => i !== 0 || stoveTaps > 2);
      for (let i = noteOrder.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = noteOrder[i];
        noteOrder[i] = noteOrder[j];
        noteOrder[j] = tmp;
      }
    }
    return STOVE_NOTES[noteOrder.pop()];
  }

  function spawnStoveEmbers() {
    if (!stoveSparks) return;
    for (let i = 0; i < 8; i += 1) {
      const spark = document.createElement('span');
      spark.className = 'ember-spark';
      const leftPct = 36 + Math.random() * 28;
      const dx = (Math.random() - 0.5) * 56;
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
      }, 900);
    }

    const chosen = nextStoveNote();
    if (stoveNoteText) {
      stoveNoteText.style.opacity = '0.2';
      setTimeout(() => {
        stoveNoteText.textContent = chosen;
        stoveNoteText.style.opacity = '1';
      }, 130);
    }

    if (stoveTapCountEl) {
      stoveTapCountEl.textContent = `${stoveTaps}. odun`;
    }

    if (stoveStatusLine) {
      if (stoveTaps < 4) {
        stoveStatusLine.textContent = 'Odunlar tutuştu · içerisi ısınmaya başladı';
      } else if (stoveTaps < 8) {
        stoveStatusLine.textContent = 'Soba gürül gürül · Tomurcuk çayı tam deminde';
      } else {
        stoveStatusLine.textContent = 'İçerisi köydeki soba başı kadar sıcak';
      }
    }
  }

  if (stoveTrigger) stoveTrigger.addEventListener('click', stokeVillageStove);
  if (stoveWoodBtn) stoveWoodBtn.addEventListener('click', stokeVillageStove);

  /* ------------------------------------------------------------------------
     6. BÖLÜM 3: 6 FLIP KART
     ------------------------------------------------------------------------ */
  const flipCards = Array.from(document.querySelectorAll('.flip-card'));
  const flipAllBtn = document.getElementById('flip-all-btn');

  function syncFlipAllButton() {
    if (!flipAllBtn) return;
    const allOpen = flipCards.every((c) => c.classList.contains('is-flipped'));
    flipAllBtn.textContent = allOpen ? 'Hepsini kapat' : 'Hepsini çevir';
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
     7. BÖLÜM 4: "ŞU AN HANGİ MODDASIN?" PENCERELERİ
     ------------------------------------------------------------------------ */
  const modeModal = document.getElementById('mode-modal');
  const modeModalBackdrop = document.getElementById('mode-modal-backdrop');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalKicker = document.getElementById('modal-kicker');
  const modalBody = document.getElementById('modal-body');
  const modeButtons = document.querySelectorAll('.mode-card');

  let stressRafId = null;

  function cleanupModalTimers() {
    if (stressRafId) {
      cancelAnimationFrame(stressRafId);
      stressRafId = null;
    }
    if (document.body.classList.contains('sleep-dimmed') && bgMusic && !bgMusic.paused) {
      bgMusic.volume = DEFAULT_MUSIC_VOL;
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
    if (!modeModal || !modalBody || !modalKicker) return;
    cleanupModalTimers();

    if (modeKey === 'math') {
      modalKicker.textContent = 'Soru & deneme molası';
      modalBody.innerHTML = `
        <h3 id="modal-title" class="modal-title">Gerçekten başaracaksın gülüm</h3>
        <p class="modal-copy">
          Şifa'yla gidip aldığın o kol kopması garantili dershane kitapları, 16 kişilik sınıfta kaloriferi yakmadıkları 3 saatlik denemeler, gece geç saatlere kadar Matematik ve Fizik... Bazen kendini yetersiz hissettiğin anlarda bile ne kadar büyük emek verdiğini ben görüyorum.
        </p>
        <p class="modal-copy">
          Tek ricam, <em>“Mat”</em> yazdığında <em>“afiyet olsun”</em> dedim diye masadaki telefondan tek elle yazmaya çalışıp bana yanlışlıkla <strong>“sapık”</strong> yazıp silecek kadar yorma kendini 😄 Altı ayın sonunda bütün bu yorgunluk bitecek, beraber göreceğiz.
        </p>
        <button id="modal-water-btn" class="primary-btn" type="button" style="max-width:100%;">
          Tamam, bir bardak su içip nefes alıyorum
        </button>
      `;

      const waterBtn = document.getElementById('modal-water-btn');
      if (waterBtn) {
        waterBtn.addEventListener('click', () => {
          burstCelebration(50);
          waterBtn.textContent = 'Afiyet bal şifa olsun Helinsu';
        });
      }
    } else if (modeKey === 'hungry') {
      modalKicker.textContent = 'Senin kendi seçtiğin menü';
      modalBody.innerHTML = `
        <h3 id="modal-title" class="modal-title">Çikolata Canavarı İkram Fişi</h3>
        <p class="modal-copy">
          Yine kahvaltıyı pas geçip tek bardak süt ya da yarım Eti Karam'la akşama kadar durduysan, o gün beraber konuştuğumuz menüyü kesiyorum:
        </p>
        <div class="menu-slip">
          <div class="menu-slip-head">
            <span>Helin'in Masası</span>
            <span>No. 0801</span>
          </div>
          <p class="menu-slip-items">
            Fırından taze sıcak açma + aynı anda hem sucuk hem puding + sınırsız Eti Karam + kaynamış suyla ağzı kapalı demlenmiş Tomurcuk çay.
          </p>
          <p class="menu-slip-note">
            Not: Yumurta, patates ve muz bu masaya yaklaşamaz. Tansiyon düşmesine karşı soğuk tuzlu ayran ve konuları bitirdiğinde anneannemin yaprak sarmasıyla tarhana çorbası da sözüm olsun.
          </p>
          <div id="vip-stamp-box" class="menu-slip-stamp" hidden>
            ✓ Sözü verildi, istediğin gün geçerli.
          </div>
        </div>
        <button id="cut-coupon-btn" class="primary-btn" type="button" style="max-width:100%;">
          İkram Fişini Kes
        </button>
      `;

      const cutBtn = document.getElementById('cut-coupon-btn');
      const stampBox = document.getElementById('vip-stamp-box');
      if (cutBtn && stampBox) {
        cutBtn.addEventListener('click', () => {
          stampBox.hidden = false;
          cutBtn.textContent = 'Fiş kesildi · Afiyet bal şifa olsun';
          burstCelebration(65);
        });
      }
    } else if (modeKey === 'angry') {
      modalKicker.textContent = 'Sinir bozucu her şeye karşı';
      modalBody.innerHTML = `
        <h3 id="modal-title" class="modal-title">Birlikte “Ammmmaaaan” Çekelim</h3>
        <p class="modal-copy">
          Ehliyet hocası tilt çıktığında bana <em>“sen de tilt ol, ammmaaannn”</em> diye akıl verip beni de alıştıran sendin. Parmağını aşağıdaki butona <strong>basılı tut</strong>, bar sıfırlanana kadar kafandakileri boşverelim:
        </p>
        <div class="stress-meter-box">
          <div class="stress-meter-top">
            <span>Kafadaki gerginlik</span>
            <span id="stress-pct-label">%100</span>
          </div>
          <div class="stress-track">
            <div id="stress-fill-bar" class="stress-fill" style="width:100%;"></div>
          </div>
          <p id="amaan-live-scream" class="amaan-live-scream">Basılı tut...</p>
        </div>
        <button id="amaan-hold-btn" class="amaan-hold-btn" type="button">
          Basılı Tut ve “Ammmmaaaan” Çek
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
        stressLevel = Math.max(0, stressLevel - 1.2);
        const rounded = Math.ceil(stressLevel);
        if (fillBar) fillBar.style.width = `${stressLevel}%`;
        if (pctLabel) pctLabel.textContent = `%${rounded}`;

        if (liveScream) {
          const mCount = Math.min(8, 2 + Math.floor((100 - stressLevel) / 14));
          const aCount = Math.min(10, 2 + Math.floor((100 - stressLevel) / 11));
          liveScream.textContent = `A${'m'.repeat(mCount)}${'a'.repeat(aCount)}n...`;
        }

        if (stressLevel <= 0) {
          isCleared = true;
          isHolding = false;
          if (holdBtn) {
            holdBtn.classList.remove('is-holding');
            holdBtn.textContent = 'Tekrar sıfırlamak istersen dokun';
          }
          if (pctLabel) pctLabel.textContent = '%0';
          if (liveScream) {
            liveScream.textContent = 'Ammmmaaaan be gülüm, senden kıymetli mi? Değmez.';
          }
          burstCelebration(75);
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
          if (holdBtn) holdBtn.textContent = 'Basılı Tut ve “Ammmmaaaan” Çek';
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
          liveScream.textContent = 'Yarıda bırakma, basılı tut sıfırlansın 😄';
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
      if (bgMusic && !bgMusic.paused) {
        bgMusic.volume = 0.22;
      }
      modalKicker.textContent = 'Saat 23:00 sonrası';
      modalBody.innerHTML = `
        <h3 id="modal-title" class="modal-title">Rahatça uyu gülüm, iyi geceler</h3>
        <p class="modal-copy">
          Bugün de çok yoruldun. Mesaj yazacağım ya da haber vereceğim diye sakın uykundan olma, tek kelime bile yazmana gerek yok.
        </p>
        <p class="modal-copy">
          İstersen her zamanki gibi <em>“arasam, konuşmasak, uyusam sadece”</em> dersin, istersen direkt telefonu kenara koyup yorganı üstüne çekersin. Gözlerini kapat ve rahatça uyu, tatlı rüyalar Fırıldak Hanım.
        </p>
        <button id="sleep-close-action" class="secondary-btn" type="button" style="width:100%;">
          İyi geceler · Ekranı kapatıyorum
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
    }
  });

  /* ------------------------------------------------------------------------
     8. BÖLÜM 5: "BİZİM 2026 ÖZETİ" KAYDIRMALI KARTLAR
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
     9. BÖLÜM 6: "SADECE SENİN KASANDA" (YEREL 4 HANELİ PIN DEFTERİ)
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

  function hashPinLocal(pin) {
    const salted = `FirilDak_08Ocak_${pin}_SobaKey`;
    let h1 = 0x811c9dc5;
    for (let i = 0; i < salted.length; i += 1) {
      h1 ^= salted.charCodeAt(i);
      h1 = Math.imul(h1, 0x01000193);
    }
    return (h1 >>> 0).toString(16).padStart(8, '0');
  }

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
      if (vaultLockTitle) vaultLockTitle.textContent = 'Kasan Kilitli · 4 Haneli Şifreni Gir';
      if (vaultLockDesc) {
        vaultLockDesc.textContent = 'Defterini açmak için kendi belirlediğin 4 haneli PIN kodunu gir.';
      }
      if (vaultResetBtn) {
        vaultResetBtn.hidden = false;
        vaultResetBtn.textContent = 'Şifreyi unuttum (içeriği tamamen silip sıfırla)';
      }
    } else {
      if (vaultLockTitle) vaultLockTitle.textContent = '4 Haneli Şifreni Belirle';
      if (vaultLockDesc) {
        vaultLockDesc.textContent = 'İlk girişin olduğu için sadece senin bileceğin 4 haneli bir PIN seç.';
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
        ? `Son kayıt: ${savedTime} · sadece bu cihazda`
        : 'Henüz kayıtlı not yok';
    }

    if (vaultLockView) vaultLockView.hidden = true;
    if (vaultOpenView) vaultOpenView.hidden = false;
  }

  function evaluateCompletedPin() {
    const existingHash = getStoredPinHash();

    if (!existingHash) {
      if (!setupFirstPin) {
        setupFirstPin = enteredPin;
        enteredPin = '';
        updatePinDotsUI();
        if (vaultLockTitle) vaultLockTitle.textContent = 'Şifreni Onayla';
        if (pinFeedback) pinFeedback.textContent = 'Doğrulamak için aynı 4 haneyi bir kez daha gir.';
        return;
      }

      if (enteredPin === setupFirstPin) {
        try {
          localStorage.setItem(VAULT_HASH_KEY, hashPinLocal(enteredPin));
        } catch (_) {}
        unlockVaultWithPin(enteredPin);
      } else {
        setupFirstPin = null;
        if (vaultLockTitle) vaultLockTitle.textContent = '4 Haneli Şifreni Belirle';
        shakePinError('İki şifre eşleşmedi, baştan belirleyelim.');
      }
      return;
    }

    if (hashPinLocal(enteredPin) === existingHash) {
      unlockVaultWithPin(enteredPin);
    } else {
      shakePinError('Şifre yanlış oldu Fırıldak Hanım, tekrar dene.');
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
        vaultResetBtn.textContent = 'Emin misin? Kayıtlı not tamamen silinecek (onay için tekrar dokun)';
        return;
      }
      try {
        localStorage.removeItem(VAULT_HASH_KEY);
        localStorage.removeItem(VAULT_NOTE_KEY);
        localStorage.removeItem(VAULT_TIME_KEY);
      } catch (_) {}
      syncVaultLockScreen();
      if (pinFeedback) pinFeedback.textContent = 'Kasa sıfırlandı, yeni bir 4 haneli şifre seçebilirsin.';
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
          vaultSavedStatus.textContent = `Kaydedildi (${nowStr}) · sadece bu cihazda`;
        }
      }
    } catch (_) {
      if (vaultSavedStatus) {
        vaultSavedStatus.textContent = 'Gizli sekme kısıtlaması nedeniyle kayıt yapılamadı.';
      }
    }
  }

  if (vaultSaveBtn) {
    vaultSaveBtn.addEventListener('click', saveVaultNote);
  }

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
          vx: (Math.random() - 0.5) * 1.8,
          vy: -(Math.random() * 2.5 + 1.1),
          r: Math.random() * 3.6 + 1.4,
          life: 1,
          ember: Math.random() > 0.4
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
            ? `rgba(238, 132, 54, ${Math.max(0, a.life)})`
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
        vaultSavedStatus.textContent = 'Yazdıkların küle döndü ve cihazdan tamamen silindi';
      }
    }, 520);
  }

  if (vaultBurnBtn) {
    vaultBurnBtn.addEventListener('click', burnVaultNote);
  }

  syncVaultLockScreen();
})();
