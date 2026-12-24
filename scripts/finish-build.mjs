import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import {
  assets,
  dataFiles,
  integrity,
  policy,
  verifyBuild,
} from "./release.mjs";

// Vite needs its development styles and WebSocket locally. Lock down the
// production entry point before any asset loads, with no inline allowances.
const path = "docs/index.html";
let html = readFileSync(path, "utf8");
html = html.replace(
  '<meta charset="utf-8" />',
  (tag) =>
    tag +
    '\n    <meta http-equiv="Content-Security-Policy" content="' +
    policy +
    '" />',
);
for (const bundle of assets(html)) {
  const digest = integrity(readFileSync("docs/" + bundle));
  html = html.replace(
    '"./' + bundle + '"',
    (value) => value + ' integrity="' + digest + '"',
  );
}
writeFileSync(path, html);
mkdirSync("docs/research", { recursive: true });
for (const name of dataFiles)
  copyFileSync("research/" + name, "docs/research/" + name);
writeFileSync("docs/.nojekyll", "");
verifyBuild();
