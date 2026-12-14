import {
  useEffect,
  useRef,
  useContext,
  createContext,
  type ReactNode,
  type CSSProperties,
} from "react";
import { Icon } from "./icons";
import research from "../research/EcoAIRE_Studies.json";
export const { studies, network } = research;
export type Study = (typeof studies)[number];
type Finding = Study["findings"][number];
export const titles = [
  "Nile tilapia growth",
  "Salmonids in Patagonian lakes",
  "Fish invasions in river basins",
];
export const labels = {
  H: "Hypothesis",
  O: "Operationalization",
  C: "Context",
  E: "Evidence",
};
export type Dimension = keyof typeof labels;
export const keys = Object.keys(labels) as Dimension[];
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
export type Panel =
  | "guide"
  | "methods"
  | { study: Study; dimension: Dimension }
  | { study: Study; finding: Finding };
export const Show = createContext<(panel: Panel | null) => void>(() => {});
export function External({
  url,
  children,
}: {
  url: string;
  children: ReactNode;
}) {
  return (
    <a className="link" href={url} target="_blank" rel="noopener noreferrer">
      {children}
      <Icon name="out" />
    </a>
  );
}
export function Cite({
  study,
  dimension,
}: {
  study: Study;
  dimension: Dimension;
}) {
  const show = useContext(Show);
  return (
    <button
      className="link"
      aria-label={`See source for ${study.short_name}, ${labels[dimension]}`}
      onClick={() => show({ study, dimension })}
    >
      See source <Icon name="book" />
    </button>
  );
}
export function Art({ index, tag = true }: { index: number; tag?: boolean }) {
  return (
    <div
      className="scene"
      style={{ "--pos": index * 50 + "%" } as CSSProperties}
    >
      {tag && (
        <span className="tag">
          <Icon name={(["wave", "mount", "globe"] as const)[index]} />
          {studies[index].scale}
        </span>
      )}
    </div>
  );
}
export function Badge({ study }: { study: Study }) {
  const neutral = study.app_verdict === "neutral";
  return (
    <span className={"badge " + (neutral ? "neutral" : "")}>
      {neutral ? "Neutral after adjustment" : "Supports growth suppression"}
    </span>
  );
}
export function Switch({
  name,
  options,
  index,
  onChange,
}: {
  name: string;
  options: string[];
  index: number;
  onChange: (i: number) => void;
}) {
  return (
    <div role="group" aria-label={name} className="switch">
      {options.map((label, j) => (
        <button
          key={label}
          aria-pressed={index === j}
          onClick={() => onChange(j)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
export function Heading({
  section,
  title,
  children,
}: {
  section: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className="over">{section}</div>
      <h1>{title}</h1>
      <p className="intro">{children}</p>
    </>
  );
}
export function StudySwitch({
  i,
  evidence = false,
}: {
  i: number;
  evidence?: boolean;
}) {
  const route = evidence ? "evidence" : "studies";
  return (
    <div className="row tabrow">
      <Switch
        name="Select publication"
        options={["Gu · 2014", "Habit · 2012", "Leprieur · 2008"]}
        index={i}
        onChange={(j) => (location.hash = route + "/" + j)}
      />
      <a className="link" href={`#${evidence ? "studies" : "evidence"}/${i}`}>
        {evidence ? "Read study" : "Explore evidence"}
        <Icon name="arrow" />
      </a>
    </div>
  );
}
function Guide() {
  const show = useContext(Show);
  return (
    <>
      <p>
        Biotic resistance is the idea that a more diverse native community can
        make it harder for non-native species to invade. These studies test that
        prediction in freshwater fish.
      </p>
      <div className="tint">
        <b>Two useful terms</b>
        <p>
          <b>Richness</b> counts how many species are present.{" "}
          <b>Establishment</b> means that a population can keep reproducing in a
          new place.
        </p>
      </div>
      <h3>Follow the evidence</h3>
      <p>
        In the{" "}
        <a className="link" href="#network" onClick={() => show(null)}>
          network
        </a>
        , choose a landscape to explore a paper or a small circle to inspect a
        finding. Filter by interpretation or switch to focal tests to see one
        result per study. Use + and − to zoom, then drag to move.
      </p>
      <p>
        In Studies, explore the hypothesis, operationalization (how the claim
        was tested), context and evidence. Open any source to find the original
        figure, table or text.
      </p>
      <p>
        In Compare, select a single dimension across all three papers. In
        Evidence, select a bar to see its value and interpretation.
      </p>
      <div className="actions">
        <a className="btn solid" href="#compare" onClick={() => show(null)}>
          Compare studies
        </a>
        <External url={network.url}>Hi Knowledge</External>
      </div>
    </>
  );
}
function Methods() {
  return (
    <>
      <p>
        All three papers come from the Hi Knowledge biotic resistance workbook.
        We chose rows 71, 73 and 95 to compare the same taxonomic group across
        local, regional and global scales.
      </p>
      <h3>How to read the labels</h3>
      <p>
        The workbook labels each publication. Our interpretation concerns one
        focal test per study. A non-significant result is neutral. It leaves the
        prediction unresolved. The workbook calls the two observational studies
        “Questioned”.
      </p>
      <p>
        The ten findings include related tests using the same samples. R²
        measures model fit, while a correlation has a sign. They cannot be
        treated as a shared scale.
      </p>
      <h3>Sources and design</h3>
      <p>
        AI assisted the extraction, checks, writing, illustrations and interface
        development. The landscapes and fish are illustrative. Charts use
        published summaries. No individual observations were reconstructed.
      </p>
      <p>DM Sans and Fraunces are licensed under the SIL Open Font License.</p>
      <External url={network.workbook_url}>Expert workbook</External>
    </>
  );
}
function Source({ panel }: { panel: Exclude<Panel, string> }) {
  const s = panel.study;
  const f = "finding" in panel ? panel.finding : undefined;
  const x = "dimension" in panel ? s.hoce[panel.dimension] : undefined;
  return (
    <>
      <span className="small">
        {s.short_name} · {s.scale} study
      </span>
      <p>{f?.summary ?? x?.text}</p>
      {f && (
        <div className="tint">
          <b>{stats(f)}</b>
          <p>
            {f.method} · {f.sample_size} {f.sample_unit}
          </p>
          <p>
            <b>Predictor</b> &nbsp; {f.predictor}
          </p>
          <p>
            <b>Outcome</b> &nbsp; {f.outcome} ({f.outcome_unit})
          </p>
          <p>
            <b>Model</b> &nbsp; {f.adjustment}
          </p>
        </div>
      )}
      <h3>Where to look</h3>
      <p>{f?.locator ?? x?.locator}</p>
      <p>{s.title}</p>
      <div className="actions">
        <External url={f?.url ?? s.full_text}>Read full text</External>
        <External url={s.doi_url}>Publisher</External>
      </div>
      {f && <p>{s.limitation}</p>}
    </>
  );
}
export function Dialog({ panel }: { panel: Panel }) {
  const ref = useRef<HTMLDialogElement>(null),
    show = useContext(Show);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  const title =
    panel === "guide"
      ? "Field guide"
      : panel === "methods"
        ? "Methods & credits"
        : "finding" in panel
          ? panel.finding.label
          : labels[panel.dimension];
  return (
    <dialog
      ref={ref}
      aria-labelledby="modalHeading"
      onCancel={() => show(null)}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            show(null);
        }
      }}
    >
      <div className="row">
        <h2 id="modalHeading">{title}</h2>
        <button
          className="close"
          aria-label="Close dialog"
          onClick={() => show(null)}
        >
          <Icon name="x" />
        </button>
      </div>
      {panel === "guide" ? (
        <Guide />
      ) : panel === "methods" ? (
        <Methods />
      ) : (
        <Source panel={panel} />
      )}
    </dialog>
  );
}
