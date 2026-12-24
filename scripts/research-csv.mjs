// The JSON is authoritative. Generate one CSV row per finding, never per bar.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

function cell(value) {
  const text = String(value ?? "");
  return /[",\n\r]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
}

export function asCsv({ studies, network }) {
  const records = studies.flatMap((s) =>
    s.findings.map((f) => ({
      study_id: s.id,
      citation: s.short_name,
      title: s.title,
      doi: s.doi,
      workbook_row: s.workbook.row,
      expert_label: s.workbook.expert_label,
      scale: s.scale,
      place: s.place,
      design: s.design,
      H_hypothesis: s.hoce.H.text,
      H_source: s.hoce.H.locator,
      O_operationalization: s.hoce.O.text,
      O_source: s.hoce.O.locator,
      C_context: s.hoce.C.text,
      C_source: s.hoce.C.locator,
      E_evidence: s.hoce.E.text,
      E_source: s.hoce.E.locator,
      study_verdict: s.app_verdict,
      limitation: s.limitation,
      ...f,
      workbook_url: network.workbook_url,
      p_display:
        f.p_value == null ? "" : `p ${f.p_operator} ${f.p_value.toFixed(3)}`,
    })),
  );
  const keys = Object.keys(records[0]);
  return (
    "\uFEFF" +
    [
      keys.join(","),
      ...records.map((r) => keys.map((k) => cell(r[k])).join(",")),
    ].join("\r\n") +
    "\r\n"
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const data = JSON.parse(
    readFileSync(
      new URL("../research/EcoAIRE_Studies.json", import.meta.url),
      "utf8",
    ),
  );
  writeFileSync(
    new URL("../research/EcoAIRE_HOCE.csv", import.meta.url),
    asCsv(data),
  );
}
