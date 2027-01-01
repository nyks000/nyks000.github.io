/* ==========================================================================
   İLKNUR'A · BİZİM BERABERLİĞİMİZ
   Giriş Perdesi, Pinhani Müzik Kontrolü, Canlı Sayaç, Altın Kor Canvas,
   5 Soruluk Hafıza Yoklaması, Yarım Kalan Sözler & Beraberlik Kapısı
   (Diğer sayfalara ait hiçbir localStorage anahtarına dokunmaz)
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
    const count = vpW >= 768 ? 38 : 24;
    for (let i = 0; i < count; i += 1) {
      embers.push({
        x: Math.random() * vpW,
        y: Math.random() * vpH,
        r: Math.random() * 1.65 + 0.55,
        vy: -(Math.random() * 0.28 + 0.08),
        vx: (Math.random() - 0.5) * 0.18,
        alpha: Math.random() * 0.3 + 0.09,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function burstGoldSparks(count = 54, cx = vpW * 0.5, cy = vpH * 0.48) {
    if (!sparkCtx) return;
    const colors = ['#f7d6a0', '#e5b576', '#e89c88', '#fff6e6'];
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4.2 + 1.2;
      bursts.push({
        x: cx + (Math.random() - 0.5) * 80,
        y: cy + (Math.random() - 0.5) * 32,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        r: Math.random() * 2.5 + 1.1,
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
        e.phase += 0.013;
        e.y += e.vy;
        e.x += e.vx + Math.sin(e.phase) * 0.16;

        if (e.y < -10) {
          e.y = vpH + 10;
          e.x = Math.random() * vpW;
        }
        if (e.x > vpW + 10) e.x = -10;
        if (e.x < -10) e.x = vpW + 10;

        const glow = e.alpha * (0.72 + 0.28 * Math.sin(e.phase * 1.5));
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
     2. GİRİŞ PERDESİ & MÜZİK KONTROLÜ
     ------------------------------------------------------------------------ */
  const music = document.getElementById('bg-music');
  const musicBtn = document.getElementById('music-toggle-btn');
  const musicLabel = document.getElementById('music-toggle-label');
  const curtain = document.getElementById('curtain-overlay');
  const openBtn = document.getElementById('open-curtain-btn');

  let musicStarted = false;

  function syncMusicUI(playing) {
    if (!musicBtn) return;
    musicBtn.classList.toggle('is-paused', !playing);
    musicBtn.setAttribute('aria-pressed', String(playing));
    if (musicLabel) {
      musicLabel.textContent = playing ? 'Pinhani · Hele Bi Gel' : 'Müzik Kapalı · Aç';
    }
  }

  function startMusic() {
    if (!music) return;
    music.volume = 0.85;
    const p = music.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        musicStarted = true;
        syncMusicUI(true);
      }).catch(() => {
        syncMusicUI(false);
      });
    } else {
      syncMusicUI(!music.paused);
    }
  }

  if (openBtn && curtain) {
    openBtn.addEventListener('click', () => {
      curtain.classList.add('is-parting');
      document.body.classList.remove('curtain-locked');
      setTimeout(() => {
        curtain.hidden = true;
      }, 620);
      startMusic();
      burstGoldSparks(56);
    });
  }

  if (musicBtn && music) {
    musicBtn.addEventListener('click', () => {
      if (music.paused) {
        startMusic();
      } else {
        music.pause();
        syncMusicUI(false);
      }
    });

    music.addEventListener('play', () => syncMusicUI(true));
    music.addEventListener('pause', () => syncMusicUI(false));
  }

  document.addEventListener(
    'pointerdown',
    () => {
      if (!document.body.classList.contains('curtain-locked') && !musicStarted && music && music.paused) {
        startMusic();
      }
    },
    { once: true }
  );

  /* ------------------------------------------------------------------------
     3. CANLI ZAMAN SAYACI (21 Ağustos 2025 · 15:38 TRT)
     ------------------------------------------------------------------------ */
  const originTime = new Date('2025-08-21T15:38:00+03:00').getTime();
  const daysEl = document.getElementById('days-count');
  const hoursEl = document.getElementById('hours-count');
  const minsEl = document.getElementById('mins-count');
  const secsEl = document.getElementById('secs-count');

  function pad(val) {
    return String(Math.max(0, Math.floor(val))).padStart(2, '0');
  }

  function updateElapsed() {
    const diff = Math.max(0, Date.now() - originTime);
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    if (daysEl) daysEl.textContent = String(days);
    if (hoursEl) hoursEl.textContent = pad(hours);
    if (minsEl) minsEl.textContent = pad(mins);
    if (secsEl) secsEl.textContent = pad(secs);
  }

  updateElapsed();
  setInterval(updateElapsed, 1000);

  /* ------------------------------------------------------------------------
     4. YARIM KALAN SÖZLERİMİZ (Bağımsız localStorage Anahtarı)
     ------------------------------------------------------------------------ */
  const STORAGE_KEY = 'ilknur_pact_tasks_v1';
  const checklist = document.getElementById('pact-checklist');
  const pactProgress = document.getElementById('pact-progress');

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveTasks(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Depolama erişimi yoksa sessizce devam et
    }
  }

  if (checklist) {
    const inputs = checklist.querySelectorAll('input[type="checkbox"]');
    const saved = loadTasks();

    const updateCount = () => {
      const checkedCount = Array.from(inputs).filter((item) => item.checked).length;
      if (pactProgress) {
        pactProgress.textContent = `${checkedCount} / ${inputs.length} işaretlendi`;
      }
    };

    inputs.forEach((input) => {
      const key = input.dataset.task;
      if (key && saved[key]) input.checked = true;

      input.addEventListener('change', () => {
        if (key) {
          saved[key] = input.checked;
          saveTasks(saved);
        }
        updateCount();
        if (input.checked) {
          const rect = input.closest('.pact-item')?.getBoundingClientRect();
          if (rect) {
            burstGoldSparks(16, rect.left + 20, rect.top + rect.height * 0.5);
          }
        }
      });
    });

    updateCount();
  }

  /* ------------------------------------------------------------------------
     5. KÜÇÜK BİR HAFIZA YOKLAMASI (5 SORU)
     ------------------------------------------------------------------------ */
  const questions = [
    {
      q: 'Bisküvitli pastanın yanına benim süt dememe karşılık senin cevabın neydi?',
      options: [
        'Türk kahvesi içerim, süt olmaz',
        'Biz her zaman kolacıyız abi ✌🏻✌🏻',
        'Sadece su içerim'
      ],
      answer: 1,
      note: 'O işareti de inadına attın, hâlâ unutmadım.'
    },
    {
      q: 'Günde ortalama ne kadar su içiyorsun?',
      options: [
        'Üç litreye yakın',
        'Çay kahve dahil bir litre',
        'Bir bardak, o da aklıma gelirse'
      ],
      answer: 2,
      note: 'B12 ilacını da su içmeyi de aynı hızda unutuyorsun.'
    },
    {
      q: '“Belki bacağım koptu!” diye aradığımda bana ne demiştin?',
      options: [
        'Ambulansı ara beni arama',
        'Fotoğraf at bir bakayım',
        'Hemen yola çıkıyorum'
      ],
      answer: 0,
      note: 'İşte aradığım netlik; kriz anında 112 varken seni rahatsız etmeyeceğiz.'
    },
    {
      q: 'Kışın okula bile onsuz gitmediğin evlilik şartın neydi?',
      options: [
        'Bordo kaban',
        'Örme patik',
        'Siyah jantlı Mercedes'
      ],
      answer: 1,
      note: '“Örme patik olmadan evlenmem abi” dedin, kayıtlara geçti.'
    },
    {
      q: 'Bir Ocak gecesi konuştuğumuz gibi, bu saatten sonra kime yaslanıyoruz?',
      options: [
        'Plastik çiçekleri sulamaya devam',
        'Dışarıdaki herkese bir şans daha',
        'Dışarıda kimseye güven yok; birbirimize'
      ],
      answer: 2,
      note: 'Plastik çiçeği çöpe attık, gerisi bizim beraberliğimiz.'
    }
  ];

  const quizBody = document.getElementById('quiz-body');
  const quizResult = document.getElementById('quiz-result');
  const quizProgress = document.getElementById('quiz-progress');
  const quizQuestionEl = document.getElementById('quiz-question');
  const quizOptionsEl = document.getElementById('quiz-options');
  const quizFeedbackEl = document.getElementById('quiz-feedback');
  const quizNextBtn = document.getElementById('quiz-next-btn');
  const quizScoreLine = document.getElementById('quiz-score-line');
  const quizVerdict = document.getElementById('quiz-verdict');
  const quizRestartBtn = document.getElementById('quiz-restart-btn');

  let qIdx = 0;
  let score = 0;
  let locked = false;

  function renderQuiz() {
    if (!quizQuestionEl || !quizOptionsEl || !quizProgress) return;
    const item = questions[qIdx];
    locked = false;
    quizProgress.textContent = `${pad(qIdx + 1)} / ${pad(questions.length)}`;
    quizQuestionEl.textContent = item.q;
    quizOptionsEl.innerHTML = '';
    if (quizFeedbackEl) {
      quizFeedbackEl.hidden = true;
      quizFeedbackEl.textContent = '';
    }
    if (quizNextBtn) {
      quizNextBtn.hidden = true;
      quizNextBtn.textContent = qIdx === questions.length - 1 ? 'Sonucu gör →' : 'Sonraki soru →';
    }

    item.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt';
      btn.textContent = opt;
      btn.addEventListener('click', () => selectAnswer(i, btn));
      quizOptionsEl.appendChild(btn);
    });
  }

  function selectAnswer(choice, btn) {
    if (locked) return;
    locked = true;
    const item = questions[qIdx];
    const allBtns = quizOptionsEl.querySelectorAll('.quiz-opt');

    allBtns.forEach((el, i) => {
      el.disabled = true;
      if (i === item.answer) el.classList.add('is-correct');
    });

    if (choice === item.answer) {
      score += 1;
      if (quizFeedbackEl) quizFeedbackEl.textContent = `Biliyorsun tabii. ${item.note}`;
    } else {
      btn.classList.add('is-wrong');
      if (quizFeedbackEl) quizFeedbackEl.textContent = `Ufak bir şaşırma oldu. ${item.note}`;
    }

    if (quizFeedbackEl) quizFeedbackEl.hidden = false;
    if (quizNextBtn) quizNextBtn.hidden = false;
  }

  function finishQuiz() {
    if (!quizBody || !quizResult || !quizScoreLine || !quizVerdict) return;
    quizBody.hidden = true;
    quizResult.hidden = false;
    if (quizProgress) quizProgress.textContent = 'Tamamlandı';
    quizScoreLine.textContent = `${score} / ${questions.length}`;

    if (score === questions.length) {
      quizVerdict.textContent = 'Hiçbirini atlamamışsın. Aradan ne kadar zaman geçerse geçsin, bu beraberliğin hafızası sağlam.';
    } else if (score >= 3) {
      quizVerdict.textContent = 'Gayet yerinde; arada kaçanlar da günde bir bardak sudan ve B12’den sayıldı.';
    } else {
      quizVerdict.textContent = 'Bir bardak su içip gel bence; yoksa kendi cümlelerini bana yeniden okutturacaksın.';
    }
    burstGoldSparks(40);
  }

  if (quizNextBtn) {
    quizNextBtn.addEventListener('click', () => {
      if (qIdx < questions.length - 1) {
        qIdx += 1;
        renderQuiz();
      } else {
        finishQuiz();
      }
    });
  }

  if (quizRestartBtn) {
    quizRestartBtn.addEventListener('click', () => {
      qIdx = 0;
      score = 0;
      if (quizResult) quizResult.hidden = true;
      if (quizBody) quizBody.hidden = false;
      renderQuiz();
    });
  }

  renderQuiz();

  /* ------------------------------------------------------------------------
     6. KAPANIŞ — BERABERLİK KAPISI
     ------------------------------------------------------------------------ */
  const btnTogether = document.getElementById('btn-together');
  const btnTease = document.getElementById('btn-tease');
  const teaseBox = document.getElementById('tease-banter-box');
  const togetherReveal = document.getElementById('together-reveal');

  const teaseLines = [
    'Düşünecek bir şey yok, sanayide arabayı beraber ittireceğiz daha.',
    '500 avro borcun duruyor Microsoft çalışanına, yan butona bas.',
    'Günde bir bardak su içtiğin için kafan karıştı tabii, su iç gel.'
  ];
  let teaseIdx = 0;

  if (btnTease && teaseBox) {
    btnTease.addEventListener('click', () => {
      teaseBox.textContent = teaseLines[teaseIdx % teaseLines.length];
      teaseBox.hidden = false;
      teaseIdx += 1;
    });
  }

  if (btnTogether && togetherReveal) {
    btnTogether.addEventListener('click', () => {
      if (teaseBox) teaseBox.hidden = true;
      togetherReveal.hidden = false;
      btnTogether.textContent = 'Sözümüz Söz · Sırt Sırta Beraberiz';
      const rect = btnTogether.getBoundingClientRect();
      burstGoldSparks(70, rect.left + rect.width * 0.5, rect.top + 10);
      setTimeout(() => burstGoldSparks(42, vpW * 0.3, vpH * 0.5), 220);
      setTimeout(() => burstGoldSparks(42, vpW * 0.7, vpH * 0.5), 420);
    });
  }

  /* ------------------------------------------------------------------------
     7. ÇEVRİLEBİLİR PORTRE KARTI & LIGHTBOX
     ------------------------------------------------------------------------ */
  const flipCard = document.getElementById('ilknur-flip-card');
  const flipFront = document.getElementById('ilknur-flip-front');
  const flipBack = document.getElementById('ilknur-flip-back');
  const flipBtn = document.getElementById('flip-ilknur-btn');

  let isFlipped = false;

  function setFlipped(nextState) {
    if (!flipCard || !flipFront || !flipBack) return;
    isFlipped = nextState;
    flipFront.hidden = isFlipped;
    flipBack.hidden = !isFlipped;
    flipCard.setAttribute('aria-pressed', String(isFlipped));
    if (flipBtn) {
      flipBtn.textContent = isFlipped ? 'Ön Yüzüne Dön' : 'Fotoğrafın Arkasını Çevir';
    }
  }

  if (flipCard) {
    flipCard.addEventListener('click', () => setFlipped(!isFlipped));
    flipCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setFlipped(!isFlipped);
      }
    });
  }

  if (flipBtn) {
    flipBtn.addEventListener('click', () => setFlipped(!isFlipped));
  }

  const lightbox = document.getElementById('photo-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close-btn');
  const lightboxBackdrop = document.getElementById('lightbox-backdrop');
  let lastTrigger = null;

  function openLightbox(src, caption, triggerEl) {
    if (!lightbox || !lightboxImg) return;
    lastTrigger = triggerEl || null;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Arşiv fotoğrafı';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.hidden = false;
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    if (lightboxImg) lightboxImg.src = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
    el.addEventListener('click', () => {
      const src = el.getAttribute('data-lightbox-src');
      const caption = el.getAttribute('data-lightbox-caption') || '';
      if (src) openLightbox(src, caption, el);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });

  /* ------------------------------------------------------------------------
     8. SCROLL REVEAL
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
})();
