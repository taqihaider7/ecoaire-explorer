// Bundle the reviewed Pages files as one optional offline preview.
import { readFileSync, writeFileSync } from "node:fs";
import { extname } from "node:path";
import {
  assets,
  dataFiles,
  integrity,
  policy,
  verifyBuild,
} from "./release.mjs";

verifyBuild();
const bytes = (name) => readFileSync("docs/" + name);
const text = (name) => bytes(name).toString("utf8").replace(/\r\n?/g, "\n");
const types = {
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".json": "application/json",
  ".csv": "text/csv;charset=utf-8",
};
function dataUri(name) {
  const mime = types[extname(name)];
  if (!mime || !/^[\w/-]+\.[a-z]+$/.test(name))
    throw Error("Unknown asset " + name);
  return "data:" + mime + ";base64," + bytes(name).toString("base64");
}

let html = text("index.html");
const [jsName, cssName] = assets(html);
let js = text(jsName);
for (const name of ["logo.svg", ...dataFiles.map((f) => "research/" + f)]) {
  const path = "./" + name;
  if (!js.includes(path)) throw Error("Missing offline reference " + path);
  const uri = dataUri(name);
  html = html.replaceAll(path, uri);
  js = js.replaceAll(path, uri);
}
const css = text(cssName).replace(
  /url\(\.\.\/([^)]+)\)/g,
  (_, name) => 'url("' + dataUri(name) + '")',
);
if (/<\/style/i.test(css) || /url\((?!["']data:)/i.test(css))
  throw Error("Unexpected stylesheet content");
js = js.replace(/<\/script/gi, "<\\/script");
const offlinePolicy = [
  "default-src 'none'",
  "base-uri 'none'",
  "object-src 'none'",
  "form-action 'none'",
  "script-src '" + integrity(js) + "'",
  "style-src '" + integrity(css) + "'",
  "img-src data:",
  "font-src data:",
  "connect-src 'none'",
].join("; ");
const licenses = ["dm-sans", "fraunces"]
  .map((name) => text("fonts/" + name + "-OFL.txt"))
  .join("\n");
if (licenses.includes("-->")) throw Error("Unexpected license markup");
html = html
  .replace(policy, offlinePolicy)
  .replace(/<script type="module"[^>]+><\/script>/, "")
  .replace(/<link rel="stylesheet"[^>]+>/, () => "<style>" + css + "</style>")
  .replace(
    "</body>",
    () =>
      '<script type="module">' +
      js +
      "</script>\n<!--\n" +
      licenses +
      "\n-->\n</body>",
  );
const target = process.argv[2] ?? "EcoAIRE_Explorer.html";
writeFileSync(target, html, { flag: "wx" });
console.log("Wrote " + target);
