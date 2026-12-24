import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  rmSync,
  readFileSync,
  writeFileSync,
  symlinkSync,
  unlinkSync,
  appendFileSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  assets,
  preflight,
  releaseFiles,
  stage,
  verifyBuild,
} from "../scripts/release.mjs";
import { verifySite } from "../scripts/verify-site.mjs";
import { validateResearch } from "../scripts/validate-research.mjs";
import { asCsv } from "../scripts/research-csv.mjs";

function copy(t) {
  const temp = mkdtempSync(join(tmpdir(), "ecoaire-check-"));
  t.after(() => rmSync(temp, { force: true, recursive: true }));
  const root = join(temp, "app");
  stage(root);
  return root;
}

test("Unexpected public and output files fail the release check", (t) => {
  const root = copy(t);
  for (const name of [
    "public/notes.txt",
    "docs/research/extra.json",
    "docs/assets/stale.js",
    "docs/.env",
  ]) {
    const path = join(root, name);
    writeFileSync(path, "test");
    assert.throws(() => verifyBuild(root), /Unexpected release entry/);
    unlinkSync(path);
  }
  verifyBuild(root);
});

test("Staging includes only the approved project files, even if other files exist", (t) => {
  const root = copy(t);
  const target = join(root, "copy");
  const extra = [
    "private.txt",
    "research/draft.csv",
    "scripts/notes.txt",
    "src/experiment.ts",
    "tests/test.log",
  ];
  for (const name of extra) writeFileSync(join(root, name), "unpublished");
  assert.deepEqual(stage(target, root), releaseFiles());
  for (const name of extra) assert.equal(existsSync(join(target, name)), false);
});

test(
  "Symlinks cannot substitute for public assets or the output directory",
  { skip: process.platform === "win32" },
  (t) => {
    const root = copy(t);
    const file = join(root, "public/logo.svg");
    unlinkSync(file);
    symlinkSync("../index.html", file);
    assert.throws(() => preflight(root), /Unexpected release entry/);
    const dir = join(root, "docs");
    rmSync(dir, { recursive: true });
    symlinkSync(join(root, "public"), dir);
    assert.throws(() => preflight(root), /Unsafe docs directory/);
  },
);

test("A changed bundle, missing policy or edited download stops publication", (t) => {
  const root = copy(t);
  const index = join(root, "docs/index.html");
  const html = readFileSync(index, "utf8");
  writeFileSync(index, html.replace("Content-Security-Policy", "Changed"));
  assert.throws(() => verifyBuild(root), /browser policy/);
  writeFileSync(index, html);
  for (const name of [...assets(html), "research/EcoAIRE_HOCE.csv"]) {
    const path = join(root, "docs", name);
    const original = readFileSync(path);
    appendFileSync(path, " ");
    assert.throws(
      () => verifyBuild(root),
      /integrity mismatch|differs from source/,
    );
    writeFileSync(path, original);
  }
});

test("Reject cross-paper links, ambiguous charts, invalid probabilities and wrong source rows", () => {
  for (const [edit, reason] of [
    [(s) => (s[0].findings[0].url = s[1].full_text), /Mismatched study source/],
    [(s) => (s[0].series.finding = "G3"), /growth chart/],
    [(s) => (s[0].series.values[1].total_species = 1), /growth chart/],
    [(s) => (s[1].findings[0].statistic = "R²"), /lake analysis/],
    [(s) => (s[1].findings[1].p_value = 1.1), /finding/],
    [
      (s) => (s[2].series.values[1].locator = s[2].series.values[0].locator),
      /predictor reference/,
    ],
    [(s) => s[2].series.values.pop(), /Table 2 series/],
    [(s) => (s[2].series.values[0].share = 33), /Table 2 total/],
    [(s) => (s[2].correction.url = "http://doi.org/example"), /URL/],
    [(s) => (s[2].findings[1].id = "H3"), /finding IDs/],
  ]) {
    const data = JSON.parse(
      readFileSync("research/EcoAIRE_Studies.json", "utf8"),
    );
    edit(data.studies);
    assert.throws(() => validateResearch(data, asCsv(data)), reason);
  }
});

test("Hosted verifier checks the entire project path and rejects stale or missing responses", async () => {
  const base = "https://example.org/ecoaire-explorer/";
  const get = async (url, opts) => {
    assert.ok(url.href.startsWith(base));
    assert.equal(opts.redirect, "error");
    return new Response(
      readFileSync("docs/" + (url.href.slice(base.length) || "index.html")),
    );
  };
  assert.equal(await verifySite(base, get), verifyBuild().length - 1);
  await assert.rejects(
    verifySite(base, (url, opts) =>
      url.href.endsWith(".csv") ? new Response("old") : get(url, opts),
    ),
    /differ.*csv/,
  );
  await assert.rejects(
    verifySite(base, () => new Response(null, { status: 404 })),
    /HTTP 404/,
  );
});
