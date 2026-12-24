import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { asCsv } from "../scripts/research-csv.mjs";
import { validateResearch } from "../scripts/validate-research.mjs";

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

test("Both exports agree on every H/O/C/E field, finding and workbook reference", () => {
  const csv = readFileSync("research/EcoAIRE_HOCE.csv", "utf8");
  validateResearch(json, csv);
  assert.throws(
    () => validateResearch(json, csv.replace("Gu et al.", "Changed")),
    /exports disagree/,
  );
});

test("Validation catches bad classifications, links, duplicate IDs and stale shares", () => {
  for (const [edit, reason] of [
    [(d) => (d.studies[1].app_verdict = "ambiguous"), /verdict/],
    [
      (d) => (d.studies[2].findings[1].interpretation = "unknown"),
      /interpretation/,
    ],
    [(d) => (d.studies[2].series.url = "https://example.org/"), /URL/],
    [(d) => (d.studies[0].series.values[1].id = "G4-0"), /chart row/],
    [(d) => (d.studies[2].findings[1].value = 43.06), /contribution/],
    [(d) => (d.studies[1].hoce.O.locator = ""), /source/],
  ]) {
    const changed = structuredClone(json);
    edit(changed);
    assert.throws(() => validateResearch(changed, asCsv(changed)), reason);
  }
});

test("The five means cite Figure 6 and the three lake analyses distinguish raw and adjusted sources", () => {
  const series = studies[0].series;
  assert.equal(series.finding, "G4");
  series.values.forEach((v, i) => {
    assert.equal(v.id, "G4-" + i);
    assert.ok(
      v.locator.includes("Figure 6, p. 07p8, " + (i + 1) + " total species"),
    );
    assert.match(v.locator, /Experiment 2 results, p. 07p6/);
  });
  for (const id of ["H1", "H2", "H3"]) {
    const f = studies[1].findings.find((f) => f.id === id);
    assert.match(f.locator, /p. 1157 .*Figure 2c/);
    if (id !== "H1")
      assert.match(
        f.locator,
        /text reports .*Figure 2c shows only the raw data/,
      );
  }
});

test("Each Table 2 value names its own row and the Independent Effect column", () => {
  const { values, sample_size } = studies[2].series;
  assert.equal(sample_size, 597);
  assert.equal(values.length, 7);
  for (const [id, label, share] of [
    ["gdp", "Gross domestic product", 43.06],
    ["basin", "Basin area", 15.08],
    ["urban", "Percentage of urban area", 13.94],
    ["population", "Population density", 13.36],
    ["altitude", "Altitudinal range", 7.11],
    ["L2", "Number of native species", 5.16],
    ["productivity", "Net primary productivity", 2.26],
  ]) {
    const r = values.find((v) => v.id === id);
    assert.deepEqual([r.source_label, r.share], [label, share]);
    assert.equal(
      r.locator,
      "Table 2, p. 407, " + label + " row, Independent Effect (%) column.",
    );
  }
});
