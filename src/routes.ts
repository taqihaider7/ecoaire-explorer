import { charts, studies } from "./research";
export const pages = [
  "Overview",
  "Network",
  "Studies",
  "Compare",
  "Evidence",
  "Sources",
] as const;
type Page = (typeof pages)[number];
export type Route = {
  page: Page;
  i: number;
  selection?: string;
  node: string;
  invalid?: boolean;
};

export function locate(id: string) {
  return studies.findIndex(
    (s) => s.id === id || s.findings.some((f) => f.id === id),
  );
}
export function networkLink(i: number, selection?: string) {
  const study = studies[i];
  if (study.findings.some((f) => f.id === selection))
    return "#network/" + selection;
  // A treatment belongs to the growth regression. A share without a
  // finding belongs to the paper. Keep the chart ID in both cases.
  const row = charts[i].find((r) => r.id === selection);
  if (!row) return "#network/" + study.id;
  const parent = "finding" in row.source ? row.source.finding.id : study.id;
  return "#network/" + parent + "/" + row.id;
}

export function studyLink(
  page: "Evidence" | "Studies",
  i: number,
  selection?: string,
) {
  return (
    "#" + page.toLowerCase() + "/" + i + (selection ? "/" + selection : "")
  );
}

// Resolve identifiers on input. Never send a foreign finding to another paper.
export function readRoute(hash: string, previous?: Route): Route {
  const [name, index, key, ...extra] = hash.slice(1).split("/");
  const page = pages.find((p) => p.toLowerCase() === (name || "overview"));
  const invalid: Route = { page: "Overview", i: 0, node: "BR", invalid: true };
  if (!page || extra.length) return invalid;
  const last = { i: previous?.i ?? 0, selection: previous?.selection };
  if (page === "Network") {
    if (!index || index === "BR")
      return key === undefined ? { page, node: "BR", i: last.i } : invalid;
    const i = locate(index);
    if (i < 0 || (key !== undefined && networkLink(i, key) !== hash))
      return invalid;
    return {
      page,
      i,
      node: index,
      selection: key ?? (studies[i].id === index ? undefined : index),
    };
  }
  if (page === "Studies" || page === "Evidence") {
    const i =
      index === undefined
        ? last.i
        : studies.findIndex((_, j) => String(j) === index);
    if (i < 0) return invalid;
    if (
      key !== undefined &&
      !studies[i].findings.some((f) => f.id === key) &&
      !charts[i].some((r) => r.id === key)
    )
      return invalid;
    return { page, i, selection: key, node: "BR" };
  }
  if (index !== undefined) return invalid;
  return { page, node: "BR", ...last };
}
