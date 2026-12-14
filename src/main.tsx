import { useEffect, useState, useContext } from "react";
import { createRoot } from "react-dom/client";
import {
  Art,
  Badge,
  Cite,
  Dialog,
  External,
  Heading,
  Show,
  StudySwitch,
  Switch,
  keys,
  labels,
  network,
  studies,
  titles,
  type Panel,
} from "./common";
import { Evidence } from "./evidence";
import { Icon } from "./icons";
import "./style.css";
import { Network } from "./network";

const pages = [
  "Overview",
  "Network",
  "Studies",
  "Compare",
  "Evidence",
  "Sources",
];
const places = ["Guangdong, China", "Southern Chile", "Worldwide"];
function Home() {
  const [filter, setFilter] = useState(0);
  return (
    <>
      <div className="hero">
        <div
          className="art"
          role="img"
          aria-label="Watercolor illustration of a Nile tilapia in freshwater"
        />
        <div className="wrap copy">
          <div className="over">Invasion biology</div>
          <h1>
            Biotic resistance
            <br />
            <em>in freshwater fish</em>
          </h1>
          <p>
            Does greater native fish diversity limit the growth or establishment
            of non-native fish?
          </p>
          <div className="actions">
            <a className="btn solid" href="#network">
              <Icon name="network" />
              Explore network
            </a>
            <a className="btn" href="#compare">
              Compare studies <Icon name="arrow" />
            </a>
          </div>
        </div>
      </div>
      <section className="wrap collect">
        <div className="row">
          <h2>Explore the studies</h2>
          <Switch
            name="Filter studies by scale"
            options={["All scales", ...studies.map((s) => s.scale)]}
            index={filter}
            onChange={setFilter}
          />
        </div>
        <div className="grid" aria-live="polite">
          {studies.map((s, i) =>
            filter && filter !== i + 1 ? null : (
              <a key={s.id} className="card" href={"#studies/" + i}>
                <Art index={i} />
                <div className="pad">
                  <div className="small">
                    <Icon name={i === 2 ? "globe" : "pin"} />
                    {places[i]}
                  </div>
                  <h3>{titles[i]}</h3>
                  <p className="by">{s.short_name}</p>
                  <div className="row">
                    <Badge study={s} />
                    <Icon name="arrow" />
                  </div>
                </div>
              </a>
            ),
          )}
        </div>
      </section>
    </>
  );
}
function Detail({ i }: { i: number }) {
  const s = studies[i];
  return (
    <>
      <Heading section="Study explorer" title={titles[i]}>
        {s.title}
      </Heading>
      <StudySwitch i={i} />
      <div className="layout">
        <div className="panel box">
          {keys.map((k) => (
            <div className="hoce" key={k}>
              <div className="letter">{k}</div>
              <div>
                <b>{labels[k]}</b>
                <p>{s.hoce[k].text}</p>
                <Cite study={s} dimension={k} />
              </div>
            </div>
          ))}
        </div>
        <aside className="box">
          <Art index={i} />
          <div className="panel text">
            <div>
              <div className="small">{s.place}</div>
              <h3>{s.short_name}</h3>
              <p>{s.design}</p>
            </div>
            <div>
              <Badge study={s} />
              <p className="basis">
                Workbook row {s.workbook.row} · {s.workbook.expert_label}
              </p>
            </div>
            <p>{s.limitation}</p>
            <External url={s.doi_url}>Open publication</External>
            <a className="link" href={"#network/" + s.id}>
              <Icon name="network" /> Show in network
            </a>
            <a className="link" href={"#studies/" + ((i + 1) % 3)}>
              Next study <Icon name="arrow" />
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}
const insights = [
  [
    "What counts as resistance?",
    "A species can grow slowly and still reproduce. Gu measured how well one fish performed. Habit and Leprieur asked how many introduced species occurred or established.",
  ],
  [
    "What did the researchers predict?",
    "The same idea takes different forms. Gu predicted lower biomass and growth, while the other teams expected fewer introduced species in richer communities.",
  ],
  [
    "Which measurements differ?",
    "Catch weight and catch share are two ways to estimate biomass. A count of species answers a different question about establishment.",
  ],
  [
    "How did the setting change?",
    "Comparisons span sites, lakes and basins. The species, setting and study design change together, so scale alone cannot explain the differences.",
  ],
  [
    "How strong is the evidence?",
    "A non-significant adjusted test leaves the prediction unresolved. The workbook calls those studies “Questioned”. The app calls their adjusted tests neutral.",
  ],
];
function Compare() {
  const [focus, setFocus] = useState(0);
  return (
    <>
      <Heading
        section="Cross-study comparison"
        title="One hypothesis, three tests"
      >
        Compare how each team defined resistance, measured it and interpreted
        its results.
      </Heading>
      <div className="tabrow">
        <Switch
          name="Comparison focus"
          options={["All", ...Object.values(labels)]}
          index={focus}
          onChange={setFocus}
        />
      </div>
      <div className="tint" aria-live="polite">
        <b>{insights[focus][0]}</b>
        <p>{insights[focus][1]}</p>
      </div>
      <div className="grid space">
        {studies.map((s, i) => (
          <div key={s.id} className="box cmp">
            <Art index={i} />
            <div className="panel">
              <div className="small">
                {s.short_name} · {s.scale}
              </div>
              <h3>
                <a href={"#studies/" + i}>
                  {
                    [
                      "Growth of one species",
                      "Richness in lakes",
                      "Richness across basins",
                    ][i]
                  }{" "}
                  <Icon name="out" />
                </a>
              </h3>
              {keys.map((k, j) =>
                focus && focus !== j + 1 ? null : (
                  <div className="unit" key={k}>
                    <b>
                      {k} &nbsp; {labels[k]}
                    </b>
                    <p>{s.hoce[k].text}</p>
                    {k === "E" && (
                      <>
                        <Badge study={s} />
                        <p>Workbook · {s.workbook.expert_label}</p>
                      </>
                    )}
                    <Cite study={s} dimension={k} />
                  </div>
                ),
              )}
              <div className="actions">
                <a href={"#evidence/" + i} className="link">
                  Inspect results <Icon name="arrow" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
function Sources() {
  const show = useContext(Show);
  return (
    <>
      <Heading section="Research library" title="Sources & methods">
        Trace each publication to the Hi Knowledge workbook and download the
        extracted findings.
      </Heading>
      <div className="actions">
        <a className="btn solid" href="./research/EcoAIRE_HOCE.csv" download>
          <Icon name="download" />
          Findings CSV
        </a>
        <a className="btn" href="./research/EcoAIRE_Studies.json" download>
          <Icon name="download" />
          Study data JSON
        </a>
        <button className="link" onClick={() => show("methods")}>
          Methods & credits <Icon name="info" />
        </button>
      </div>
      <div className="list space">
        {studies.map((s, i) => (
          <article key={s.id} className="src box panel">
            <Art index={i} tag={false} />
            <div>
              <div className="label">
                {s.short_name} · Row {s.workbook.row}
              </div>
              <h3>{s.title}</h3>
              <p>{s.authors}</p>
              <p>{s.publication}</p>
              <div className="actions">
                <External url={s.doi_url}>DOI</External>
                <External url={s.full_text}>Article</External>
                <a href={"#evidence/" + i} className="link">
                  Findings <Icon name="arrow" />
                </a>
                {s.correction && (
                  <External url={s.correction.url}>Correction</External>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="tint space">
        <b>Hi Knowledge · Biotic resistance hypothesis</b>
        <p>
          Rows 71, 73 and 95 in the “Relevant papers” sheet. We follow the
          publisher’s author record for Evelyn Habit. The workbook uses a
          different first initial.
        </p>
        <div className="actions">
          <External url={network.url}>Hypothesis network</External>
          <External url={network.workbook_url}>Expert workbook</External>
        </div>
      </div>
    </>
  );
}
function route() {
  const [name, n] = location.hash.slice(1).split("/");
  return {
    page: pages.find((p) => p.toLowerCase() === name) ?? "Overview",
    i: ["0", "1", "2"].includes(n) ? Number(n) : 0,
  };
}
function App() {
  const [{ page, i }, navigate] = useState(route);
  const [panel, show] = useState<Panel | null>(null);
  useEffect(() => {
    const update = () => {
      show(null);
      navigate(route());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    document.title = "EcoAIRE Explorer · " + page;
  }, [page]);
  return (
    <Show.Provider value={show}>
      <button
        className="skip"
        onClick={() => document.getElementById("content")?.focus()}
      >
        Skip to content
      </button>
      <header>
        <div className="wrap nav">
          <a href="#overview" className="brand">
            <img src="./logo.svg" alt="" />
            <b>EcoAIRE</b>
            <span>Explorer</span>
          </a>
          <nav aria-label="Main">
            {pages.map((p) => (
              <a
                key={p}
                href={
                  "#" +
                  p.toLowerCase() +
                  (["Studies", "Evidence"].includes(p) ? "/" + i : "")
                }
                aria-current={page === p ? "page" : undefined}
              >
                {p}
              </a>
            ))}
          </nav>
          <button className="btn guide" onClick={() => show("guide")}>
            <Icon name="book" />
            Field guide
          </button>
        </div>
      </header>
      <main
        id="content"
        tabIndex={-1}
        className={page === "Overview" ? "" : "wrap page"}
      >
        {page === "Overview" ? (
          <Home />
        ) : page === "Network" ? (
          <Network />
        ) : page === "Compare" ? (
          <Compare />
        ) : page === "Sources" ? (
          <Sources />
        ) : page === "Studies" ? (
          <Detail i={i} />
        ) : (
          <Evidence i={i} />
        )}
      </main>
      <footer>
        <div className="wrap row">
          <span>EcoAIRE Explorer &nbsp; / &nbsp; Freshwater ecology</span>
          <button className="link" onClick={() => show("methods")}>
            Methods & credits
          </button>
        </div>
      </footer>
      {panel && <Dialog panel={panel} />}
    </Show.Provider>
  );
}
createRoot(document.getElementById("app")!).render(<App />);
