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
    </div>
  `;
}
