# EcoAIRE Explorer · Biotic resistance in freshwater fish

**[GitHub Pages URL](https://taqihaider7.github.io/ecoaire-explorer/)** · [One-page methodology](METHODOLOGY.pdf) · [Study data](research/EcoAIRE_Studies.json) · [Ten findings as CSV](research/EcoAIRE_HOCE.csv)

Do richer native fish communities limit the growth, occurrence or establishment of non-native fish? A tilapia can grow more slowly and still reproduce. A salmonid detected in a lake may have been stocked. The three papers illustrate why the answer depends on what researchers count.

![Overview with filters for three scales and links to the studies](screenshots/overview.jpg)

## [Explore the evidence network](https://taqihaider7.github.io/ecoaire-explorer/#network)

Select a landscape to read the paper’s hypothesis, operationalization, context or evidence. Select a smaller circle for the finding, statistic and source. Each selection has its own link. For example, compare the [raw lake counts](https://taqihaider7.github.io/ecoaire-explorer/#network/H1) with the [adjusted result](https://taqihaider7.github.io/ecoaire-explorer/#network/H3).

**Focal tests** shows one result per paper. **All findings** includes related tests and contextual analyses. The symbols filter findings by interpretation. The counts describe this three-paper selection only. Zoom in and drag to pan, or use Tab and Enter to inspect nodes. Reset restores the full network.

![Network of three studies and ten findings](screenshots/network.jpg)

## A short tour

1. In **Compare**, choose **Operationalization**. Look for differences in measurement, such as catch mass versus share of total catch. Then compare what resistance means in each study. Gu examined performance, Habit counted species detected in lakes, and Leprieur counted species with self-reproducing populations.
2. In **Network**, open **Raw counts** and choose **Explore charts**. Follow the three analyses of the same 63 lakes. R falls from 0.400 (p = 0.001) to 0.206 (p = 0.105) after temperature adjustment, then to 0.069 (p = 0.589) with area included. Figure 2c shows the raw pattern. The accompanying Results text reports the adjusted analyses.
3. In **Evidence**, choose a bar and open its source below the chart. The page address tracks the selection. In **Studies**, each H, O, C and E statement has a source button.
4. In **Sources**, download both data files or follow links to the papers, correction and workbook. Some article hosts may require institutional access.

### Links to check in this build

Append a fragment to the local preview URL or to the Pages URL once the build is published. Back, Forward and reload restore the selection. Invalid combinations display a recovery link.

| Fragment | What to verify |
| --- | --- |
| `#evidence/0/G4-2` | Two native species plus tilapia give three species in total. The mean is 0.89 g/g. The regression applies across treatments. |
| `#evidence/1/H1`, `#evidence/1/H2`, `#evidence/1/H3` | The three lake analyses keep their own statistic and source through Network, Studies and Evidence. |
| `#evidence/2/gdp` and `#evidence/2/L2` | Gross domestic product contributes 43.06% and native richness 5.16% of the total independent contribution. The source identifies the corresponding Table 2 row. |
| `#network/L1` → **Explore charts** | The final row of Table 1 gives Spearman ρ = −0.034 and p = 0.400. The separate Table 2 chart has no selected predictor. |

| Compare study designs | Inspect reported values |
| --- | --- |
| [![Comparison of three studies](screenshots/comparison.jpg)](screenshots/comparison.jpg) | [![Interactive evidence chart and findings](screenshots/evidence.jpg)](screenshots/evidence.jpg) |

## Selection and evidence

All three publications appear in the **Relevant papers** sheet of the [Hi Knowledge expert workbook](https://v2020.hi-knowledge.org/invasion-biology/excel/Hi-K_Biotic_resistance.xlsx) for biotic resistance in the [Invasion Biology Hypothesis Network](https://v2020.hi-knowledge.org/invasion-biology/). Row numbers include the worksheet header. The JSON records the workbook checksum and column mapping.

| Row | Publication | Expert label | Main evidence |
| --- | --- | --- | --- |
| 71 | Gu et al. (2014). [Species diversity defends against the invasion of Nile tilapia (Oreochromis niloticus)](https://doi.org/10.1051/kmae/2014018) | Supported | Figures 3–6. Catch mass, catch share and relative growth declined with increasing richness. |
| 73 | Habit et al. (2012). [Native and introduced fish species richness in Chilean Patagonian lakes: inferences on invasion mechanisms using salmonid-free lakes](https://doi.org/10.1111/j.1472-4642.2012.00906.x) | Questioned | Figure 2c and Results. The positive raw association weakened after adjustment. |
| 95 | Leprieur et al. (2008). [Fish Invasions in the World’s River Systems: When Natural Processes Are Blurred by Human Activities](https://doi.org/10.1371/journal.pbio.0060028) | Questioned | Table 1, final row, gives the adjusted test. Table 2 gives predictor contributions. See the [Dataset S1 correction](https://doi.org/10.1371/journal.pbio.0060322). |

The negative relationship is the prediction of biotic resistance. Habit and Leprieur also examined other explanations for the patterns. Gu’s field surveys used recorded fish richness. The experiment included tilapia at every richness level, so subtracting one from the total gives the number of native species. Catch share can fall as total catch rises even when tilapia catch mass stays constant.

Workbook judgements apply to whole publications. Each study badge summarises one focal test chosen for comparison. Network labels describe individual findings. A significant association in the predicted direction supports resistance for that comparison. A significant association in the opposite direction contradicts it. **Neutral** means the test is inconclusive, including the adjusted lake and basin results. **Context** identifies analyses that answer a different question. A coefficient of determination (R²) describes model fit. Direction comes from the reported relationship.

The [methodology](METHODOLOGY.pdf) covers selection, extraction and interpretation. The JSON contains all 12 study entries, ten findings, chart rows and source locations. The CSV has one row per finding. The five growth means and seven predictor shares describe results within analyses. The three lake analyses reuse observations. Counting the 15 selectable chart rows as separate tests would overstate the evidence.

## Run locally

The app uses React, TypeScript and Vite. Its data, fonts and illustrations are local. Only external references require network access once the app loads. For a quick preview of the committed site, run `python3 -m http.server 4173 --bind 127.0.0.1 --directory docs` and open [localhost](http://127.0.0.1:4173/).

For development, use Node.js 22.12+ or 24 LTS and npm from the repository root.

```sh
npm ci
npm run dev
```

To reproduce the published files and run the data checks, use the following commands.

```sh
npm run build
npm test
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

With the preview running, use a second terminal for the optional browser checks.

```sh
npx playwright install chromium
npm run test:browser
```

Edit `research/EcoAIRE_Studies.json` first and run `npm run data:csv` after any change to research data. The build checks that the CSV matches, validates identifiers, classifications and reference URLs, and copies only these two files to `docs/research/`. The browser tests exercise chart citations, study sources, history, keyboard focus and both downloads at desktop and phone sizes. They check the recorded references locally without opening third-party sites.

## Security and release checks

The production build places a Content Security Policy before the first resource. Scripts, styles, fonts and illustrations load from the same origin. The app uses no network API, embedded objects or forms. The HTML includes SHA-384 integrity values for the JavaScript and stylesheet and a no-referrer policy. The local development server keeps its own settings for live reload.

The build validates the public asset list, the three studies, the ten findings, the chart references and the allowed publication hosts. It rejects unexpected files and symbolic links in the public output. The release script copies only explicitly listed files into a temporary directory, including the two research downloads. It checks the staged paths against that list. When adding a new public asset or repository file, review the list in `scripts/release.mjs`.

Run a local inspection without signing in or publishing anything.

```sh
npm run check:release
bash scripts/publish.sh --check
```

For a single offline file, run `npm run standalone` after building. Open the resulting `EcoAIRE_Explorer.html` in a browser. Its script and stylesheet are permitted by their exact content hashes. The figures, fonts and research downloads work offline. Publication links need internet access. This command preserves an existing output file, so choose a new output name with `npm run standalone -- another-name.html` when needed.

## Publish the reviewed update

GitHub Pages serves `/docs` on `main` for [taqihaider7/ecoaire-explorer](https://github.com/taqihaider7/ecoaire-explorer). The release script targets that existing repository and the reviewed base [d5b39b1](https://github.com/taqihaider7/ecoaire-explorer/commit/d5b39b14b0ee2c307910bbeb150e0585f3ee2be2). Use Bash, Git, the GitHub CLI, Node.js 22.12+ or 24 LTS and npm. The account must have write access and permission to read the Pages configuration. Keep loopback port 4173 free for the pre-publication tests.

From the extracted project directory, sign in with `gh auth login --hostname github.com` if needed. The following command publishes the update.

```sh
bash scripts/publish.sh --deploy
```

The script verifies the target, builds from the lock file and runs the local tests in a temporary copy. It makes a single fast-forward update and preserves the existing history. It stops if the base changed. If the exact release is already live, it skips the push. It leaves local branches and the index untouched.

After the push the script checks the production HTML, both bundles, all local assets and both downloads against the build. It repeats the desktop and phone browser tests against the public URL and prints the verified commit. Review any failure before submitting the link. To repeat verification without pushing, use the following commands after installing the dependencies and Chromium.

```sh
npm run verify:live
BASE_URL=https://taqihaider7.github.io/ecoaire-explorer/ npm run test:browser -- --workers=2
```

If the deployment fails, check the Pages build status and compare the reported commit with main. If a rollback is needed, revert only the release commit on a branch based on the latest main, review the diff and merge the revert. Verify the restored public site before making further changes.

## AI assistance and credits

OpenAI ChatGPT and Codex assisted with publication screening, extraction, interpretation, cross-checks, interface design, code, tests, documentation and deployment preparation. OpenAI image generation produced the watercolor illustrations. The illustrations are decorative. The charts use published numerical summaries, with derived quantities identified in the data. The source references allow independent review of the interpretations. Font licenses are included in [public/fonts](public/fonts/).
