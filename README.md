# EcoAIRE Explorer · Biotic resistance in freshwater fish

**[GitHub Pages URL](https://taqihaider7.github.io/ecoaire-explorer/)** · [One-page methodology](METHODOLOGY.pdf) · [Study data](research/EcoAIRE_Studies.json) · [Ten findings as CSV](research/EcoAIRE_HOCE.csv)

Does a richer fish community limit the growth or establishment of non-native fish? Three studies test that prediction in different ways. A tilapia can grow more slowly and still reproduce. That distinction matters when comparing a growth experiment with a count of established species.

![Overview with filters for three scales and links to the studies](screenshots/overview.jpg)

## [Explore the evidence network](https://taqihaider7.github.io/ecoaire-explorer/#network)

Select a landscape to read the paper’s hypothesis, operationalization, context or evidence. Select a smaller circle for the finding, statistic and source. Each selection has its own link. For example, compare the [raw lake counts](https://taqihaider7.github.io/ecoaire-explorer/#network/H1) with the [adjusted result](https://taqihaider7.github.io/ecoaire-explorer/#network/H3).

**Focal tests** shows one result per paper. **All findings** includes related tests and contextual analyses. The symbols filter findings by interpretation. The counts describe this three-paper selection only. Zoom in and drag to pan, or use Tab and Enter to inspect nodes. Reset restores the full network.

![Network of three studies and ten findings](screenshots/network.jpg)

## A short tour

1. Open **Compare** and choose **Operationalization**. Compare tilapia catch and relative growth with the number of introduced salmonids in lakes and the number of established non-native fish species in basins.
2. Open **Evidence** and select **Habit · 2012**. Select **Unadjusted** and then **Temperature + area**. For the same 63 lakes, the correlation drops from R = 0.400 (p = 0.001) to R = 0.069 (p = 0.589). The adjusted test leaves the prediction unresolved.
3. Choose **Results · Lake richness** to inspect the method and source location. In **Studies**, use **See source** to trace any hypothesis, operationalization, context or evidence statement.
4. Open **Sources** for publication links, the correction and the expert workbook. Some publisher pages may require institutional access.

| Compare study designs | Inspect reported values |
| --- | --- |
| [![Comparison of three studies](screenshots/comparison.jpg)](screenshots/comparison.jpg) | [![Interactive evidence chart and findings](screenshots/evidence.jpg)](screenshots/evidence.jpg) |

## Selection and evidence

All three publications appear in the **Relevant papers** sheet of the [Hi Knowledge expert workbook](https://v2020.hi-knowledge.org/invasion-biology/excel/Hi-K_Biotic_resistance.xlsx) for biotic resistance in the [Invasion Biology Hypothesis Network](https://v2020.hi-knowledge.org/invasion-biology/). Row numbers include the worksheet header. The JSON records the workbook checksum and column mapping.

| Row | Publication | Expert label | Main evidence |
| --- | --- | --- | --- |
| 71 | Gu et al. (2014). [Species diversity defends against the invasion of Nile tilapia (Oreochromis niloticus)](https://doi.org/10.1051/kmae/2014018) | Supported | Figures 3–6. Catch share and relative growth declined as richness increased. |
| 73 | Habit et al. (2012). [Native and introduced fish species richness in Chilean Patagonian lakes: inferences on invasion mechanisms using salmonid-free lakes](https://doi.org/10.1111/j.1472-4642.2012.00906.x) | Questioned | Figure 2c and Results. The positive raw association weakened after adjustment. |
| 95 | Leprieur et al. (2008). [Fish Invasions in the World’s River Systems: When Natural Processes Are Blurred by Human Activities](https://doi.org/10.1371/journal.pbio.0060028) | Questioned | Table 1, final row, gives the adjusted test. Table 2 gives predictor contributions. See the [Dataset S1 correction](https://doi.org/10.1371/journal.pbio.0060322). |

The workbook evaluates whole publications. The explorer classifies the specified test within each paper. A significant association in the predicted direction supports resistance. An opposite significant association contradicts it for that comparison. A non-significant result is neutral. The lake and basin results are both neutral after adjustment.

The [methodology](METHODOLOGY.pdf) describes selection, extraction and interpretation. The JSON contains the study summaries, chart series and source locations. The CSV repeats study information for each finding to support filtering. Some findings share observations. Correlations, growth ratios and predictor contributions have different meanings and cannot be pooled here.

## Run locally

The app uses React, TypeScript and Vite. Its data, fonts and illustrations are local. Only external references require network access once the app loads. For a quick preview of the committed site, run `python3 -m http.server 4173 --directory docs` and open [localhost](http://127.0.0.1:4173/).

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

The build type-checks the source, bundles relative asset URLs, and copies both data files to `docs/research/`. Edit `src/`, `public/` or `research/` and rebuild. Commit the regenerated `docs/` with the sources. Hash-based routes support direct links on GitHub Pages.

## Publish on GitHub Pages

The publishing source is **main → /docs**. The ready-built folder includes `.nojekyll`. For first publication from an extracted release, use Git and the GitHub CLI and run `bash scripts/publish.sh` inside `ecoaire-explorer/`. The script checks the account, creates the public repository, pushes the reviewed files, enables Pages and checks the public build. It stops if it encounters unrelated remote history. The prebuilt site requires no Node installation for this step.

## AI assistance and credits

OpenAI ChatGPT and Codex assisted with publication screening, extraction, interpretation, cross-checks, interface design, code, tests, documentation and deployment preparation. OpenAI image generation produced the watercolor illustrations. The illustrations are decorative. The charts use published numerical summaries, with derived quantities identified in the data. The source references allow independent review of the interpretations. Font licenses are included in [public/fonts](public/fonts/).
