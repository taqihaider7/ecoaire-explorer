import { useContext, useState, type CSSProperties } from "react";
import {
  Badge,
  Heading,
  Show,
  StudySwitch,
  format,
  stats,
  studies,
  titles,
  type Study,
} from "./common";
import { Icon } from "./icons";

type Row = {
  name: string;
  fraction: number;
  value: string;
  detail: string;
  finding: string;
};
function chartRows(s: Study): Row[] {
  if (s.id === "habit2012") {
    return s.findings
      .filter((f) => f.role !== "context")
      .map((f, i) => ({
        name: ["Unadjusted", "Temperature", "Temperature + area"][i],
        fraction: f.value,
        value: format(f.value),
        detail: stats(f) + " · " + f.summary,
        finding: f.id,
      }));
  }
  const data = s.series;
  if (!data) throw Error("Missing published series");
  if (data.finding === "G4") {
    return data.values.map((r) => {
      if (!("mean" in r)) throw Error("Expected treatment mean");
      return {
        name: r.native_species_derived + " native species",
        fraction: r.mean / 2,
        value: r.mean.toFixed(2) + " g/g",
        detail:
          r.total_species +
          " total species including tilapia · " +
          r.mean.toFixed(2) +
          " g/g mean relative growth",
        finding: data.finding,
      };
    });
  }
  return data.values
    .map((r) => {
      if (!("share" in r)) throw Error("Expected independent contribution");
      return {
        name: r.predictor,
        fraction: r.share / 100,
        value: r.share.toFixed(2) + "%",
        detail:
          r.predictor +
          " · " +
          r.share.toFixed(2) +
          "% of the total independent contribution",
        finding: data.finding,
      };
    })
    .sort((a, b) => b.fraction - a.fraction);
}
const chartCopy = [
  [
    "Tilapia growth over two weeks",
    "Mean growth per gram of initial mass, by number of native species. Every treatment included tilapia.",
    "Figure 6 · Growth",
  ],
  [
    "Species counts across 63 lakes",
    "Correlation (R) of native and introduced salmonid species counts as the authors accounted for lake conditions.",
    "Results · Lake richness",
  ],
  [
    "What explains basin differences?",
    "Each predictor’s share of the total independent contribution in the authors’ model of 597 basins.",
    "Table 2 · Contributions",
  ],
];
function Chart({ i, s }: { i: number; s: Study }) {
  const rows = chartRows(s);
  const [selected, select] = useState(
    i === 1
      ? 2
      : i === 2
        ? rows.findIndex((r) => r.name === "Native species count")
        : 0,
  );
  const show = useContext(Show);
  const current = rows[selected];
  const [heading, description, link] = chartCopy[i];
  const finding = s.findings.find((f) => f.id === current.finding)!;
  return (
    <section className="box panel">
      <div className="label">{s.short_name}</div>
      <h3>{heading}</h3>
      <p>{description}</p>
      <div className="bars" role="group" aria-label="Select a value to inspect">
        {rows.map((r, j) => (
          <button
            key={r.name}
            className="bar"
            onClick={() => select(j)}
            aria-pressed={selected === j}
          >
            <span>{r.name}</span>
            <i style={{ "--pct": r.fraction * 100 + "%" } as CSSProperties} />
            <strong>{r.value}</strong>
          </button>
        ))}
      </div>
      <div className="dataPoint" aria-live="polite">
        {current.detail}
      </div>
      {i === 0 && <p>{s.measurement_notes[2]}</p>}
      {i === 2 && (
        <p>
          These percentages describe relative importance. The separate test of
          biotic resistance in Table 1 shows direction.
        </p>
      )}
      <div className="actions">
        <button className="link" onClick={() => show({ study: s, finding })}>
          {link} <Icon name="book" />
        </button>
      </div>
    </section>
  );
}
export function Evidence({ i }: { i: number }) {
  const s = studies[i],
    show = useContext(Show);
  return (
    <>
      <Heading section="Evidence explorer" title="What did the studies find?">
        Select a chart row to inspect a value. Open a finding for its method and
        exact source.
      </Heading>
      <StudySwitch i={i} evidence />
      <div className="layout">
        <Chart key={s.id} i={i} s={s} />
        <aside className="box panel">
          <div className="label">Findings</div>
          <h3>{titles[i]}</h3>
          <Badge study={s} />
          <div className="space">
            {s.findings.map((f) => (
              <button
                key={f.id}
                className="find"
                onClick={() => show({ study: s, finding: f })}
              >
                <span className="row">
                  <b>{f.label}</b>
                  <Icon name="book" />
                </span>
                <span className="stat">{stats(f)}</span>
              </button>
            ))}
          </div>
        </aside>
      </div>
      <div className="tint space">
        <b>Reading this result</b>
        <p>
          {s.hoce.E.text} {s.limitation}
        </p>
      </div>
    </>
  );
}
