import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const json = JSON.parse(readFileSync("research/EcoAIRE_Studies.json", "utf8"));
const { studies } = json;
const findings = studies.flatMap((s) => s.findings);
test("Selection B includes the three freshwater workbook entries", () => {
  assert.deepEqual(
    studies.map((s) => s.workbook.row),
    [71, 73, 95],
  );
  assert.deepEqual(
    studies.map((s) => s.workbook.expert_label),
    ["Supported", "Questioned", "Questioned"],
  );
  for (const s of studies) {
    assert.equal(s.workbook.habitat, "Freshwater");
    assert.equal(s.findings.filter((f) => f.role === "primary").length, 1);
    for (const k of "HOCE") assert.ok(s.hoce[k].text && s.hoce[k].locator);
    assert.match(s.doi_url, /^https:\/\/doi\.org\/10\./);
  }
});
test("CSV and JSON preserve all ten findings and probability operators", () => {
  const csv = readFileSync("research/EcoAIRE_HOCE.csv", "utf8")
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/);
  const columns = csv.shift().split(",");
  const records = csv.map((line) =>
    Object.fromEntries(
      line
        .split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
        .map((field, j) => [
          columns[j],
          field.replace(/^"|"$/g, "").replaceAll('""', '"'),
        ]),
    ),
  );
  assert.equal(records.length, 10);
  assert.equal(new Set(findings.map((f) => f.id)).size, 10);
  findings.forEach((f, i) => {
    assert.ok(f.locator && new URL(f.url).protocol === "https:");
    for (const k of Object.keys(f))
      assert.equal(records[i][k], String(f[k] ?? ""), f.id + " " + k);
  });
});
test("Native counts exclude tilapia, and means follow Figure 6", () => {
  const gu = studies[0].series.values;
  assert.deepEqual(
    gu.map((v) => v.mean),
    [1.98, 1.02, 0.89, 0.64, 0.38],
  );
  gu.forEach((v, i) => {
    assert.equal(v.native_species_derived, i);
    assert.equal(v.total_species, i + 1);
  });
  assert.equal(findings.find((f) => f.id === "G4").p_operator, "<");
});
test("Regional sensitivity analyses and global model stay distinct", () => {
  assert.deepEqual(
    studies[1].findings.slice(0, 3).map((f) => [f.value, f.p_value]),
    [
      [0.4, 0.001],
      [0.206, 0.105],
      [0.069, 0.589],
    ],
  );
  const [global] = studies[2].findings;
  assert.deepEqual(
    [global.sample_size, global.value, global.p_value],
    [597, -0.034, 0.4],
  );
  const total = studies[2].series.values.reduce((n, r) => n + r.share, 0);
  assert.ok(Math.abs(total - 100) < 0.04);
});
test("Static release supports project paths and ships the canonical data", () => {
  const html = readFileSync("docs/index.html", "utf8");
  for (const [, path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    assert.ok(path.startsWith("./") && existsSync("docs/" + path));
  }
  for (const name of ["EcoAIRE_Studies.json", "EcoAIRE_HOCE.csv"])
    assert.deepEqual(
      readFileSync("docs/research/" + name),
      readFileSync("research/" + name),
    );
  assert.ok(existsSync("docs/.nojekyll"));
});
