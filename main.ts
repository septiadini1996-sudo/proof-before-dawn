// Builds the submission output: copies the static game and the
// screenshots, then writes a deterministic dossier of source files.
// Running it twice produces byte-identical output.
import { cpSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL(".", import.meta.url).pathname;
const outDir = process.env.OUTPUT_DIR || "/output";

function listFiles(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...listFiles(full));
    else if (entry.isFile()) found.push(full);
  }
  return found.sort();
}

function firstDeclaration(text: string): string {
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (
      trimmed.startsWith("export ") ||
      trimmed.startsWith("function ") ||
      trimmed.startsWith("const ") ||
      trimmed.startsWith("class ")
    ) {
      return trimmed.slice(0, 120);
    }
  }
  return "";
}

mkdirSync(outDir, { recursive: true });
cpSync(join(root, "game"), join(outDir, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(outDir, "screenshots"), {
  recursive: true,
});

const sourceRoots = ["game", "tools"];
const files = sourceRoots.flatMap((dir) => listFiles(join(root, dir)));
const dossier = {
  title:
    "PROOF BEFORE DAWN - every fault you stamp saves the press run " +
    "before the spoilage stack buries the shop: 24 posters, 288 faults, " +
    "12 fault kinds, 6 poster series, 4 modes",
  entry: "game/index.html",
  files: files.map((full) => {
    const rel = relative(root, full);
    const bytes = statSync(full).size;
    const isText = /\.(js|mjs|ts|css|html|json|md|py)$/.test(rel);
    return {
      path: rel,
      bytes,
      declaration: isText ? firstDeclaration(readFileSync(full, "utf8")) : "",
    };
  }),
  screenshots: listFiles(join(root, "screenshots")).map((full) =>
    relative(root, full)
  ),
};

writeFileSync(join(outDir, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
console.log("dossier written: " + dossier.files.length + " source files");
