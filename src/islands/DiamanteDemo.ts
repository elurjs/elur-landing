import { html, signal } from "@elurjs/core";
import * as E3 from "elur3";
import * as E4 from "@elurjs/core";

interface Row {
  n: number;
  a: unknown;
  b: unknown;
  c: unknown;
  ok: boolean;
}

const isBrowser = typeof window !== "undefined";

function readSig(sig: unknown): unknown {
  if (sig && typeof sig === "object" && "value" in (sig as object)) return (sig as { value: unknown }).value;
  if (typeof sig === "function") return (sig as () => unknown)();
  return sig;
}
function writeSig(sig: unknown, v: unknown) {
  if (sig && typeof sig === "object" && "value" in (sig as object)) {
    (sig as { value: unknown }).value = v;
  } else if (typeof sig === "function") {
    (sig as (x: unknown) => void)(v);
  }
}

/* Construye el grafo diamante con la versión dada y reporta cada ejecución del effect */
function buildDiamond(E: typeof E4, onRow: (row: Omit<Row, "n">) => void) {
  const a = E.signal(1);
  const b = E.computed(() => (readSig(a) as number) * 2);
  const c = E.computed(() => (readSig(a) as number) + 10);
  E.effect(() => {
    const ra = readSig(a) as number;
    const rb = readSig(b) as number;
    const rc = readSig(c) as number;
    onRow({ a: ra, b: rb, c: rc, ok: rb === ra * 2 && rc === ra + 10 });
  });
  return a;
}

function DiamanteDemo() {
  const rows3 = signal<Row[]>([]);
  const rows4 = signal<Row[]>([]);
  const glitch3 = signal(0);
  const glitch4 = signal(0);
  const ready = signal(false);

  let a3: unknown = null;
  let a4: unknown = null;
  let n3 = 0;
  let n4 = 0;

  const setup = () => {
    rows3.value = [];
    rows4.value = [];
    glitch3.value = 0;
    glitch4.value = 0;
    n3 = 0;
    n4 = 0;
    a3 = buildDiamond(E3 as unknown as typeof E4, (r) => {
      n3++;
      if (!r.ok) glitch3.value = glitch3.peek() + 1;
      rows3.value = [...rows3.peek(), { ...r, n: n3 }];
    });
    a4 = buildDiamond(E4, (r) => {
      n4++;
      if (!r.ok) glitch4.value = glitch4.peek() + 1;
      rows4.value = [...rows4.peek(), { ...r, n: n4 }];
    });
  };

  if (isBrowser && !ready.value) {
    ready.value = true;
    setup();
  }

  const write = (times: number) => {
    const baseA3 = (readSig(a3) as number) ?? 1;
    const baseA4 = (readSig(a4) as number) ?? 1;
    for (let i = 1; i <= times; i++) {
      writeSig(a3, baseA3 + i);
      writeSig(a4, baseA4 + i);
    }
  };

  const panel = (
    ver: string,
    rows: typeof rows3,
    glitches: typeof glitch3,
    bad: boolean
  ) => html`
    <section class="dd-panel${bad ? " dd-bad" : ""}">
      <h3>Elur <span class="dd-ver">${ver}</span></h3>
      <div class="dd-log">
        <table>
          <thead><tr><th>#</th><th>a</th><th>b</th><th>c</th><th>estado</th></tr></thead>
          <tbody>
            ${() =>
              rows.value.map(
                (r) => html`
                  <tr class=${r.ok ? "dd-ok" : "dd-glitch"}>
                    <td>${r.n}</td><td>${String(r.a)}</td><td>${String(r.b)}</td><td>${String(r.c)}</td>
                    <td>${r.ok ? "consistente" : "⚠ GLITCH — estado imposible"}</td>
                  </tr>`
              )}
          </tbody>
        </table>
      </div>
      <div class=${() => "dd-verdict " + (glitches.value > 0 ? "dd-vbad" : "dd-vgood")}>
        ${() =>
          glitches.value > 0
            ? `✗ ${glitches.value} estado(s) imposible(s) — el effect vio mezcla de épocas`
            : rows.value.length > 0
              ? `✓ ${rows.value.length} ejecución(es), todas con snapshot consistente`
              : "…"}
      </div>
    </section>
  `;

  return html`
    <div class="dd">
      <div class="dd-diagram">
        <span class="dd-node dd-src">a = signal(1)</span>
        <span class="dd-arrow">⇙ ⇘</span>
        <span class="node-b dd-node dd-b">b = a × 2</span>
        <span class="dd-node dd-c">c = a + 10</span>
        <span class="dd-arrow">⇘ ⇙</span>
        <span class="dd-node dd-fx">effect(a, b, c)</span>
      </div>

      <div class="dd-controls">
        <button type="button" class="dd-btn" @click=${() => write(1)}>▶ a = a + 1 (una escritura)</button>
        <button type="button" class="dd-btn" @click=${() => write(5)}>▶ ×5 escrituras</button>
        <button type="button" class="dd-btn dd-ghost" @click=${setup}>↺ Reiniciar</button>
      </div>

      <div class="dd-grid">
        ${panel("v3.6.2", rows3, glitch3, true)}
        ${panel("v4.0.5", rows4, glitch4, false)}
      </div>

      <p class="dd-note">
        El MISMO código corre en ambos paneles — cada uno con su versión real de <code>@elurjs/core</code> bundeleada en esta página.
        Un estado es consistente solo si <code>b = a×2</code> y <code>c = a+10</code> a la vez.
      </p>
    </div>
  `;
}

export default DiamanteDemo;
