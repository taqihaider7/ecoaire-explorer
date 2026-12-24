import { asCsv } from "./research-csv.mjs";

const origins = new Set([
  "https://doi.org",
  "https://v2020.hi-knowledge.org",
  "https://www.kmae-journal.org",
  "https://www.academia.edu",
  "https://journals.plos.org",
]);

function checkUrl(raw) {
  const url = new URL(raw);
  if (
    !origins.has(url.origin) ||
    url.protocol !== "https:" ||
    url.username ||
    url.password
  )
    throw Error("Unexpected research URL " + raw);
}

// Navigation and comparison use these stable IDs. Validate the chart joins
// independently of the order of the rows in the source files.
const studyIds = ["gu2014", "habit2012", "leprieur2008"];
const findings = [
  ["G1", "G2", "G3", "G4"],
  ["H1", "H2", "H3", "H4"],
  ["L1", "L2"],
];
const predictorLabels = new Map([
  ["gdp", "Gross domestic product"],
  ["basin", "Basin area"],
  ["urban", "Percentage of urban area"],
  ["population", "Population density"],
  ["altitude", "Altitudinal range"],
  ["L2", "Number of native species"],
  ["productivity", "Net primary productivity"],
]);

function validateChart(s) {
  const series = s.series;
  if (s.id === "habit2012") {
    if (
      series ||
      ["H1", "H2", "H3"].some((id) => {
        const row = s.findings.find((f) => f.id === id);
        return row.statistic !== "R" || row.sample_size !== 63;
      })
    )
      throw Error("Invalid lake analysis references");
    return;
  }
  if (s.id === "gu2014") {
    if (
      series?.finding !== "G4" ||
      series.unit !== "g/g" ||
      series.values.length !== 5 ||
      series.values.some(
        (r) =>
          !Number.isInteger(r.native_species_derived) ||
          r.native_species_derived < 0 ||
          r.native_species_derived > 4 ||
          r.id !== "G4-" + r.native_species_derived ||
          r.total_species !== r.native_species_derived + 1 ||
          !Number.isFinite(r.mean) ||
          !r.locator.includes("Figure 6"),
      )
    )
      throw Error("Invalid growth chart row or parent");
    return;
  }
  if (
    series?.finding ||
    series?.id !== "table-2" ||
    series.unit !== "%" ||
    series.sample_size !== 597 ||
    !series.method?.trim() ||
    series.values.length !== predictorLabels.size
  )
    throw Error("Invalid Table 2 series");
  for (const r of series.values) {
    if (
      !predictorLabels.has(r.id) ||
      r.source_label !== predictorLabels.get(r.id) ||
      !r.locator.includes(
        "Table 2, p. 407, " +
          r.source_label +
          " row, Independent Effect (%) column",
      ) ||
      !Number.isFinite(r.share) ||
      r.share < 0 ||
      r.share > 100
    )
      throw Error("Inconsistent predictor reference for " + r.id);
  }
  const total = series.values.reduce((n, r) => n + r.share, 0);
  if (Math.abs(total - 100) > 0.04) throw Error("Unexpected Table 2 total");
}

export function validateResearch(data, csv) {
  checkUrl(data.network.url);
  checkUrl(data.network.workbook_url);
  const ids = new Set([data.network.id]);
  function register(id) {
    if (!id || ids.has(id)) throw Error("Missing or repeated identifier " + id);
    ids.add(id);
  }
  if (data.studies.length !== studyIds.length)
    throw Error("Expected three publications");
  for (const [i, s] of data.studies.entries()) {
    if (
      s.id !== studyIds[i] ||
      s.findings.length !== findings[i].length ||
      findings[i].some((id) => !s.findings.some((f) => f.id === id))
    )
      throw Error("Unexpected study or finding IDs for " + s.id);
    register(s.id);
    checkUrl(s.doi_url);
    checkUrl(s.full_text);
    if (s.correction) checkUrl(s.correction.url);
    for (const k of "HOCE") {
      if (!s.hoce[k]?.text?.trim() || !s.hoce[k]?.locator?.trim())
        throw Error("Missing " + k + " text or source for " + s.id);
    }
    const primary = s.findings.filter((f) => f.role === "primary");
    if (
      !["supports", "neutral", "contradicts"].includes(s.app_verdict) ||
      primary.length !== 1 ||
      primary[0].interpretation !== s.app_verdict
    )
      throw Error("Invalid focal verdict for " + s.id);
    for (const f of s.findings) {
      register(f.id);
      if (
        !["supports", "neutral", "contradicts", "context"].includes(
          f.interpretation,
        )
      )
        throw Error("Unexpected interpretation for " + f.id);
      if (
        !f.locator?.trim() ||
        !Number.isFinite(f.value) ||
        (f.p_value === null
          ? f.p_operator !== null
          : !Number.isFinite(f.p_value) ||
            f.p_value < 0 ||
            f.p_value > 1 ||
            !["=", "<", ">", "≤", "≥"].includes(f.p_operator))
      )
        throw Error("Incomplete finding " + f.id);
      checkUrl(f.url);
      if (f.url.split("#")[0] !== s.full_text)
        throw Error("Mismatched study source for " + f.id);
    }
    validateChart(s);
    if (!s.series) continue;
    const series = s.series;
    if (series.finding) {
      if (!s.findings.some((f) => f.id === series.finding))
        throw Error("Unknown parent finding " + series.finding);
    } else checkUrl(series.url);
    const rows = new Set();
    for (const r of series.values) {
      if (!r.id || !r.locator?.trim() || rows.has(r.id))
        throw Error("Invalid chart row " + r.id);
      rows.add(r.id);
      // The native-richness share doubles as a contextual network finding.
      if (r.id === "L2") {
        const f = s.findings.find((f) => f.id === r.id);
        if (!f || r.share !== f.value || series.url !== f.url)
          throw Error("Inconsistent native contribution");
      } else register(r.id);
    }
  }
  if (csv !== asCsv(data))
    throw Error("Research exports disagree. Run npm run data:csv and rebuild.");
}
