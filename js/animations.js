/* =====================================================================
   SMARTFIX ANIMATIONS
   1. 4 Custom Animated Civic Diorama SVGs (Sketch 1)
   2. Ambient Futuristic Particle Mesh Background Canvas
   3. Rotating Quotations on Cleanliness Controller (Sketch 2)
   ===================================================================== */
(function () {
  /* ---------- 1. Custom Animated SVG Scenes (Splash) ---------- */
  function renderSplashScenes() {
    const truckEl = document.getElementById('scene-truck');
    const broomEl = document.getElementById('scene-broom');
    const tapEl = document.getElementById('scene-tap');
    const lightEl = document.getElementById('scene-light');

    if (truckEl) {
      truckEl.innerHTML = `
        <svg viewBox="0 0 260 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="roadG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
            <linearGradient id="cabG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#22d3ee"/><stop offset="100%" stop-color="#0284c7"/>
            </linearGradient>
            <linearGradient id="bedG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#d97706"/>
            </linearGradient>
          </defs>
          <!-- Road surface -->
          <rect x="0" y="138" width="260" height="52" fill="url(#roadG)"/>
          <line x1="12" y1="164" x2="248" y2="164" stroke="#94a3b8" stroke-width="2" stroke-dasharray="16 12" opacity="0.35"/>

          <!-- Pothole crater + soil filling up -->
          <ellipse cx="64" cy="146" rx="34" ry="12" fill="#090d16" stroke="#475569" stroke-width="2"/>
          <g class="pothole-fill">
            <ellipse cx="64" cy="145" rx="30" ry="10" fill="#a16207"/>
            <ellipse cx="64" cy="143" rx="22" ry="6" fill="#ca8a04"/>
          </g>

          <!-- Falling soil/gravel particles -->
          <g>
            <circle class="soil-drop" cx="100" cy="102" r="4.5" fill="#d97706"/>
            <circle class="soil-drop d2" cx="94" cy="106" r="3.8" fill="#a16207"/>
            <circle class="soil-drop d3" cx="104" cy="108" r="3.5" fill="#f59e0b"/>
            <circle class="soil-drop d4" cx="90" cy="102" r="3.2" fill="#b45309"/>
          </g>

          <!-- Truck rig -->
          <g class="truck-body-bob">
            <!-- Dump bed (tilts back to pour soil left) -->
            <g class="truck-bed">
              <path d="M104 72 H178 V116 H96 L104 72 Z" fill="url(#bedG)" stroke="#fef3c7" stroke-opacity="0.35" stroke-width="1.5"/>
              <path d="M108 72 L132 58 L158 64 L172 72 Z" fill="#92400e"/>
              <line x1="126" y1="74" x2="126" y2="114" stroke="#92400e" stroke-width="2" opacity="0.55"/>
              <line x1="152" y1="74" x2="152" y2="114" stroke="#92400e" stroke-width="2" opacity="0.55"/>
            </g>

            <!-- Chassis -->
            <rect x="108" y="116" width="112" height="11" rx="4" fill="#475569"/>
            <!-- Cab -->
            <path d="M180 84 H210 L226 104 V120 H180 V84 Z" fill="url(#cabG)" stroke="#e0f2fe" stroke-opacity="0.4" stroke-width="1.5"/>
            <path d="M187 90 H207 L218 103 H187 V90 Z" fill="#0f172a" opacity="0.78"/>
            <!-- Headlight -->
            <rect x="223" y="110" width="5" height="6" rx="1.5" fill="#fef08a"/>
            <!-- Wheels -->
            <circle cx="132" cy="132" r="14" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>
            <circle cx="132" cy="132" r="5" fill="#22d3ee"/>
            <circle cx="204" cy="132" r="14" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>
            <circle cx="204" cy="132" r="5" fill="#22d3ee"/>
          </g>

          <!-- Subtle beacon light -->
          <circle cx="195" cy="80" r="4" fill="#fbbf24"/>
          <circle cx="195" cy="80" r="9" fill="#fbbf24" opacity="0.25"/>
        </svg>`;
    }

    if (broomEl) {
      broomEl.innerHTML = `
        <svg viewBox="0 0 260 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#0b1322"/>
            </linearGradient>
            <linearGradient id="bristleG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#059669"/>
            </linearGradient>
          </defs>
          <rect x="0" y="140" width="260" height="50" fill="url(#floorG)"/>
          <line x1="0" y1="140" x2="260" y2="140" stroke="#10b981" stroke-opacity="0.35" stroke-width="2"/>

          <!-- Scattered dirt pieces swept to right -->
          <g>
            <rect class="dirt-piece" x="122" y="132" width="11" height="9" rx="3" fill="#94a3b8"/>
            <circle class="dirt-piece dp2" cx="144" cy="137" r="6" fill="#64748b"/>
            <rect class="dirt-piece dp3" x="158" y="130" width="12" height="10" rx="2" fill="#f59e0b" opacity="0.8"/>
            <circle class="dirt-piece dp4" cx="176" cy="138" r="5" fill="#78716c"/>
          </g>

          <!-- Cleanliness sparkles emerging -->
          <g class="clean-sparkle">
            <path d="M74 114 L77 122 L85 125 L77 128 L74 136 L71 128 L63 125 L71 122 Z" fill="#6ee7b7"/>
          </g>
          <g class="clean-sparkle sp2">
            <path d="M54 96 L56 102 L62 104 L56 106 L54 112 L52 106 L46 104 L52 102 Z" fill="#22d3ee"/>
          </g>

          <!-- Animated Broomstick -->
          <g class="broom-rig">
            <line x1="94" y1="24" x2="112" y2="108" stroke="#f59e0b" stroke-width="8" stroke-linecap="round"/>
            <line x1="94" y1="24" x2="112" y2="108" stroke="#fde68a" stroke-width="2.5" stroke-linecap="round" opacity="0.5"/>
            <!-- Collar -->
            <rect x="97" y="102" width="32" height="11" rx="4" transform="rotate(-12 97 102)" fill="#22d3ee"/>
            <!-- Bristles -->
            <path d="M98 112 L130 105 L142 142 L94 146 Z" fill="url(#bristleG)"/>
            <line x1="106" y1="112" x2="104" y2="145" stroke="#064e3b" stroke-width="2"/>
            <line x1="115" y1="110" x2="116" y2="144" stroke="#064e3b" stroke-width="2"/>
            <line x1="124" y1="108" x2="128" y2="143" stroke="#064e3b" stroke-width="2"/>
          </g>

          <!-- Eco bin silhouette -->
          <g opacity="0.75">
            <rect x="206" y="104" width="34" height="38" rx="4" fill="#065f46" stroke="#34d399" stroke-width="1.5"/>
            <rect x="202" y="99" width="42" height="7" rx="3" fill="#10b981"/>
          </g>
        </svg>`;
    }

    if (tapEl) {
      tapEl.innerHTML = `
        <svg viewBox="0 0 260 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="pipeG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#64748b"/>
            </linearGradient>
          </defs>
          <!-- Floor / Puddle base -->
          <rect x="0" y="142" width="260" height="48" fill="#0f172a"/>
          <ellipse cx="144" cy="150" rx="52" ry="12" fill="#0284c7" opacity="0.4"/>
          <ellipse class="water-ripple" cx="144" cy="150" rx="22" ry="6" stroke="#22d3ee" stroke-width="2"/>
          <ellipse class="water-ripple wr2" cx="144" cy="150" rx="22" ry="6" stroke="#67e8f9" stroke-width="1.5"/>

          <!-- Pipe & Tap -->
          <rect x="44" y="64" width="102" height="22" rx="6" fill="url(#pipeG)"/>
          <rect x="34" y="54" width="18" height="42" rx="4" fill="#475569"/>
          <rect x="130" y="64" width="28" height="36" rx="7" fill="url(#pipeG)"/>
          <rect x="135" y="98" width="18" height="6" rx="2" fill="#334155"/>

          <!-- Valve handle -->
          <g class="wrench-turn">
            <rect x="108" y="42" width="44" height="8" rx="4" fill="#22d3ee"/>
            <rect x="126" y="48" width="8" height="18" rx="2" fill="#94a3b8"/>
          </g>

          <!-- Dripping droplets -->
          <path class="water-drop" d="M144 102 C137 115 151 115 144 102 Z" fill="#22d3ee"/>
          <path class="water-drop wd2" d="M144 102 C137 115 151 115 144 102 Z" fill="#38bdf8"/>
          <path class="water-drop wd3" d="M144 102 C137 115 151 115 144 102 Z" fill="#7dd3fc"/>

          <!-- Floating Wrench fix badge -->
          <circle cx="204" cy="64" r="22" fill="#06b6d4" fill-opacity="0.16" stroke="#22d3ee" stroke-width="1.5"/>
          <path d="M198 70 L210 58 M208 55 a5 5 0 0 1 6 6 l-2-2-3 3 2 2 a5 5 0 0 1-6-6" stroke="#67e8f9" stroke-width="2" stroke-linecap="round"/>
        </svg>`;
    }

    if (lightEl) {
      lightEl.innerHTML = `
        <svg viewBox="0 0 260 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="beamG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fef08a" stop-opacity="0.65"/>
              <stop offset="100%" stop-color="#fde047" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <!-- Night Ground -->
          <rect x="0" y="146" width="260" height="44" fill="#0f172a"/>
          <!-- Stars -->
          <circle cx="42" cy="34" r="1.8" fill="#cbd5e1" opacity="0.7"/>
          <circle cx="195" cy="28" r="1.6" fill="#cbd5e1" opacity="0.6"/>
          <circle cx="228" cy="62" r="1.8" fill="#a5b4fc" opacity="0.75"/>

          <!-- Pole -->
          <rect x="74" y="38" width="12" height="114" rx="4" fill="#64748b"/>
          <rect x="64" y="144" width="32" height="9" rx="3" fill="#475569"/>
          <!-- Curved Arm -->
          <path d="M80 46 Q120 20 166 48" stroke="#94a3b8" stroke-width="8" stroke-linecap="round"/>
          <!-- Lamp Housing -->
          <ellipse cx="168" cy="54" rx="22" ry="9" fill="#334155" stroke="#94a3b8" stroke-width="1.5"/>

          <!-- Light Cone Glow -->
          <polygon class="lamp-cone" points="148,58 188,58 232,148 104,148" fill="url(#beamG)"/>
          <ellipse class="lamp-cone" cx="168" cy="150" rx="58" ry="10" fill="#fde047" opacity="0.28"/>

          <!-- Bulb -->
          <ellipse class="lamp-bulb" cx="168" cy="60" rx="10" ry="6" fill="#fef08a"/>

          <!-- Floating glowing motes -->
          <circle class="light-mote" cx="152" cy="96" r="2.5" fill="#fef08a"/>
          <circle class="light-mote lm2" cx="186" cy="112" r="2" fill="#fde68a"/>
        </svg>`;
    }
  }

  /* ---------- 2. Ambient Particle Canvas ---------- */
  function startAmbientCanvas() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0;
    const count = 42;
    const particles = [];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    function initParticles() {
      particles.length = 0;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.9 + 0.8,
          hue: i % 3 === 0 ? '#22d3ee' : i % 3 === 1 ? '#10b981' : '#818cf8'
        });
      }
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.hue;
        ctx.globalAlpha = 0.55;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = '#38bdf8';
            ctx.globalAlpha = (1 - dist / 130) * 0.12;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(tick);
    }

    resize();
    initParticles();
    window.addEventListener('resize', resize);
    tick();
  }

  /* ---------- 3. Quotations on Cleanliness Carousel (Sketch 2) ---------- */
  const QUOTES = [
    {
      text: '“Sanitation is more important than political independence — a clean village builds a healthy, proud generation.”',
      author: '— Inspired by Mahatma Gandhi'
    },
    {
      text: '“Cleanliness is not just a habit; it is the first signature of a smart, caring, and future-ready community.”',
      author: '— SmartFix Civic Charter'
    },
    {
      text: '“When every citizen raises a voice for a broken road or dripping tap, progress stops waiting and starts happening.”',
      author: '— Village Development Vision'
    },
    {
      text: '“A nation’s greatness shines brightest in the cleanliness of its smallest lanes and brightest streetlights.”',
      author: '— Inspired by Dr. A.P.J. Abdul Kalam'
    }
  ];

  function initQuoteCarousel() {
    const stage = document.getElementById('quote-stage');
    const textEl = document.getElementById('quote-text');
    const authorEl = document.getElementById('quote-author');
    const dotsWrap = document.getElementById('quote-dots');
    const prevBtn = document.getElementById('quote-prev');
    const nextBtn = document.getElementById('quote-next');
    if (!stage || !textEl || !dotsWrap) return;

    let idx = 0;
    let timer = null;

    dotsWrap.innerHTML = QUOTES.map(
      (_, i) => `<button type="button" class="quote-dot ${i === 0 ? 'active' : ''}" aria-label="Show quote ${i + 1}"></button>`
    ).join('');

    const dots = Array.from(dotsWrap.querySelectorAll('.quote-dot'));

    function show(nextIdx) {
      idx = (nextIdx + QUOTES.length) % QUOTES.length;
      stage.classList.add('fading');
      setTimeout(() => {
        textEl.textContent = QUOTES[idx].text;
        authorEl.textContent = QUOTES[idx].author;
        dots.forEach((d, i) => d.classList.toggle('active', i === idx));
        stage.classList.remove('fading');
      }, 220);
    }

    function restart() {
      clearInterval(timer);
      timer = setInterval(() => show(idx + 1), 5200);
    }

    dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); restart(); }));
    if (prevBtn) prevBtn.addEventListener('click', () => { show(idx - 1); restart(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { show(idx + 1); restart(); });

    stage.addEventListener('mouseenter', () => clearInterval(timer));
    stage.addEventListener('mouseleave', restart);
    restart();
  }

  window.SmartFixAnimations = {
    renderSplashScenes,
    startAmbientCanvas,
    initQuoteCarousel
  };
})();
