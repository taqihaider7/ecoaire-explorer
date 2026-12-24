import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { verifyBuild } from "./release.mjs";

const live = "https://taqihaider7.github.io/ecoaire-explorer/";

// Compare responses to the reviewed local files. Direct requests only.
// .nojekyll controls the build and need not be served by Pages.
export async function verifySite(base = live, get = fetch, attempts = 1) {
  const files = verifyBuild().filter((name) => name !== ".nojekyll");
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      for (const name of files) {
        const url = new URL(name === "index.html" ? "" : name, base);
        const res = await get(url, {
          redirect: "error",
          cache: "no-store",
          signal: AbortSignal.timeout(15000),
        });
        if (!res.ok) throw Error(name + " returned HTTP " + res.status);
        if (
          !Buffer.from(await res.arrayBuffer()).equals(
            readFileSync("docs/" + name),
          )
        )
          throw Error("Served bytes differ for " + name);
      }
      return files.length;
    } catch (error) {
      if (attempt === attempts) throw error;
      console.warn("Waiting for the release. " + error.message);
      await delay(10000);
    }
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const total = await verifySite(
    live,
    fetch,
    process.argv[2] === "--wait" ? 36 : 1,
  );
  console.log("Matched " + total + " public files at " + live);
}
