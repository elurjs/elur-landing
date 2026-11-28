import { html } from "@elurjs/core";
import type { PageMetadata } from "@elurjs/kit";
import { island } from "@elurjs/kit";
import DevfestCarta from "../../../islands/DevfestCarta.ts";

export const generateMetadata = (): PageMetadata => ({
  title: "Carta · Elur Universal · DevFest Cartagena 2026",
  description: "La carta de agradecimiento del cierre del taller, corriendo sobre Elur.",
  canonical: "https://www.elur.dev/devfest/carta/",
  robots: "noindex",
});

export default function DevfestCartaPage() {
  return html`${island("DevfestCarta", DevfestCarta, {}, "load")}`;
}
