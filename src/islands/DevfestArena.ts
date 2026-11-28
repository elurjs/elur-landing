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

    ${() => (toast.value ? html`<div class="df-toast show" role="status">${toast.value}</div>` : null)}
  `;
}

export default DevfestArena;
