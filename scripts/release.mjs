import { createHash } from "node:crypto";
import {
  copyFileSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { validateResearch } from "./validate-research.mjs";

export const staticFiles = [
  "art/fish.webp",
  "art/land.webp",
  "logo.svg",
  "fonts/DMSans_400Regular.woff",
  "fonts/DMSans_700Bold.woff",
  "fonts/Fraunces_400Regular.woff",
  "fonts/Fraunces_400Regular_Italic.woff",
  "fonts/dm-sans-OFL.txt",
  "fonts/fraunces-OFL.txt",
];
export const dataFiles = ["EcoAIRE_Studies.json", "EcoAIRE_HOCE.csv"];
// Only these files and the validated build are copied for publication.
const sourceFiles = [
  ".gitignore",
  "README.md",
  "METHODOLOGY.pdf",
  "package.json",
  "package-lock.json",
  "index.html",
  "playwright.config.ts",
  "tsconfig.json",
  ...[
    "common.tsx",
    "evidence.tsx",
    "icons.tsx",
    "main.tsx",
    "network.tsx",
    "network.css",
    "research.ts",
    "routes.ts",
    "style.css",
  ].map((x) => "src/" + x),
  ...[
    "finish-build.mjs",
    "publish.sh",
    "release.mjs",
    "research-csv.mjs",
    "standalone.mjs",
    "validate-research.mjs",
    "verify-site.mjs",
  ].map((x) => "scripts/" + x),
  ...[
    "ecoaire-review.spec.ts",
    "explorer.spec.ts",
    "research.test.mjs",
    "release.test.mjs",
    "release.spec.ts",
    "traceability.spec.ts",
  ].map((x) => "tests/" + x),
  ...["comparison", "evidence", "network", "overview"].map(
    (x) => "screenshots/" + x + ".jpg",
  ),
  ...staticFiles.map((x) => "public/" + x),
  ...dataFiles.map((x) => "research/" + x),
];

// Check path components too. Directory symlinks must never lead outside the project.
function regular(path, directory = false) {
  const stat = lstatSync(path);
  if (!(directory ? stat.isDirectory() : stat.isFile()))
    throw Error("Unexpected file type: " + path);
}
function exactDirectory(root, expected, prefix = "") {
  const folder = join(root, prefix);
  regular(folder, true);
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const name = prefix + entry.name;
    if (entry.isDirectory() && expected.some((f) => f.startsWith(name + "/"))) {
      exactDirectory(root, expected, name + "/");
    } else if (!entry.isFile() || !expected.includes(name)) {
      throw Error("Unexpected release entry: " + join(root, name));
    }
  }
  if (!prefix) for (const name of expected) regular(join(root, name));
}

export function preflight(root = ".") {
  const docs = lstatSync(join(root, "docs"), { throwIfNoEntry: false });
  if (docs && !docs.isDirectory()) throw Error("Unsafe docs directory");
  exactDirectory(join(root, "public"), staticFiles);
  regular(join(root, "research"), true);
  const [json, csv] = dataFiles.map((name) => {
    const f = join(root, "research", name);
    regular(f);
    return readFileSync(f, "utf8");
  });
  validateResearch(JSON.parse(json), csv);
}

export const policy = [
  "default-src 'none'",
  "base-uri 'none'",
  "object-src 'none'",
  "form-action 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "connect-src 'none'",
].join("; ");
export const integrity = (data) =>
  "sha384-" + createHash("sha384").update(data).digest("base64");

export function assets(html) {
  const js = html.match(
    /<script type="module" crossorigin src="\.\/(assets\/index-[\w-]+\.js)"/,
  )?.[1];
  const css = html.match(
    /<link rel="stylesheet" crossorigin href="\.\/(assets\/index-[\w-]+\.css)"/,
  )?.[1];
  if (!js || !css) throw Error("Expected one local script and stylesheet");
  return [js, css];
}

export function verifyBuild(root = ".") {
  preflight(root);
  const dir = join(root, "docs");
  regular(join(dir, "index.html"));
  const html = readFileSync(join(dir, "index.html"), "utf8");
  const bundles = assets(html);
  const files = [
    "index.html",
    ".nojekyll",
    ...staticFiles,
    ...bundles,
    ...dataFiles.map((n) => "research/" + n),
  ];
  exactDirectory(dir, files);
  const meta =
    '<meta http-equiv="Content-Security-Policy" content="' + policy + '"';
  if (
    !html.includes(meta) ||
    html.indexOf(meta) > html.search(/<(?:script|link)\b/) ||
    !html.includes('<meta name="referrer" content="no-referrer"') ||
    (html.match(/<script\b/g) ?? []).length !== 1 ||
    (html.match(/<link rel="stylesheet"/g) ?? []).length !== 1
  )
    throw Error("Missing or unexpected browser policy or entry point");
  for (const path of bundles) {
    const digest = integrity(readFileSync(join(dir, path)));
    if (!html.includes('"./' + path + '" integrity="' + digest + '"'))
      throw Error("Bundle integrity mismatch: " + path);
  }
  for (const name of [
    ...staticFiles,
    ...dataFiles.map((x) => "research/" + x),
  ]) {
    const original = name.startsWith("research/")
      ? join(root, name)
      : join(root, "public", name);
    if (!readFileSync(join(dir, name)).equals(readFileSync(original)))
      throw Error("Published file differs from source: " + name);
  }
  return files;
}

export function releaseFiles(root = ".") {
  const files = [
    ...sourceFiles,
    ...verifyBuild(root).map((x) => "docs/" + x),
  ].sort();
  for (const dir of ["src", "screenshots", "scripts", "tests"])
    regular(join(root, dir), true);
  for (const name of files) regular(join(root, name));
  return files;
}

export function stage(target, root = ".") {
  const files = releaseFiles(root);
  mkdirSync(target);
  for (const name of files) {
    const dest = join(target, name);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(join(root, name), dest);
  }
  return files;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const [cmd, arg] = process.argv.slice(2);
  if (cmd === "preflight") preflight();
  else if (cmd === "stage" && arg)
    process.stdout.write(stage(arg).join("\n") + "\n");
  else if (cmd === "check")
    console.log("Verified " + releaseFiles().length + " release files.");
  else throw Error("Expected preflight, check or stage <new directory>");
}
