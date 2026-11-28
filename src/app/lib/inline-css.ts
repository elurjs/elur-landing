import { readFile } from "node:fs/promises";
import { resolve, join } from "node:path";

export async function getInlineCss(): Promise<string> {
  const root = resolve(process.cwd());
  const stylesDir = join(root, "src", "styles");

  const files = [
    "tokens.css",
    "base.css",
    "layout.css",
    "components.css",
    "home.css",
    "prose.css",
    "devfest.css",
  ];

  const parts: string[] = [];
  for (const file of files) {
    try {
      const content = await readFile(join(stylesDir, file), "utf8");
      parts.push(content);
    } catch {
      // Skip missing files
    }
  }

  return minifyCss(parts.join("\n\n"));
}

function minifyCss(css: string): string {
  return css
    // Remove comments
    .replace(/\/\*[\s\S]*?\*\//g, "")
    // Collapse whitespace
    .replace(/\s+/g, " ")
    // Remove spaces around selectors and braces
    .replace(/\s*([{}:;,>~+])\s*/g, "$1")
    // Remove trailing semicolons before }
    .replace(/;}/g, "}")
    // Trim
    .trim();
}
