/* ============================================================
   Midnight Starlight & Golden Lanterns — Interactive Engine
   ============================================================ */

(() => {
  'use strict';

  /* ---------- 1. Interactive Sky Canvas (Stars + Shooting Stars + Fireworks) ---------- */
  const canvas = document.getElementById('skyCanvas');
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let stars = [];
  let shootingStars = [];
  let particles = [];

  function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    initStars();
  }

  function initStars() {
    const count = Math.min(200, Math.floor((width * height) / 7200));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.55 + 0.35,
      baseAlpha: Math.random() * 0.6 + 0.25,
      speed: Math.random() * 0.02 + 0.006,
      phase: Math.random() * Math.PI * 2,
      goldTint: Math.random() > 0.7
    }));
  }

  function spawnShootingStar() {
    if (shootingStars.length > 2) return;
    shootingStars.push({
      x: Math.random() * width * 0.8 + width * 0.1,
      y: Math.random() * height * 0.35,
      vx: -(Math.random() * 6 + 6),
      vy: Math.random() * 3.5 + 2.5,
      len: Math.random() * 80 + 70,
      life: 1
    });
  }

  function launchFirework(x, y, count = 42) {
    const palette = ['#FFF4D2', '#E8C57B', '#F4B961', '#A6C8FF', '#FFFFFF'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
      const speed = Math.random() * 4.2 + 1.4;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: Math.random() * 0.016 + 0.011,
        size: Math.random() * 2.4 + 1.1,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  function animateSky() {
    ctx.clearRect(0, 0, width, height);

    // Twinkling stars
    for (const s of stars) {
      s.phase += s.speed;
      const alpha = s.baseAlpha + Math.sin(s.phase) * 0.28;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.goldTint
        ? `rgba(248, 224, 166, ${Math.max(0.08, alpha)})`
        : `rgba(226, 236, 255, ${Math.max(0.08, alpha)})`;
      ctx.fill();
    }

    // Occasional shooting star
    if (Math.random() < 0.0055) spawnShootingStar();
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      st.x += st.vx;
      st.y += st.vy;
      st.life -= 0.022;
      if (st.life <= 0) {
        shootingStars.splice(i, 1);
        continue;
      }
      const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 8, st.y - st.vy * 8);
      grad.addColorStop(0, `rgba(255, 244, 210, ${st.life})`);
      grad.addColorStop(1, 'rgba(255, 244, 210, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - st.vx * 8, st.y - st.vy * 8);
      ctx.stroke();
    }

    // Firework particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.035; // soft gravity
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(animateSky);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  animateSky();

  // Click anywhere on background to spark fireworks
  document.addEventListener('click', (e) => {
    if (e.target.closest('button, a, .photo-card, .lightbox, .intro-portal')) return;
    launchFirework(e.clientX, e.clientY, 36);
  });

  /* ---------- 2. Gentle Web Audio Music-Box Melody (Zero External Files) ---------- */
  let audioCtx = null;
  let isPlaying = false;
  let melodyTimer = null;
  let noteIdx = 0;

  // Classic Happy Birthday melody notes (Hz) & durations (ms)
  const melody = [
    [261.63, 360], [261.63, 180], [293.66, 520], [261.63, 520], [349.23, 520], [329.63, 950],
    [261.63, 360], [261.63, 180], [293.66, 520], [261.63, 520], [392.00, 520], [349.23, 950],
    [261.63, 360], [261.63, 180], [523.25, 520], [440.00, 520], [349.23, 520], [329.63, 520], [293.66, 850],
    [466.16, 360], [466.16, 180], [440.00, 520], [349.23, 520], [392.00, 520], [349.23, 1100]
  ];

  function playChime(freq, duration = 0.9, vol = 0.065) {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const harmonic = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const hGain = audioCtx.createGain();
    hGain.gain.setValueAtTime(0.18, now);

    osc.connect(gain);
    harmonic.connect(hGain);
    hGain.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.05);
    harmonic.stop(now + duration + 0.05);
  }

  function stepMelody() {
    if (!isPlaying) return;
    const [freq, dur] = melody[noteIdx];
    playChime(freq, 1.15, 0.055);
    noteIdx = (noteIdx + 1) % melody.length;
    melodyTimer = setTimeout(stepMelody, dur);
  }

  const musicToggle = document.getElementById('musicToggle');
  const musicLabel = document.getElementById('musicLabel');

  function setMusicState(on) {
    isPlaying = on;
    musicToggle.classList.toggle('is-playing', on);
    musicLabel.textContent = on ? 'Melody On' : 'Melody Off';
    if (on) {
      clearTimeout(melodyTimer);
      stepMelody();
    } else {
      clearTimeout(melodyTimer);
    }
  }

  musicToggle.addEventListener('click', () => setMusicState(!isPlaying));

  /* ---------- 3. Opening Starlight Portal ---------- */
  const introPortal = document.getElementById('introPortal');
  const enterBtn = document.getElementById('enterBtn');

  enterBtn.addEventListener('click', () => {
    introPortal.classList.add('is-hidden');
    setMusicState(true);
    // Celebratory welcome burst
    setTimeout(() => launchFirework(width * 0.3, height * 0.32, 48), 200);
    setTimeout(() => launchFirework(width * 0.7, height * 0.28, 48), 520);
    setTimeout(() => releaseLantern(), 700);
  });

  document.getElementById('fireworkBtn').addEventListener('click', () => {
    launchFirework(Math.random() * width * 0.6 + width * 0.2, Math.random() * height * 0.4 + height * 0.15, 50);
    playChime(523.25, 0.7, 0.04);
  });

  /* ---------- 4. Interactive Constellation of Wishes ---------- */
  const wishes = [
    {
      title: 'Star I — Endless Light',
      body: 'My Love, you bring a warmth to every day that no star in the sky could ever rival. May your path always be lit with wonder.'
    },
    {
      title: 'Star II — Quiet Joy',
      body: 'May your mornings begin with peace, your afternoons overflow with laughter, and your evenings end feeling deeply cherished.'
    },
    {
      title: 'Star III — Wildest Dreams',
      body: 'Here is to every dream you carry in your heart. May this new year bring them closer than ever before.'
    },
    {
      title: 'Star IV — Timeless Love',
      body: 'Through every season and every mile, my heart is always right beside yours. Thank you for being my favorite part of every day.'
    },
    {
      title: 'Star V — Forever & Always',
      body: 'Happy Birthday, My Love. May the year ahead be your brightest, happiest, and most unforgettable chapter yet.'
    }
  ];

  const starNodes = document.querySelectorAll('.star-node');
  const wishProgress = document.getElementById('wishProgress');
  const wishHeading = document.getElementById('wishHeading');
  const wishBody = document.getElementById('wishBody');
  const litStars = new Set();
  const starNotes = [392.0, 440.0, 493.88, 523.25, 659.25];

  starNodes.forEach((node) => {
    node.addEventListener('click', () => {
      const idx = Number(node.dataset.star);
      litStars.add(idx);

      starNodes.forEach((n) => n.classList.remove('is-active'));
      node.classList.add('is-active', 'is-lit');

      // Light connecting constellation lines when adjacent stars are lit
      for (let e = 0; e < 4; e++) {
        if (litStars.has(e) && litStars.has(e + 1)) {
          document.getElementById(`edge-${e}`).classList.add('is-lit');
        }
      }

      wishProgress.textContent = `${litStars.size} / 5 Stars Illuminated`;
      wishHeading.textContent = wishes[idx].title;
      wishBody.textContent = wishes[idx].body;

      playChime(starNotes[idx], 0.9, 0.05);
      const rect = node.getBoundingClientRect();
      launchFirework(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);

      // Full constellation celebration
      if (litStars.size === 5) {
        wishProgress.textContent = 'Constellation Complete ★';
        for (let i = 0; i < 3; i++) {
          setTimeout(() => {
            launchFirework(width * (0.25 + i * 0.25), height * 0.3, 45);
          }, i * 320);
        }
      }
    });
  });

  /* ---------- 5. Floating Sky Lanterns ---------- */
  const lanternLayer = document.getElementById('lanternLayer');
  const lanternCountEl = document.getElementById('lanternCount');
  let lanternCount = 0;

  function releaseLantern() {
    lanternCount += 1;
    lanternCountEl.textContent = lanternCount;

    const img = document.createElement('img');
    img.src = 'assets/lantern.svg';
    img.alt = '';
    img.className = 'floating-lantern';

    const leftPct = Math.random() * 84 + 8;
    const duration = Math.random() * 6 + 10;
    const scaleWidth = Math.random() * 28 + 44;
    const sway = (Math.random() - 0.5) * 110;

    img.style.left = `${leftPct}%`;
    img.style.width = `${scaleWidth}px`;
    img.style.animationDuration = `${duration}s`;
    img.style.setProperty('--sway', `${sway}px`);

    lanternLayer.appendChild(img);
    setTimeout(() => img.remove(), duration * 1000 + 200);
  }

  document.getElementById('heroLanternBtn').addEventListener('click', () => {
    releaseLantern();
    playChime(587.33, 0.85, 0.045);
  });

  document.getElementById('releaseLanternBtn').addEventListener('click', () => {
    releaseLantern();
    setTimeout(releaseLantern, 420);
    playChime(523.25, 0.9, 0.05);
  });

  document.getElementById('grandFinaleBtn').addEventListener('click', () => {
    for (let i = 0; i < 7; i++) {
      setTimeout(releaseLantern, i * 320);
    }
    for (let j = 0; j < 5; j++) {
      setTimeout(() => {
        launchFirework(Math.random() * width * 0.7 + width * 0.15, Math.random() * height * 0.4 + height * 0.12, 55);
      }, j * 420);
    }
  });

  /* ---------- 6. Photo Gallery Lightbox ---------- */
  const photoCards = Array.from(document.querySelectorAll('.photo-card'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  let currentPhotoIdx = 0;

  function openLightbox(index) {
    currentPhotoIdx = index;
    const img = photoCards[currentPhotoIdx].querySelector('img');
    lightboxImg.src = img.currentSrc || img.src;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  function shiftLightbox(delta) {
    currentPhotoIdx = (currentPhotoIdx + delta + photoCards.length) % photoCards.length;
    const img = photoCards[currentPhotoIdx].querySelector('img');
    lightboxImg.src = img.currentSrc || img.src;
  }

  photoCards.forEach((card, idx) => {
    card.addEventListener('click', () => openLightbox(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrev').addEventListener('click', () => shiftLightbox(-1));
  document.getElementById('lightboxNext').addEventListener('click', () => shiftLightbox(1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') shiftLightbox(-1);
    if (e.key === 'ArrowRight') shiftLightbox(1);
  });

  /* ---------- 7. Scroll Reveal Observer ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
})();
