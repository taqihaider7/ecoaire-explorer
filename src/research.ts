import research from "../research/EcoAIRE_Studies.json";
export const { studies, network } = research;
export type Study = (typeof studies)[number];
export type Finding = Study["findings"][number];
export const format = (n: number) => n.toFixed(3).replace("-", "−");
export function stats(f: Finding) {
  if (f.statistic === "Independent contribution (%)")
    return "Independent share = " + f.value.toFixed(2) + "%";
  return (
    f.statistic +
    " = " +
    format(f.value) +
    (f.p_value == null ? "" : " · p " + f.p_operator + " " + format(f.p_value))
  );
}

// A table row describes one model predictor. Only the native-richness row is
// also a network finding. A growth mean belongs to an across-treatment test.
export type RowSource =
  | { finding: Finding; treatment?: { detail: string; locator: string } }
  | {
      contribution: {
        label: string;
        value: string;
        locator: string;
        url: string;
        method: string;
        n: number;
      };
    };
export type Row = {
  id: string;
  name: string;
  fraction: number;
  value: string;
  detail: string;
  source: RowSource;
};

const lakeLabels = new Map([
  ["H1", "Unadjusted"],
  ["H2", "Temperature"],
  ["H3", "Temperature + area"],
]);

export function chartRows(s: Study): Row[] {
  const series = s.series;
  if (!series) {
    return Array.from(lakeLabels, ([id, name]) => {
      const f = s.findings.find((f) => f.id === id);
      if (!f) throw Error("Missing lake analysis " + id);
      return {
        id,
        name,
        fraction: f.value,
        value: format(f.value),
        detail: stats(f) + " · " + f.summary,
        source: { finding: f },
      };
    });
  }
  if ("finding" in series && series.finding) {
    const f = s.findings.find((f) => f.id === series.finding);
    if (!f) throw Error("Unknown growth finding");
    return series.values.map((r) => {
      if (!("mean" in r)) throw Error("Expected treatment mean");
      const name = r.native_species_derived + " native species";
      const value = r.mean.toFixed(2) + " g/g";
      const detail =
        name +
        " · " +
        r.total_species +
        " total species including tilapia · " +
        value +
        " mean relative growth";
      return {
        id: r.id,
        name,
        fraction: r.mean / 2,
        value,
        detail,
        source: { finding: f, treatment: { detail, locator: r.locator } },
      };
    });
  }
  if (!series.url || !series.method || !series.sample_size)
    throw Error("Missing contribution source");
  const { url, method, sample_size: n } = series;
  return series.values
    .map((r) => {
      if (!("share" in r)) throw Error("Expected contribution");
      const value = r.share.toFixed(2) + "%";
      return {
        id: r.id,
        name: r.predictor,
        fraction: r.share / 100,
        value,
        detail:
          r.predictor +
          " · " +
          value +
          " of the total independent contribution",
        source: {
          contribution: {
            label: r.source_label,
            value,
            locator: r.locator,
            url,
            method,
            n,
          },
        },
      };
    })
    .sort((a, b) => b.fraction - a.fraction);
}
export const charts = studies.map(chartRows);
