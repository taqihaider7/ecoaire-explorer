import {
  useState,
  useRef,
  useContext,
  useEffect,
  type PointerEvent,
} from "react";
import {
  Art,
  Cite,
  Show,
  Switch,
  keys,
  studies,
  stats,
  titles,
  labels,
} from "./common";
import { Icon } from "./icons";
import "./network.css";

const categories = {
  supports: ["Supports", "check"],
  contradicts: ["Contradicts", "x"],
  neutral: ["Neutral", "minus"],
  context: ["Context", "info"],
} as const;
const captions: Record<string, string> = {
  G1: "Site share",
  G2: "Survey share",
  G3: "Catch mass",
  G4: "Growth",
  H1: "Raw counts",
  H2: "Temperature",
  H3: "Temp. + area",
  H4: "Connectivity",
  L1: "Adjusted counts",
  L2: "Model share",
};
type Point = [number, number];
type Layout = {
  w: number;
  h: number;
  hub: Point;
  papers: Point[];
  leaves: Record<string, Point>;
};
// Use the same positions across filters so readers can track individual results.
const wide: Layout = {
  w: 800,
  h: 518,
  hub: [400, 251],
  papers: [
    [193, 189],
    [607, 189],
    [400, 421],
  ],
  leaves: {
    G1: [65, 137],
    G2: [165, 54],
    G3: [87, 298],
    G4: [289, 76],
    H1: [511, 76],
    H2: [635, 54],
    H3: [735, 137],
    H4: [713, 298],
    L1: [222, 415],
    L2: [578, 415],
  },
};
const narrow: Layout = {
  w: 380,
  h: 536,
  hub: [190, 287],
  papers: [
    [94, 149],
    [286, 149],
    [190, 454],
  ],
  leaves: {
    G1: [44, 34],
    G2: [135, 34],
    G3: [46, 244],
    G4: [72, 345],
    H1: [245, 34],
    H2: [336, 34],
    H3: [334, 244],
    H4: [308, 345],
    L1: [55, 461],
    L2: [325, 461],
  },
};
const allFindings = studies.flatMap<
  (typeof studies)[number]["findings"][number]
>((s) => s.findings);
const roleNames: Record<string, string> = {
  primary: "Focal test",
  field: "Field result",
  sensitivity: "Sensitivity analysis",
  context: "Context",
};
const names = ["Gu", "Habit", "Leprieur"];
const years = studies.map((s) => s.short_name.slice(-5, -1));
const locate = (id: string) =>
  studies.findIndex((s) => s.id === id || s.findings.some((f) => f.id === id));
function readSelection() {
  const id = location.hash.split("/")[1];
  return locate(id) < 0 ? "BR" : id;
}
function SymbolDot({ kind }: { kind: string }) {
  const entry = categories[kind as keyof typeof categories];
  return (
    <span aria-hidden="true" className={"dotmark " + kind}>
      <Icon name={entry[1]} />
    </span>
  );
}

function Details({
  id,
  select,
  back,
}: {
  id: string;
  select: (id: string) => void;
  back: () => void;
}) {
  const i = locate(id),
    s = studies[i],
    finding = s?.findings.find((f) => f.id === id);
  const show = useContext(Show);
  const [dimension, choose] = useState(3);
  const k = keys[dimension];
  return (
    <aside className="inspect box" aria-label="Network details">
      {s ? (
        <>
          <Art index={i} />
          <div className="inspect-body">
            <button
              className="link"
              onClick={() => select(finding ? s.id : "BR")}
            >
              <Icon name="back" />
              {finding ? s.short_name : "Biotic resistance"}
            </button>
            {finding ? (
              <>
                <div className="label">
                  {roleNames[finding.role]} · {finding.id}
                </div>
                <h2>{finding.label}</h2>
                <div className="result-stat">
                  <div>
                    <SymbolDot kind={finding.interpretation} />
                    {
                      categories[
                        finding.interpretation as keyof typeof categories
                      ][0]
                    }
                  </div>
                  <strong>{stats(finding)}</strong>
                </div>
                <p>{finding.summary}</p>
                <p className="method-line">
                  {finding.method} · {finding.sample_size} {finding.sample_unit}
                </p>
                <button
                  className="btn solid"
                  onClick={() => show({ study: s, finding })}
                >
                  <Icon name="book" />
                  Inspect source
                </button>
                <a className="link" href={"#evidence/" + i}>
                  Explore charts <Icon name="arrow" />
                </a>
              </>
            ) : (
              <>
                <div className="label">{s.short_name}</div>
                <h2>{titles[i]}</h2>
                <p className="method-line">
                  Workbook row {s.workbook.row} · {s.workbook.expert_label}
                </p>
                <div
                  className="dimensions"
                  role="group"
                  aria-label="Study dimensions"
                >
                  {keys.map((letter, j) => (
                    <button
                      key={letter}
                      aria-pressed={j === dimension}
                      aria-label={labels[letter]}
                      title={labels[letter]}
                      onClick={() => choose(j)}
                    >
                      {letter}
                    </button>
                  ))}
                </div>
                <b>{labels[k]}</b>
                <p>{s.hoce[k].text}</p>
                <Cite study={s} dimension={k} />
                <a className="link" href={"#studies/" + i}>
                  Full study <Icon name="arrow" />
                </a>
              </>
            )}
          </div>
        </>
      ) : (
        <div className="inspect-body">
          <div className="label">The hypothesis</div>
          <h2>Biotic resistance</h2>
          <p>
            Can a richer native fish community limit the growth or establishment
            of non-native fish?
          </p>
          <h3>Three ways to test it</h3>
          {studies.map((paper, j) => (
            <button
              key={paper.id}
              className="paper-row"
              onClick={() => select(paper.id)}
            >
              <Art index={j} tag={false} />
              <span>
                <b>
                  {
                    [
                      "Tilapia growth",
                      "Salmonid richness",
                      "Established species",
                    ][j]
                  }
                </b>
                <small>
                  {paper.scale} · {paper.short_name}
                </small>
              </span>
              <Icon name="arrow" />
            </button>
          ))}
          <p className="method-line">
            Colors describe individual findings. Several tests use the same
            observations, so their counts cannot be treated as independent
            votes.
          </p>
          <a className="link" href="#compare">
            Compare studies <Icon name="arrow" />
          </a>
        </div>
      )}
      <button className="link return-map" onClick={back}>
        <Icon name="network" />
        Back to network
      </button>
    </aside>
  );
}

export function Network() {
  const [selected, setSelected] = useState(readSelection);
  const [filter, setFilter] = useState("all");
  const [focal, setFocal] = useState(0);
  const [hover, setHover] = useState("");
  const [zoom, setZoom] = useState(1);
  const [small, setSmall] = useState(false);
  const viewport = useRef<HTMLDivElement>(null),
    details = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
    active: boolean;
  } | null>(null);
  useEffect(() => {
    const el = viewport.current!;
    const resize = new ResizeObserver(() => setSmall(el.clientWidth < 565));
    resize.observe(el);
    const update = () => {
      setSelected(readSelection());
      setFilter("all");
      setFocal(0);
      setZoom(1);
      setHover("");
    };
    window.addEventListener("hashchange", update);
    return () => {
      resize.disconnect();
      window.removeEventListener("hashchange", update);
    };
  }, []);
  const layout = small ? narrow : wide;
  const place = ([x, y]: Point) => ({
    left: (x / layout.w) * 100 + "%",
    top: (y / layout.h) * 100 + "%",
  });
  const pool = allFindings.filter((f) => !focal || f.role === "primary");
  const subset = pool.filter(
    (f) => filter === "all" || filter === f.interpretation,
  );
  const branch = locate(hover || selected);
  const change = (id: string, scroll = true) => {
    setSelected(id);
    history.replaceState(null, "", id === "BR" ? "#network" : "#network/" + id);
    if (scroll && window.matchMedia("(max-width: 970px)").matches)
      requestAnimationFrame(() =>
        details.current?.scrollIntoView({ block: "nearest" }),
      );
  };
  function reset() {
    change("BR", false);
    setFilter("all");
    setFocal(0);
    setZoom(1);
    setHover("");
  }
  function zoomTo(next: number) {
    const el = viewport.current!;
    const x = (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth,
      y = (el.scrollTop + el.clientHeight / 2) / el.scrollHeight;
    setZoom(next);
    requestAnimationFrame(() => {
      el.scrollLeft = el.scrollWidth * x - el.clientWidth / 2;
      el.scrollTop = el.scrollHeight * y - el.clientHeight / 2;
    });
  }
  function start(e: PointerEvent<HTMLDivElement>) {
    drag.current = null;
    if (zoom === 1 || e.pointerType === "touch" || e.button !== 0) return;
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      left: e.currentTarget.scrollLeft,
      top: e.currentTarget.scrollTop,
      active: false,
    };
  }
  function pan(e: PointerEvent<HTMLDivElement>) {
    const anchor = drag.current;
    if (!anchor || !e.buttons) return;
    const dx = e.clientX - anchor.x,
      dy = e.clientY - anchor.y;
    if (!anchor.active && Math.hypot(dx, dy) < 5) return;
    if (!anchor.active) e.currentTarget.setPointerCapture(e.pointerId);
    anchor.active = true;
    e.currentTarget.scrollLeft = anchor.left - dx;
    e.currentTarget.scrollTop = anchor.top - dy;
  }
  function interactive(id: string, label: string) {
    return {
      "aria-label": label,
      "aria-pressed": id === selected,
      onMouseEnter: () => setHover(id),
      onMouseLeave: () => setHover(""),
      onFocus: (e: React.FocusEvent<HTMLButtonElement>) => {
        if (e.currentTarget.matches(":focus-visible")) setHover(id);
      },
      onBlur: () => setHover(""),
      onClick: (e: React.MouseEvent) => {
        if (!e.detail || !drag.current?.active) change(id);
      },
    };
  }
  const edge = (from: Point, to: Point, active: boolean) => (
    <line
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      className={active ? "lit" : ""}
    />
  );
  const active = allFindings.find((f) => f.id === selected);
  return (
    <section className="network-page">
      <div className="network-title row">
        <div>
          <div className="over">Freshwater fish</div>
          <h1>Evidence network</h1>
        </div>
        <Switch
          name="Scope of findings"
          options={["All findings", "Focal tests"]}
          index={focal}
          onChange={(j) => {
            reset();
            setFocal(j);
          }}
        />
      </div>
      <p>
        {focal
          ? "One focal test per paper. Select a colored circle to inspect its evidence."
          : "Select a landscape to explore a study or a colored circle to trace a finding to its source."}
      </p>
      <div className="net-layout">
        <div className="map box">
          <div
            className="legend"
            role="group"
            aria-label="Filter findings by interpretation"
          >
            {["all", ...Object.keys(categories)].map((kind) => {
              const count =
                kind === "all"
                  ? pool.length
                  : pool.filter((f) => f.interpretation === kind).length;
              if (!count) return null;
              return (
                <button
                  key={kind}
                  aria-pressed={kind === filter}
                  onClick={() => {
                    change("BR", false);
                    setFilter(filter === kind ? "all" : kind);
                    setHover("");
                    setZoom(1);
                  }}
                >
                  {kind === "all" ? (
                    "All"
                  ) : (
                    <>
                      <SymbolDot kind={kind} />
                      {categories[kind as keyof typeof categories][0]}
                    </>
                  )}{" "}
                  <span>{count}</span>
                </button>
              );
            })}
          </div>
          <div
            className={"map-window" + (zoom > 1 ? " magnified" : "")}
            ref={viewport}
            style={{ aspectRatio: layout.w + "/" + layout.h }}
            onPointerDown={start}
            onPointerMove={pan}
            onPointerUp={() => {
              drag.current = null;
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
          >
            <div
              className={"map-space" + (small ? " compact" : "")}
              style={{ width: zoom * 100 + "%", height: zoom * 100 + "%" }}
            >
              <svg
                className="branches"
                viewBox={`0 0 ${layout.w} ${layout.h}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {studies.map((s, i) => (
                  <g key={s.id}>
                    {edge(layout.hub, layout.papers[i], branch === i)}
                    {s.findings
                      .filter((f) => subset.includes(f))
                      .map((f) => (
                        <g key={f.id}>
                          {edge(
                            layout.papers[i],
                            layout.leaves[f.id],
                            (hover || selected) === f.id ||
                              (hover || selected) === s.id,
                          )}
                        </g>
                      ))}
                  </g>
                ))}
              </svg>
              <button
                className="hub node"
                style={place(layout.hub)}
                {...interactive("BR", "Biotic resistance hypothesis")}
              >
                <Icon name="network" />
                Biotic
                <br />
                resistance
              </button>
              {studies.map((s, i) => {
                const points = s.findings.filter((f) => subset.includes(f));
                return (
                  <div
                    key={s.id}
                    className={`limb ${branch === i ? "lit" : ""} ${!points.length ? "quiet" : ""}`}
                  >
                    <button
                      className="node study-node"
                      style={place(layout.papers[i])}
                      {...interactive(s.id, s.short_name + " · " + s.scale)}
                    >
                      <Art index={i} tag={false} />
                      <strong>
                        {names[i]} · {years[i]}
                      </strong>
                      <span>{s.scale}</span>
                    </button>
                    {points.map((f) => (
                      <button
                        key={f.id}
                        className={"node leaf " + f.interpretation}
                        style={place(layout.leaves[f.id])}
                        {...interactive(
                          f.id,
                          f.label +
                            " · " +
                            categories[
                              f.interpretation as keyof typeof categories
                            ][0],
                        )}
                      >
                        <SymbolDot kind={f.interpretation} />
                        <span className="cap">{captions[f.id]}</span>
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="map-control row">
            <span role="status">
              {subset.length} {subset.length === 1 ? "finding" : "findings"}
              {zoom > 1 ? " · Drag to pan" : ""}
            </span>
            <div>
              <button
                title="Zoom out"
                aria-label="Zoom out"
                disabled={zoom <= 1}
                onClick={() => zoomTo(zoom - 0.25)}
              >
                <Icon name="minus" />
              </button>
              <span>{Math.round(zoom * 100)}%</span>
              <button
                title="Zoom in"
                aria-label="Zoom in"
                disabled={zoom >= 2.5}
                onClick={() => zoomTo(zoom + 0.25)}
              >
                <Icon name="plus" />
              </button>
              <button onClick={reset}>
                <Icon name="fit" />
                Reset
              </button>
            </div>
          </div>
        </div>
        <div ref={details} className="details-anchor">
          <div className="sr-only" aria-live="polite">
            {active
              ? active.label + " · " + stats(active)
              : (studies[locate(selected)]?.short_name ?? "Biotic resistance")}
          </div>
          <Details
            key={selected}
            id={selected}
            select={change}
            back={() =>
              viewport.current?.parentElement?.scrollIntoView({
                block: "start",
              })
            }
          />
        </div>
      </div>
    </section>
  );
}
