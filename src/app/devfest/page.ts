import { html } from "@elurjs/core";
import type { PageMetadata } from "@elurjs/kit";
import { island } from "@elurjs/kit";
import DevfestArena from "../../islands/DevfestArena.ts";

export const generateMetadata = (): PageMetadata => ({
  title: "La Arena de Cartagena · DevFest Cartagena 2026 · Elur Universal",
  description:
    "Crea tu app en 10 minutos con Elur Universal + IA y córrela en Web, Linux GTK4 y Android físico. Competencia en vivo del DevFest Cartagena 2026.",
  canonical: "https://www.elur.dev/devfest/",
  robots: "index, follow",
  openGraph: {
    type: "website",
    title: "La Arena de Cartagena · Elur Universal · DevFest 2026",
    description:
      "10 minutos para crear tu app con Elur Universal + IA. La ganadora corre en vivo en Web, Linux GTK4 y Android físico.",
    siteName: "ElurJS",
    url: "https://www.elur.dev/devfest/",
  },
});

export default function DevfestPage() {
  return html`
    <div class="df">
      ${island("DevfestArena", DevfestArena, {}, "load")}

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
    </div>
  `;
}
