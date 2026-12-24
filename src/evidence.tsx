import { useContext, useEffect, useRef, type CSSProperties } from "react";
import {
  Badge,
  Heading,
  Show,
  StudySwitch,
  stats,
  studies,
  titles,
} from "./common";
import { charts } from "./research";
import { studyLink } from "./routes";
import { Icon } from "./icons";

const chartCopy = [
  [
    "Tilapia growth over two weeks",
    "Mean growth per gram of initial mass, by number of native species. Every treatment included tilapia.",
    "Figure 6 · Growth",
  ],
  [
    "Species counts across 63 lakes",
    "Correlation (R) between native fish richness and introduced salmonid richness in the same lakes, before and after adjustment.",
    "Results · Lake richness",
  ],
  [
    "What explains basin differences?",
    "Each predictor’s share of the total independent contribution in the authors’ model of 597 basins.",
    "Table 2 · Contributions",
  ],
];

export function Evidence({ i, selection }: { i: number; selection?: string }) {
  const s = studies[i],
    show = useContext(Show);
  const rows = charts[i];
  const [heading, description, link] = chartCopy[i];
  const selected = selection ?? ["G4-0", "H3", "L2"][i];
  const current = rows.find((r) => r.id === selected);
  const finding = s.findings.find((f) => f.id === selected);
  // Some network findings have no corresponding bar. Keep the requested
  // statistic above the related chart and leave that chart unselected.
  const standalone = !current && finding;
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    // Following the Table 1 link can insert the result above the viewport.
    if (
      standalone &&
      panel.current &&
      panel.current.getBoundingClientRect().top < 0
    ) {
      panel.current.scrollIntoView({ block: "start" });
      panel.current.focus({ preventScroll: true });
    }
  }, [standalone]);
  return (
    <>
      <Heading section="Evidence explorer" title="What did the studies find?">
        Select a bar to see its value and source. Each selection has its own
        link.
      </Heading>
      <StudySwitch i={i} selection={selection} evidence />
      {standalone && (
        <section
          ref={panel}
          tabIndex={-1}
          className="tint selected-finding"
          aria-live="polite"
        >
          <div className="label">
            {s.short_name} · {finding.id} · Selected finding
          </div>
          <h2>{finding.label}</h2>
          <b>{stats(finding)}</b>
          <p>{finding.summary}</p>
          <button className="link" onClick={() => show({ study: s, finding })}>
            Inspect source <Icon name="book" />
          </button>
        </section>
      )}
      <div className="layout">
        <section className="box panel">
          <div className="label">
            {s.short_name}
            {standalone && " · Related chart"}
          </div>
          <h2>{heading}</h2>
          <p>{description}</p>
          <div
            className="bars"
            role="group"
            aria-label="Select a value to inspect"
          >
            {rows.map((r) => (
              <button
                key={r.id}
                className="bar"
                onClick={() => {
                  location.hash = studyLink("Evidence", i, r.id);
                }}
                aria-pressed={current?.id === r.id}
              >
                <span>{r.name}</span>
                <i
                  style={{ "--pct": r.fraction * 100 + "%" } as CSSProperties}
                />
                <strong>{r.value}</strong>
              </button>
            ))}
          </div>
          <div className="dataPoint" aria-live="polite">
            {current?.detail ?? "Select a bar to inspect its source."}
          </div>
          {i === 0 && <p>{s.measurement_notes[2]}</p>}
          {i === 1 && (
            <p>
              Figure 2c shows the raw counts. The Results text gives the two
              adjusted correlations.
            </p>
          )}
          {i === 2 && (
            <p>
              These shares have no direction. The{" "}
              <a className="link" href={studyLink("Evidence", i, "L1")}>
                Table 1 test
              </a>{" "}
              asks whether richer basins had fewer established non-native
              species.
            </p>
          )}
          {current && (
            <div className="actions">
              <button
                className="link"
                onClick={() => show({ study: s, ...current.source })}
              >
                {link} <Icon name="book" />
              </button>
            </div>
          )}
        </section>
        <aside className="box panel">
          <div className="label">Findings</div>
          <h2>{titles[i]}</h2>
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
        <b>Reading this study</b>
        <p>
          {s.hoce.E.text} {s.limitation}
        </p>
        {i === 0 && <p>{s.measurement_notes[0]}</p>}
      </div>
    </>
  );
}
