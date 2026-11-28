import { html } from "@elurjs/core";
import type { PageMetadata } from "@elurjs/kit";
import { island } from "@elurjs/kit";
import DiamanteDemo from "../../../islands/DiamanteDemo.ts";

export const generateMetadata = (): PageMetadata => ({
  title: "El Problema del Diamante · DevFest Cartagena 2026 · Elur",
  description:
    "Demo en vivo del Problema del Diamante: el mismo código en Elur 3.6.2 (con glitches) vs Elur 4.0.5 (glitch-free).",
  canonical: "https://www.elur.dev/devfest/diamante/",
  robots: "noindex",
});

export default function DevfestDiamantePage() {
  return html`
    <div class="df">
      <main class="df-diamante">
        <span class="df-badge-text">LA GRIETA DE LA v3.6 · DEMO EN VIVO</span>
        <h1 style="margin:12px 0 8px;font-size:clamp(1.7rem,5vw,2.4rem);font-weight:800;letter-spacing:-0.03em;background:linear-gradient(135deg,#FFFFFF 20%,#38BDF8 75%,#5EEAD4 100%);-webkit-background-clip:text;background-clip:text;color:transparent;">
          El Problema del Diamante
        </h1>
        <p class="df-subtitle">
          Un dato, dos caminos, un effect que mira a los tres.
        </p>
        ${island("DiamanteDemo", DiamanteDemo, {}, "load")}
        <p style="margin-top:22px">
          <a class="df-pill" href="/devfest/">← Volver a La Arena</a>
        </p>
      </main>
    </div>
  `;
}
