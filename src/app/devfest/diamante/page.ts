import { html } from "@elurjs/core";
import type { PageMetadata } from "@elurjs/kit";

export const generateMetadata = (): PageMetadata => ({
  title: "El Problema del Diamante · DevFest Cartagena 2026 · Elur",
  description: "Demo en vivo del Problema del Diamante: actualizaciones fine-grained sin glitches.",
  canonical: "https://www.elur.dev/devfest/diamante/",
  robots: "noindex",
});

export default function DevfestDiamantePage() {
  return html`
    <div class="df">
      <main class="df-diamante">
        <span class="df-badge-text">DEVFEST CARTAGENA 2026 · DEMO EN VIVO</span>
        <h1 style="margin:12px 0 8px;font-size:clamp(1.7rem,5vw,2.4rem);font-weight:800;letter-spacing:-0.03em;background:linear-gradient(135deg,#FFFFFF 20%,#38BDF8 75%,#5EEAD4 100%);-webkit-background-clip:text;background-clip:text;color:transparent;">
          El Problema del Diamante
        </h1>
        <p class="df-subtitle">
          Demo en construcción — aquí irá la comparación en vivo de actualizaciones sin glitches.
        </p>
        <div class="df-diamante-frame">
          <!-- TODO(deiver): montar aquí la demo del diamante como island -->
          <span>💎 La demo del diamante se montará aquí</span>
        </div>
        <p style="margin-top:22px">
          <a class="df-pill" href="/devfest/">← Volver a La Arena</a>
        </p>
      </main>
    </div>
  `;
}
