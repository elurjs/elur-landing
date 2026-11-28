import { html, signal, computed } from "@elurjs/core";

const PLACEHOLDER = "[ESCRIBE AQUÍ LA APP QUE QUIERES CREAR]";

const SAMPLE_JSON = `{
  "sdui": 1,
  "signals": { "votos": 0 },
  "doc": {
    "root": {
      "type": "column",
      "style": { "padding": 20, "gap": 12, "backgroundColor": "#0F172A" },
      "children": [
        { "type": "text", "text": "Mi App DevFest", "style": { "fontSize": 22, "fontWeight": "bold", "color": "#F8FAFC" } },
        { "type": "text", "text": { "expr": { "concat": [{ "lit": "Votos: " }, { "ref": "votos" }] } }, "style": { "fontSize": 16, "color": "#5EEAD4" } },
        { "type": "button", "text": "+1 Voto", "events": { "press": { "handler": "sumar" } }, "style": { "padding": 12, "backgroundColor": "#0D9488", "color": "#FFFFFF", "borderRadius": 8 } }
      ]
    },
    "handlers": {
      "sumar": { "do": [{ "set": "votos", "value": { "add": [{ "ref": "votos" }, { "lit": 1 }] } }] }
    }
  }
}`;

function buildPrompt1(idea: string): string {
  return `Estoy compitiendo en vivo en el DevFest Cartagena 2026 usando Elur Universal (--template sdui).

MI IDEA DE APP ES: ${idea}

Ejecuta directo, sin explicaciones largas:
1. Lee docs/skills/elur-sdui-mcp y asegúrate de que el gateway SDUI y el cliente web dev estén corriendo en segundo plano.
2. Consulta el catálogo disponible con sdui_catalog.
3. Diseña y publica mi app con sdui_publish (o a2ui_publish): diseño limpio, buen contraste, título creativo con mi nombre y al menos 2 interacciones reactivas reales (signals, botones, filtros, formulario o contador).
4. Valida con sdui_inspect que no haya errores de layout ni de seguridad antes de publicar.
5. Guarda el documento JSON del envelope en ./mi-app-devfest.json para subirlo al escenario si gano, y dame la URL local para abrirla y tomar captura.`;
}

function buildPrompt2(idea: string): string {
  return `Estoy en una competencia en vivo en el DevFest Cartagena sobre Elur Universal (SDUI v1). No puedo instalar paquetes ahora; genera ÚNICAMENTE un bloque JSON válido (sin texto ni markdown extra) con el documento SDUI de mi app para enviarlo al escenario y que corra en Web, Android y Linux.

MI IDEA DE APP ES: ${idea}

Reglas estrictas del contrato Elur SDUI v1:
- Nodos permitidos: column, row, text, button, text-input, slider, switch, scroll-view, image.
- Estilos flexbox L1 en \`style\` (padding, gap, backgroundColor, color, fontSize, fontWeight, borderRadius, alignItems, justifyContent, flexGrow).
- Prohibido JavaScript ejecutable (\`kind: "js"\`). Usa SOLO intents declarativos \`set\` con el AST de expresiones del ejemplo.
- Respeta EXACTAMENTE los nombres de campos del ejemplo de abajo (no inventes \`onPress\` ni \`label\`):

EJEMPLO VÁLIDO DE REFERENCIA:
${SAMPLE_JSON}

Reemplaza el contenido del ejemplo con mi app creativa, con mi nombre en el título y al menos 2 controles reactivos.`;
}

const CHIPS = [
  { label: "Trivia de Cartagena", idea: "Trivia interactiva de Cartagena con puntaje y racha" },
  { label: "Tracker de hábitos", idea: "Tracker de hábitos diarios con progreso reactivo" },
  { label: "Mini juego de memoria", idea: "Mini juego de memoria con contador de intentos" },
];

const LANES = [
  { id: "carril-1", tab: "💻 Carril 1", sub: "Portátil + MCP" },
  { id: "carril-2", tab: "📱 Carril 2", sub: "Solo JSON / Celular" },
  { id: "carril-3", tab: "🙋 Carril 3", sub: "Sin portátil" },
];

function DevfestArena() {
  const idea = signal("");
  const activeLane = signal("carril-1");
  const showAll = signal(false);
  const toast = signal("");
  const copiedKey = signal("");
  const previewExpanded = signal(false);

  const activeIdea = computed(() => {
    const raw = idea.value.trim();
    return raw.length > 0 ? raw : PLACEHOLDER;
  });
  const hasIdea = computed(() => idea.value.trim().length > 0);

  let toastTimer: ReturnType<typeof setTimeout> | null = null;
  let copyTimer: ReturnType<typeof setTimeout> | null = null;

  const showToast = (msg: string) => {
    toast.value = "✓ " + msg;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast.value = ""), 2300);
  };

  const doCopy = (text: string, key: string, toastMsg: string) => {
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      document.body.removeChild(ta);
      return ok;
    };
    const onSuccess = () => {
      copiedKey.value = key;
      showToast(toastMsg);
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => (copiedKey.value = ""), 2000);
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(onSuccess).catch(() => {
        if (fallback()) onSuccess();
        else showToast("Selecciona y copia el texto manualmente");
      });
    } else if (fallback()) {
      onSuccess();
    } else {
      showToast("Selecciona y copia el texto manualmente");
    }
  };

  const copyLabel = (key: string, label: string) => () =>
    copiedKey.value === key ? "✓ ¡Copiado!" : label;
  const copyClass = (key: string, base: string) => () =>
    copiedKey.value === key ? base + " copied" : base;

  const selectLane = (laneId: string) => {
    if (showAll.value) showAll.value = false;
    activeLane.value = laneId;
  };

  const jumpLane = (laneId: string) => {
    selectLane(laneId);
    document.getElementById("df-carriles")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const promptPreview = (buildFn: (idea: string) => string) => () => {
    const full = buildFn(activeIdea.value);
    if (!hasIdea.value) return full;
    const marker = "MI IDEA DE APP ES: ";
    const idx = full.indexOf(marker);
    if (idx === -1) return full;
    const start = idx + marker.length;
    const before = full.slice(0, start);
    const after = full.slice(start + activeIdea.value.length);
    return html`${before}<span class="df-idea-hl">${activeIdea.value}</span>${after}`;
  };

  return html`
    <nav class="df-quicknav" aria-label="Accesos rápidos">
      <div class="df-quicknav-inner">
        <a class="df-pill df-pill-discord" href="https://discord.gg/9JPaPtExsX" target="_blank" rel="noopener noreferrer">💬 Discord</a>
        <button type="button" class="df-pill" @click=${() => jumpLane("carril-1")}>💻 Carril 1</button>
        <button type="button" class="df-pill" @click=${() => jumpLane("carril-2")}>📱 Carril 2</button>
        <button type="button" class="df-pill" @click=${() => jumpLane("carril-3")}>🙋 Sin portátil</button>
        <a class="df-pill" href="#recursos">📦 Recursos</a>
      </div>
    </nav>

    <main class="df-container">
      <header class="df-hero" id="inicio">
                <div class="df-brand-row">
                  <svg class="df-snow" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <g stroke="#38BDF8" stroke-width="3" stroke-linecap="round">
                      <line x1="32" y1="6" x2="32" y2="58" />
                      <line x1="9.5" y1="19" x2="54.5" y2="45" />
                      <line x1="54.5" y1="19" x2="9.5" y2="45" />
                    </g>
                    <g stroke="#5EEAD4" stroke-width="2.4" stroke-linecap="round">
                      <polyline points="25,13 32,20 39,13" />
                      <polyline points="25,51 32,44 39,51" />
                      <polyline points="12,28 21,26 19,17" />
                      <polyline points="52,36 43,38 45,47" />
                      <polyline points="45,17 43,26 52,28" />
                      <polyline points="19,47 21,38 12,36" />
                    </g>
                    <polygon points="32,25 38,28.5 38,35.5 32,39 26,35.5 26,28.5" fill="#38BDF8" />
                  </svg>
                  <span class="df-dots" aria-hidden="true">
                    <span class="df-dot" style="background:#4285F4"></span>
                    <span class="df-dot" style="background:#EA4335"></span>
                    <span class="df-dot" style="background:#FBBC04"></span>
                    <span class="df-dot" style="background:#34A853"></span>
                  </span>
                  <span class="df-badge-text">DEVFEST CARTAGENA 2026 · SALÓN 1</span>
                </div>
      
                <h1>La Arena de Cartagena</h1>
                <p class="df-subtitle">
                  10 minutos para crear tu app con <strong>Elur Universal + IA</strong>. La ganadora corre en vivo en
                  <strong>Web, Linux GTK4 y Android físico</strong>.
                </p>
      
                <div class="df-prize" role="note">
                  <span>🎁</span>
                  <div>
                    <strong>Premio por aplausómetro:</strong> Cuenta de OpenCode ($10 USD) + tu app corriendo en vivo en 3 sistemas operativos.
                  </div>
                </div>
      
                <a class="df-cta-discord" href="https://discord.gg/9JPaPtExsX" target="_blank" rel="noopener noreferrer">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                  </svg>
                  <span>Entrar a Discord y subir tu app →</span>
                </a>
      
                <p class="df-cta-helper">
                  Aterrizas directo en <code>#competencia-devfest</code> · Reglas: <strong>Carril 1</strong> (captura + JSON) ·
                  <strong>Carril 2</strong> (JSON + 1 frase) · ¿Dudas? <code>#soporte-devfest</code>
                </p>
              </header>


    <section class="df-card df-idea-card" aria-label="Personalizador de idea">
      <div class="df-idea-label">
        <label for="df-idea-input">💡 Opcional: escribe tu idea aquí y se inyecta automáticamente en los prompts</label>
        <span class=${() => "df-idea-status" + (hasIdea.value ? " visible" : "")}>✓ Aplicada a ambos prompts</span>
      </div>
      <div class="df-input-wrap">
        <input
          id="df-idea-input"
          class="df-idea-input"
          type="text"
          autocomplete="off"
          placeholder="Ej: Trivia de Cartagena, juego de reflejos, control de gastos..."
          value=${() => idea.value}
          @input=${(e: Event) => (idea.value = (e.target as HTMLInputElement).value)}
        />
        <button
          class=${() => "df-clear-btn" + (hasIdea.value ? " visible" : "")}
          type="button"
          aria-label="Limpiar idea"
          @click=${() => (idea.value = "")}
        >✕</button>
      </div>
      <div class="df-chips" role="group" aria-label="Ideas sugeridas">
        ${CHIPS.map(
          (chip) => html`
            <button
              type="button"
              class=${() => "df-chip" + (idea.value === chip.idea ? " active" : "")}
              @click=${() => {
                idea.value = chip.idea;
                showToast("Idea inyectada en ambos prompts");
              }}
            >
              ${chip.label}
            </button>`
        )}
      </div>
    </section>

    <section id="df-carriles" class=${() => "df-lanes" + (showAll.value ? " show-all" : "")} aria-label="Carriles de participación">
      <div class="df-lanes-header">
        <h2 class="df-section-title">Elige tu carril y arranca</h2>
        <button
          type="button"
          class=${() => "df-viewall" + (showAll.value ? " active" : "")}
          aria-pressed=${() => (showAll.value ? "true" : "false")}
          @click=${() => (showAll.value = !showAll.value)}
        >
          ${() => (showAll.value ? "Vista por pestañas" : "Ver los 3 carriles")}
        </button>
      </div>

      <div class="df-tabs" role="tablist" aria-label="Carriles de la competencia">
        ${LANES.map(
          (lane) => html`
            <button
              type="button"
              class="df-tab"
              role="tab"
              aria-selected=${() => (activeLane.value === lane.id ? "true" : "false")}
              @click=${() => selectLane(lane.id)}
            >
              ${lane.tab}<br />${lane.sub}
            </button>`
        )}
      </div>

      <article class=${() => "df-card df-panel" + (activeLane.value === "carril-1" ? " active" : "")} role="tabpanel">
        <span class="df-lane-badge">Requiere Node.js 20+ · OpenCode, Antigravity, Cursor o Claude Code</span>
        <h3 class="df-lane-title">💻 Carril 1 · Portátil + Agente MCP</h3>

        <div class="df-step">
          <h4 class="df-step-h">1. Crea el proyecto (Comando recomendado)</h4>
          <div class="df-cmd-box">
            <code class="df-cmd">npx @elurjs/universal create devfest --template sdui</code>
            <button
              type="button"
              class=${copyClass("cmd-npx", "df-btn-copy compact")}
              @click=${() => doCopy("npx @elurjs/universal create devfest --template sdui", "cmd-npx", "Comando npx copiado")}
            >
              ${copyLabel("cmd-npx", "📋 Copiar")}
            </button>
          </div>
          <div class="df-alt-cmd">
            <span>¿Usas Bun? <code>bunx @elurjs/universal create devfest --template sdui</code></span>
            <button
              type="button"
              class=${copyClass("cmd-bunx", "df-btn-copy subtle")}
              @click=${() => doCopy("bunx @elurjs/universal create devfest --template sdui", "cmd-bunx", "Comando bunx copiado")}
            >
              ${copyLabel("cmd-bunx", "Copiar bunx")}
            </button>
          </div>
        </div>

        <div class="df-step">
          <h4 class="df-step-h">2. Pega este prompt en tu agente IA</h4>
          <button
            type="button"
            class=${copyClass("prompt-1", "df-btn-copy full")}
            @click=${() => doCopy(buildPrompt1(activeIdea.value), "prompt-1", "Prompt Carril 1 (MCP) copiado")}
          >
            ${copyLabel("prompt-1", "📋 Copiar Prompt Carril 1 (MCP)")}
          </button>
          <div class="df-preview" aria-label="Vista previa Prompt Carril 1">${promptPreview(buildPrompt1)}</div>
        </div>

        <div class="df-step">
          <h4 class="df-step-h">3. Sube tu entrega a #competencia-devfest</h4>
          <ul class="df-checklist">
            <li><span class="df-check">✓</span><span><strong>Captura de pantalla</strong> de tu app corriendo en el navegador.</span></li>
            <li><span class="df-check">✓</span><span>Archivo <code>./mi-app-devfest.json</code> para correrla en los 3 SOs si ganas.</span></li>
          </ul>
          <a class="df-btn-secondary" href="https://discord.gg/9JPaPtExsX" target="_blank" rel="noopener noreferrer">
            Subir entrega en #competencia-devfest →
          </a>
        </div>
      </article>

      <article class=${() => "df-card df-panel" + (activeLane.value === "carril-2" ? " active" : "")} role="tabpanel">
        <span class="df-lane-badge ice">Cero terminal · Funciona en 60 segundos desde el navegador o celular</span>
        <h3 class="df-lane-title">📱 Carril 2 · Solo JSON / Wi-Fi lento / Celular</h3>

        <div class="df-step">
          <h4 class="df-step-h">1. Copia el Prompt Solo-JSON (incluye contrato válido)</h4>
          <button
            type="button"
            class=${copyClass("prompt-2", "df-btn-copy full")}
            @click=${() => doCopy(buildPrompt2(activeIdea.value), "prompt-2", "Prompt Carril 2 (Solo JSON) copiado")}
          >
            ${copyLabel("prompt-2", "📋 Copiar Prompt Carril 2 (Solo JSON)")}
          </button>
          <div class=${() => "df-preview" + (previewExpanded.value ? " expanded" : "")} aria-label="Vista previa Prompt Carril 2">${promptPreview(buildPrompt2)}</div>
          <button type="button" class="df-toggle-preview" @click=${() => (previewExpanded.value = !previewExpanded.value)}>
            ${() => (previewExpanded.value ? "Contraer vista previa ↑" : "Ver prompt completo ↓")}
          </button>
        </div>

        <div class="df-step">
          <h4 class="df-step-h">2. Pégalo en tu IA favorita</h4>
          <div class="df-ai-pills">
            <a class="df-ai-pill" href="https://gemini.google.com" target="_blank" rel="noopener noreferrer">✦ Gemini</a>
            <a class="df-ai-pill" href="https://chatgpt.com" target="_blank" rel="noopener noreferrer">◈ ChatGPT</a>
            <a class="df-ai-pill" href="https://claude.ai" target="_blank" rel="noopener noreferrer">✳ Claude</a>
          </div>
        </div>

        <div class="df-step">
          <h4 class="df-step-h">3. Sube el JSON + 1 frase a #competencia-devfest</h4>
          <ul class="df-checklist">
            <li><span class="df-check">✓</span><span>Pega el <strong>bloque JSON</strong> (o súbelo como archivo <code>.json</code>).</span></li>
            <li><span class="df-check">✓</span><span>Escribe <strong>una frase</strong> describiendo qué hace tu app. <strong>No necesitas captura local</strong>: aquí arriba la podemos correr al vuelo en los 3 SOs.</span></li>
          </ul>
          <a class="df-btn-secondary" href="https://discord.gg/9JPaPtExsX" target="_blank" rel="noopener noreferrer">
            Subir JSON + frase a #competencia-devfest →
          </a>
        </div>
      </article>

      <article class=${() => "df-card df-panel" + (activeLane.value === "carril-3" ? " active" : "")} role="tabpanel">
        <span class="df-lane-badge">Participa desde tu asiento · Cero código requerido</span>
        <h3 class="df-lane-title">🙋 Carril 3 · ¿Viniste sin portátil?</h3>

        <div class="df-option">
          <h4>1. Haz dupla en tu mesa</h4>
          <p>Únete a alguien con portátil en tu mesa para diseñar juntos la idea, probar interacciones y competir por la cuenta de OpenCode ($10 USD).</p>
        </div>

        <div class="df-option">
          <h4>2. Dirige mis 3 plataformas en vivo</h4>
          <p>Durante el reloj de 10 minutos, el público sin portátil propone ideas en voz alta y las construimos en vivo en <strong>Web, Linux GTK4 y Android físico</strong> frente a todo el salón.</p>
        </div>

        <a class="df-btn-secondary" href="https://discord.gg/9JPaPtExsX" target="_blank" rel="noopener noreferrer">
          Únete a Discord para votar y recibir @Fundador DevFest 26 →
        </a>
      </article>
    </section>

      <section id="recursos" class="df-resources" aria-label="Recursos del taller">
                <h2 class="df-section-title">Recursos del taller</h2>
                <div class="df-grid3">
                  <a class="df-resource" href="/devfest/diamante/">
                    <div>
                      <span class="df-resource-tag">DEMO · EN VIVO</span>
                      <h3>El Problema del Diamante</h3>
                      <p>Demo en vivo del Problema del Diamante: actualizaciones sin glitches.</p>
                    </div>
                    <span class="df-resource-action">↗ Abrir demo</span>
                  </a>
      
                  <a class="df-resource" href="/devfest/carta/">
                    <div>
                      <span class="df-resource-tag">CARTA · ELUR CORE</span>
                      <h3>La carta de cierre</h3>
                      <p>La carta de agradecimiento del cierre corriendo sobre el mismo Elur.</p>
                    </div>
                    <span class="df-resource-action">↗ Abrir carta</span>
                  </a>
      
                  <a class="df-resource" href="https://github.com/elurjs/elur-universal-framework/tree/main/spec" target="_blank" rel="noopener noreferrer">
                    <div>
                      <span class="df-resource-tag">SPEC · v6.1</span>
                      <h3>Arquitectura abierta</h3>
                      <p>Contrato formal IR v10, Display List ABI 11 y capa de seguridad SDUI/A2UI.</p>
                    </div>
                    <span class="df-resource-action">↗ Abrir spec</span>
                  </a>
                </div>
              </section>

      <section class="df-card df-community" aria-label="Comunidad Fundadora">
                <h2 class="df-section-title">❄️ Explora y aporta · Comunidad Fundadora</h2>
                <p class="df-community-quote">
                  <strong>Hoy es sábado. Cartagena construye.</strong> Web, Android, Linux y Windows ya son Open Source (Apache-2.0);
                  ahora vamos por <strong>iOS</strong> y nuevos módulos nativos.
                </p>
      
                <div class="df-links-grid">
                  <a class="df-link-tile" href="https://github.com/elurjs" target="_blank" rel="noopener noreferrer">
                    <div>
                      <span class="df-link-title">⭐ GitHub · github.com/elurjs</span>
                      <span class="df-link-sub">Deja tu estrella y mira los good first issues (incluido el spike de iOS)</span>
                    </div>
                    <span class="df-link-arrow">↗</span>
                  </a>
      
                  <a class="df-link-tile" href="https://discord.gg/9JPaPtExsX" target="_blank" rel="noopener noreferrer">
                    <div>
                      <span class="df-link-title">💬 Discord · Comunidad Fundadora</span>
                      <span class="df-link-sub">Entregas de La Arena, soporte y sábados de construcción</span>
                    </div>
                    <span class="df-link-arrow">↗</span>
                  </a>
      
                  <a class="df-link-tile" href="https://elur.dev" target="_blank" rel="noopener noreferrer">
                    <div>
                      <span class="df-link-title">🌐 Documentación · elur.dev</span>
                      <span class="df-link-sub">Guías de inicio rápido, señales, SDUI y MCP</span>
                    </div>
                    <span class="df-link-arrow">↗</span>
                  </a>
      
                  <a class="df-link-tile" href="https://instagram.com/deivervazquez" target="_blank" rel="noopener noreferrer">
                    <div>
                      <span class="df-link-title">📲 Instagram · @deivervazquez</span>
                      <span class="df-link-sub">Conecta con Deiver Vásquez y comparte tu foto del taller</span>
                    </div>
                    <span class="df-link-arrow">↗</span>
                  </a>
                </div>
              </section>

      <footer class="df-footer">
                <p><strong>Deiver Vásquez</strong> · Creador de Elur · Desarrollador en Siigo · DevFest Cartagena 2026 (Universidad del Sinú · Salón 1)</p>
                <p>Licencia Apache-2.0 (@elurjs/universal) · MIT (@elurjs/core)</p>
              </footer>
    </main>

    ${() => (toast.value ? html`<div class="df-toast show" role="status">${toast.value}</div>` : null)}
  `;
}

export default DevfestArena;
