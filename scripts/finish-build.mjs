import { writeFileSync } from "node:fs";
writeFileSync("docs/.nojekyll", "");
import { cpSync } from "node:fs";
cpSync("research", "docs/research", { recursive: true });
