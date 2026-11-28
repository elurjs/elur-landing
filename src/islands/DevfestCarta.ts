import { html, signal } from "@elurjs/core";

/* Contenido editable de la carta */
const LINEAS = [
  { titulo: "A mi familia", texto: "por hacerme quien soy." },
  { titulo: "A Renzo", texto: "por sus consejos como speaker." },
  { titulo: "A Erasmo Hernández", texto: "por presentarme el IDE Devin para aprender más rápido y apuntar más alto." },
  { titulo: "A GDG Cartagena", texto: "por abrir este espacio y demostrar que aquí se construye tecnología." },
  { titulo: "Y a ustedes", texto: "por elegir un sábado para construir en vez de solo mirar." },
];

const TIEMPOS = { primeraLineaMs: 1200, intervaloLineasMs: 4000, demoraBotonMs: 3500 };

function DevfestCarta() {
  const visibleCount = signal(0);
  const showButton = signal(false);
  const isStarted = signal(false);

  const isBrowser = typeof window !== "undefined" && typeof document !== "undefined";

  /* Estado del efecto de nieve (scope de componente: lo usa el canvas y el botón) */
  let burstEnergy = 0;
  let targetSpeed = 1;
  let currentSpeed = 1;
  let rippleRadius = 0;
  let rippleAlpha = 0;

  const triggerSnowBurst = () => {
    burstEnergy = 1.0;
    targetSpeed = 2.4;
    rippleRadius = 24;
    rippleAlpha = 0.42;
  };
  const resetSnowCalm = () => {
    burstEnergy = 0;
    targetSpeed = 1.0;
    rippleAlpha = 0;
  };

  /* ===== Secuencia temporizada ===== */
  let timers: ReturnType<typeof setTimeout>[] = [];
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  const scheduleFromCurrentState = () => {
    clearTimers();
    if (isStarted.value) return;
    const currentCount = visibleCount.value;
    const totalLines = LINEAS.length;
    if (currentCount < totalLines) {
      const firstWait = currentCount === 0 ? TIEMPOS.primeraLineaMs : TIEMPOS.intervaloLineasMs;
      for (let i = currentCount; i < totalLines; i++) {
        const nextCount = i + 1;
        const delay = firstWait + (i - currentCount) * TIEMPOS.intervaloLineasMs;
        timers.push(setTimeout(() => {
          if (!isStarted.value) visibleCount.value = nextCount;
        }, delay));
      }
      const totalLineWait = firstWait + (totalLines - 1 - currentCount) * TIEMPOS.intervaloLineasMs;
      timers.push(setTimeout(() => {
        if (!isStarted.value) showButton.value = true;
      }, totalLineWait + TIEMPOS.demoraBotonMs));
    } else if (!showButton.value) {
      timers.push(setTimeout(() => {
        if (!isStarted.value) showButton.value = true;
      }, TIEMPOS.demoraBotonMs));
    }
  };

  const triggerFinale = () => {
    if (isStarted.value) return;
    clearTimers();
    visibleCount.value = LINEAS.length;
    showButton.value = true;
    isStarted.value = true;
    triggerSnowBurst();
  };

  const restartSequence = () => {
    clearTimers();
    isStarted.value = false;
    showButton.value = false;
    visibleCount.value = 0;
    resetSnowCalm();
    scheduleFromCurrentState();
  };

  const advanceStep = () => {
    if (isStarted.value) return;
    const count = visibleCount.value;
    if (count < LINEAS.length) {
      visibleCount.value = count + 1;
      scheduleFromCurrentState();
    } else if (!showButton.value) {
      clearTimers();
      showButton.value = true;
    } else {
      triggerFinale();
    }
  };

  const toggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
    } catch {
      /* fullscreen bloqueado en algunos entornos */
    }
  };

  if (isBrowser) {
    /* ===== Canvas de partículas de nieve ===== */
    const setupCanvas = () => {
      const canvas = document.getElementById("carta-canvas") as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      let width = 0;
      let height = 0;
      interface Particle {
        x: number; y: number; r: number; vy: number; vx: number;
        phase: number; sway: number; alpha: number; tint: string;
      }
      let particles: Particle[] = [];

      const createParticle = (randomY: boolean): Particle => {
        const depth = Math.random();
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -12,
          r: 0.7 + depth * 1.9,
          vy: 0.16 + depth * 0.42,
          vx: (Math.random() - 0.5) * 0.16,
          phase: Math.random() * Math.PI * 2,
          sway: 0.15 + Math.random() * 0.35,
          alpha: 0.12 + depth * 0.36,
          tint: Math.random() > 0.35 ? "56, 189, 248" : "94, 234, 212",
        };
      };

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const desired = Math.max(38, Math.min(72, Math.floor((width * height) / 24000)));
        if (particles.length === 0) {
          for (let i = 0; i < desired; i++) particles.push(createParticle(true));
        } else if (particles.length < desired) {
          while (particles.length < desired) particles.push(createParticle(true));
        } else {
          particles.length = desired;
        }
      };

      const animate = () => {
        if (!canvas.isConnected) return; // la isla fue desmontada
        ctx.clearRect(0, 0, width, height);
        currentSpeed += (targetSpeed - currentSpeed) * 0.035;
        burstEnergy = burstEnergy > 0.002 ? burstEnergy * 0.975 : 0;
        if (isStarted.value && burstEnergy < 0.12) targetSpeed = 1.45;

        if (rippleAlpha > 0.004) {
          rippleRadius += 7.5;
          rippleAlpha *= 0.962;
          ctx.beginPath();
          ctx.arc(width * 0.5, height * 0.5, rippleRadius, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(94, 234, 212, " + rippleAlpha.toFixed(4) + ")";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }

        const time = performance.now() * 0.00055;
        for (const p of particles) {
          const swayX = Math.sin(time + p.phase) * p.sway;
          p.y += p.vy * currentSpeed;
          p.x += p.vx + swayX * 0.28;
          if (p.y > height + 14) {
            p.y = -10;
            p.x = Math.random() * width;
          }
          if (p.x < -14) p.x = width + 12;
          if (p.x > width + 14) p.x = -12;
          const glowAlpha = Math.min(0.85, p.alpha + burstEnergy * 0.35);
          const radius = p.r + burstEnergy * 0.6;
          if (p.r > 1.7 || burstEnergy > 0.08) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, radius * 3.1, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(" + p.tint + ", " + (glowAlpha * 0.16).toFixed(4) + ")";
            ctx.fill();
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(" + p.tint + ", " + glowAlpha.toFixed(4) + ")";
          ctx.fill();
        }
        requestAnimationFrame(animate);
      };

      resize();
      window.addEventListener("resize", resize);
      animate();
    };

    /* ===== Atajos de teclado del presentador ===== */
    window.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key;
      if (key === "r" || key === "R") {
        event.preventDefault();
        restartSequence();
      } else if (key === " " || key === "ArrowRight") {
        event.preventDefault();
        advanceStep();
      } else if (key === "f" || key === "F") {
        event.preventDefault();
        toggleFullscreen();
      }
    });

    /* Inicio al montar */
    if (document.readyState === "complete") {
      setupCanvas();
      scheduleFromCurrentState();
    } else {
      window.addEventListener("load", () => {
        setupCanvas();
        scheduleFromCurrentState();
      });
    }
  }

  return html`
    <div class=${() => "carta-wrap" + (isStarted.value ? " is-started" : "")}>
      <div class="carta-glow" aria-hidden="true"></div>
      <canvas id="carta-canvas" class="carta-canvas" aria-hidden="true"></canvas>

      <main class="carta-stage">
        <header class="carta-brand" aria-label="Elur">
          <svg class="carta-snow" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <g stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round">
              <line x1="32" y1="6" x2="32" y2="58" />
              <line x1="9.5" y1="19" x2="54.5" y2="45" />
              <line x1="54.5" y1="19" x2="9.5" y2="45" />
            </g>
            <g stroke="#5EEAD4" stroke-width="2" stroke-linecap="round">
              <polyline points="25.5,13.5 32,20 38.5,13.5" />
              <polyline points="25.5,50.5 32,44 38.5,50.5" />
              <polyline points="12.5,28 21,26 19,17.5" />
              <polyline points="51.5,36 43,38 45,46.5" />
              <polyline points="45,17.5 43,26 51.5,28" />
              <polyline points="19,46.5 21,38 12.5,36" />
            </g>
            <polygon points="32,26 37.2,29 37.2,35 32,38 26.8,35 26.8,29" fill="#38BDF8" opacity="0.92" />
          </svg>
        </header>

        <section class="carta-center">
          <div class="carta-letter">
            <ul class="carta-lines">
              ${LINEAS.map(
                (item, idx) => html`
                  <li class=${() => "carta-line" + (idx < visibleCount.value ? " is-visible" : "")}>
                    <span class="carta-line-title">${item.titulo}</span><span class="carta-line-sep">—</span><span class="carta-line-text">${item.texto}</span>
                  </li>`
              )}
            </ul>
            <div class=${() => "carta-action" + (showButton.value && !isStarted.value ? " is-visible" : "")}>
              <button type="button" class="carta-start" id="carta-start-btn" @click=${triggerFinale}>¿Empezamos?</button>
            </div>
          </div>

          <div class="carta-finale" aria-live="polite">
            <h1 class="carta-headline">Hoy es sábado.</h1>
            <p class="carta-subtitle">Cartagena construye · DevFest 2026</p>
            <nav class="carta-links" aria-label="Enlaces oficiales de Elur">
              <a href="https://elur.dev" target="_blank" rel="noopener noreferrer">elur.dev</a>
              <span class="carta-dot" aria-hidden="true">·</span>
              <a href="https://github.com/elurjs" target="_blank" rel="noopener noreferrer">github.com/elurjs</a>
              <span class="carta-dot" aria-hidden="true">·</span>
              <a href="https://instagram.com/elurjs" target="_blank" rel="noopener noreferrer">@elurjs</a>
            </nav>
          </div>
        </section>

        <footer class="carta-footer">
          <div class="carta-badge"><span>❄</span> corriendo sobre Elur · 0 dependencias</div>
        </footer>
      </main>

      <div class="carta-hint" aria-hidden="true">
        <kbd>Espacio</kbd>/<kbd>→</kbd> avanzar · <kbd>R</kbd> reiniciar · <kbd>F</kbd> pantalla completa
      </div>
    </div>
  `;
}

export default DevfestCarta;
