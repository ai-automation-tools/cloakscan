<h1 align="center">🗺️ Roadmap</h1>

<p align="center">
  <em>From a public, demoable CloakScan to a Chrome Web Store listing, a launch and a Firefox build.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/now-listing_and_launch-F59E0B?style=for-the-badge" alt="Now: listing and launch">
  <img src="https://img.shields.io/badge/stage-public_since_2026--10--26-2ea44f?style=for-the-badge" alt="Stage: public since 2026-10-26">
  <a href="README.md"><img src="https://img.shields.io/badge/↩-docs_home-6B7280?style=for-the-badge" alt="Back to docs"></a>
</p>

---

The CloakScan roadmap routine (`cloakscan-roadmap`) works this file top to bottom, one item per
run, as `roadmap/auto-` PRs: it takes the first open item that isn't `🔒 Needs owner` (or up to
six `small` ones), builds it and ticks it. **Every item above `## After public release` is a
release gate;** all of them were ticked when CloakScan went public on 2026-10-26. Ticking an
item adds its line to the [changelog](CHANGELOG.md) and updates any doc it made stale, in the
same commit.

Markers: `- [ ]` open, `- [-]` claimed by a run in progress, `- [x]` done, `- [!]` blocked
(the reason follows on the line). `small` marks docs or config a run can batch, up to six
per PR (untagged means a feature, one per run); `🔒 Needs owner` marks one only the owner can do.

The slices come from [product/build-plan.md](product/build-plan.md). Slice 0, the
prototype, is already in `src/`. The Chrome Web Store listing (Slice 3) and the launch
(Slice 4) sit below the release line: both need Mike's account and money, and the repo
plus its demo can go public without them. Since 2026-10-19 the store package and the submission
kit sit below the line too, at the top of Listing and launch: the repo and its demo go
public at the MVP, and the listing work follows before Mike submits.

## 🔨 Slice 1: Harden and test what already works

- [x] **Slice 1a: trim the prototype to the spec.** The popup footnote stops advertising a Pro tier and an agent-block mode (both on the spec's Won't list), in `src/extension/popup.html` and in the demo's copy of the popup markup in `src/script.js`. The manifest gets a 16/32/48/128 px icon set under `src/extension/icons/` and an `action.default_icon`. `tests/manifest.test.js` fails if the manifest declares any permission other than `activeTab`, `scripting` and `storage`, or any `host_permissions` or `content_scripts` entry. — done 2026-09-29: footnote rewritten in both copies, icon set drawn by `scripts/icons.js`, manifest test covers permissions, icons and the footnote
- [x] **Slice 1b: fixture detection test in a real browser.** A headless Chromium test (Playwright as a dev dependency) loads a fixture page carrying one planted example of each of the six techniques, injects `src/extension/content.js`, and asserts all six come back with the right `type`. jsdom won't do here: the detectors read computed styles and layout boxes, which jsdom doesn't calculate. `npm test` runs it. — done 2026-10-06: `tests/detection.test.js` runs `content.js` on `tests/fixtures/hidden-text.html` in headless Chromium and asserts exactly the six planted types, each from its planted element
- [x] **Slice 1c: copy-visible-only and scan latency.** Tests assert the fixture scan's `cleanedText` contains none of the six planted strings and no zero-width characters, and that a scan of a generated page of about 5,000 DOM nodes finishes in under 2 seconds. — done 2026-10-13: `tests/detection.test.js` checks the fixture's `cleanedText` holds no planted string or zero-width character, and that a clean 5,000-element page scans in about 0.2 s with zero findings
- [x] **Decide how the aria-hidden check spots instruction-like text.** The spec's open question, due before the public release. Write `docs/decisions/adr-003-instruction-phrasing.md` comparing the current hand-written keyword list with at least one alternative, pick one, and implement it with tests for phrasings it catches and ones it knowingly misses. English only, per the spec. — done 2026-10-16: [ADR-003](decisions/adr-003-instruction-phrasing.md) picks word-bounded patterns that need a model addressee or an override over the substring list; `tests/detection.test.js` covers 13 phrasings caught, 5 ordinary sentences the old list flagged, and 3 known misses
- [x] **No network code in the shipped extension.** The demo-only `loadSampleData` (it calls `fetch`) moves out of `src/extension/popup.js` into the demo harness. A test fails if any file under `src/extension/` contains `fetch(`, `XMLHttpRequest`, `WebSocket`, `sendBeacon` or `EventSource`. — done 2026-10-20: the loader lives in `src/script.js` now, and `tests/manifest.test.js` scans every file under `src/extension/` for the five network APIs

## 🚦 Public release

- [x] `small` **CI.** `.github/workflows/ci.yml` runs `npm ci`, `npm run lint`, `npm test` (including the headless browser test) and `npm run build` on push to `main` and on every PR, with an explicit `permissions: contents: read` block, and the latest run on `main` is green. — 2026-10-22: `.github/workflows/ci.yml` added and green on its PR run; tick once the first run on `main` after merge is green — done 2026-10-26: the CI run on `main` at `60319dd` (the #11 merge) is green
- [x] `small` **README usage matches the code.** Every step in the README (load unpacked, scan, copy, build, test) was run against the real build and behaves as written. — done 2026-10-22: build, load unpacked, scan, copy, test, lint and the `file://` demo all run against `dist/extension/` and behave as written; the toolbar click was stood in for by calling `executeScript` from the loaded popup page, since headless Chromium has no toolbar
- [x] `small` **Security.** `SECURITY.md` says how to report a vulnerability. A full-history secret scan (`gitleaks detect --log-opts="--all"` or equivalent) comes back clean, and the command and result are recorded in the PR that ticks this box. — done 2026-10-22: `SECURITY.md` points at GitHub private vulnerability reporting; `gitleaks detect --log-opts="--all"` scanned 17 commits, no leaks found
- [x] `small` **Privacy policy.** `PRIVACY.md` states what the extension collects (nothing), what it stores (the last scan, in `chrome.storage.local`, on the device) and what it sends anywhere (nothing). The Chrome Web Store requires a policy URL, and this file is it. — done 2026-10-22: `PRIVACY.md` at the repo root
- [x] **Live demo at `https://ai-automation-tools.dev/cloakscan/`.** Served by GitHub Pages from this repo through an `actions/deploy-pages` workflow publishing `src/`. A visitor opens the mock browser, clicks Scan, and sees the six findings outlined on the fabricated article with nothing to install. The org source bar sits across the very top, its note saying this is a demo and its View source link pointing at `https://github.com/ai-automation-tools/cloakscan`. Safe to publish: the article is fabricated and names no real person or retailer. No personal data, no local paths, and no network request other than the page loading its own files. The README hero's Live Demo badge and nav links resolve to the Pages URL above the fold. — done 2026-10-26: `.github/workflows/pages.yml` deploys `src/`; the source bar is the first element of `src/index.html`; the README hero links the demo

## After public release

Nothing below blocks go-live.

### 🛡️ Charter and upkeep

- [x] `small` **Responsible use.** A README section: scan pages you're reading or own, CloakScan reports and never edits or blocks, findings can be false positives (ADR-003's known misses), and exported findings carry page text, so treat the file as you would the page. — done 2026-11-17: a Responsible use section in `README.md`, between What it detects and Quick start
- [x] `small` **Move the workflows to the current Actions majors.** Bump `actions/checkout@v4` to `v7`, `actions/setup-node@v4` to `v7`, `actions/configure-pages@v5` to `v6`, `actions/upload-pages-artifact@v3` to `v5` and `actions/deploy-pages@v4` to `v5` in `.github/workflows/ci.yml` and `pages.yml`. Why: all five have newer majors as of 2026-10-30, and `deploy-pages` v5 and `configure-pages` v6 move their runtime to Node 24 (https://github.com/actions/deploy-pages/releases, https://github.com/actions/configure-pages/releases, https://github.com/actions/setup-node/releases, https://github.com/actions/checkout/releases, https://github.com/actions/upload-pages-artifact/releases). Touches a hold path (`.github/workflows/`), so the PR waits for Mike. Done when CI is green on the PR and the Pages deploy still publishes `src/`. — 2026-11-17: all five bumped in `ci.yml` and `pages.yml` on `roadmap/auto-2026-11-17` (no input changes needed); tick once CI is green on that PR and the first Pages deploy after merge publishes `src/` — done 2026-11-24: #38 merged as `7ee04c8`; CI and the Pages deploy on `main` at that commit are green, and the live demo serves `src/index.html` with its source bar
- [x] `small` **Clear Dependabot #1.** `"overrides": { "minimatch": "^11.0.1" }` in `package.json` (dev-only, as ghost-grant #18 and diff-carve #18 did), `npm install`, lint, test and build green, and the alert closes. — 2026-11-17: claimed by PR #37 (security/auto-2026-11-17), which adds the same override — done 2026-11-24: #37 merged as `067e525`; the override is in `package.json` and GitHub marks alert #1 fixed (2026-11-18)
- [x] `small` **Keep less page text.** Store the last scan's findings with snippets capped (or none) and clear it when the tab closes; `PRIVACY.md` updated; a test checks what's stored. Why: the security sweep (2026-11-10) flagged page text kept in `chrome.storage.local`. — done 2026-11-17: `popup.js` keeps the findings with snippets cut to 60 characters, no visible page text, in `chrome.storage.session` (memory only, gone when Chrome quits), tied to its tab and URL and dropped when the popup opens anywhere else, the nearest to "clear on tab close" without a background worker; `PRIVACY.md`, the store kit and `SECURITY.md` updated; `tests/storage.test.js` checks what is stored
- [x] `small` **Try ESLint 10.** Bump `eslint` and `@eslint/js` from `^9.39.5` to the 10.x line in `package.json`, and fix whatever `eslint.config.js` or the code trips on. Why: ESLint 10.0.0 (2026-02-06) removed eslintrc support, updated `eslint:recommended` and requires Node `^20.19.0 || ^22.13.0 || >=24`; 10.14.0 is current (https://github.com/eslint/eslint/releases/tag/v10.0.0). Done when `npm run lint`, `npm test` and `npm run build` pass; if the Node 22 pin in CI is below 22.13, raise it. — done 2026-11-03: `eslint` `^10.14.0` and `@eslint/js` `^10.0.1`; the new `no-useless-assignment` rule caught one dead `ok = false` in `popup.js`; `engines.node` raised to `>=22.13`, and CI's `node-version: 22` already resolves to the latest 22.x
- [x] **Flag instructions hidden in attributes.** A seventh detector in `src/extension/content.js`, type `attribute`: a `data-*`, `title` or `alt` attribute in the page body, or a `<meta>` tag's `content`, whose value reads as an instruction under ADR-003's patterns (`readsAsInstruction`) is listed, and outlined when its element has a box. The fixture page gains one planted `data-*` instruction and `tests/detection.test.js` expects it alongside the other six; an ordinary `alt` and `title` on the fixture stay unflagged and the clean 5,000-node page still gives zero findings; the export's `ruleId` is `cloakscan/attribute` and `tests/export.test.js` still validates; the README detection table gets the row. Done when `npm run lint`, `npm test` and `npm run build` pass. Why: in Unit 42's catalogue of web prompt injection seen in the wild, attribute cloaking (`data-instruction`, `data-cmd`) is 19.8% of cases, the most common concealment after plain visible text, and a 2026 study finds about 70% of injections sit in non-rendered HTML; CloakScan reads no attributes today. (source: https://unit42.paloaltonetworks.com/ai-agent-prompt-injection/, 2026-03-03; https://arxiv.org/abs/2604.27202, 2026-11-04) — done 2026-12-01: `content.js` reads `data-*`, `title` and `alt` in the body and `<meta content>` through `readsAsInstruction`, one `attribute` finding per matching value, outlined when the element has a box and left out of the cleaned-text strip; the fixture plants a `data-instruction` value next to an ordinary `alt` and `title`; `tests/detection.test.js` expects seven types and has an attribute-scope test, `tests/export.test.js` validates the seven-finding export; README, `src/README.md`, `AGENTS.md`, the store description, `SECURITY.md`, the skill and ADR-003 updated

### 🧩 Listing and launch (Slices 3 to 5)

- [x] **Store-ready package.** `npm run build` also writes `dist/cloakscan-<version>.zip` holding only the extension's files, with `manifest.json` at the zip root. A test checks the file list. No new runtime dependency. — done 2026-10-27: `scripts/build.js` writes `dist/cloakscan-0.1.0.zip` (9 files, `manifest.json` at the root) with Node's `zlib`; `tests/package.test.js` checks the file list and each file's bytes, and Python's `zipfile.testzip()` reads it clean
- [x] `small` **Chrome Web Store submission kit.** `docs/store/` holds the listing copy (short and long description), the single-purpose statement, a justification for each of the three permissions, answers to the privacy-practices form, and at least two 1280x800 screenshots taken from the demo. Everything Mike has to paste into the developer dashboard, and nothing he has to write. — done 2026-11-03: [`docs/store/README.md`](store/README.md) has every field in dashboard order and two 1280x800 demo screenshots, retaken by `scripts/store-screenshots.js`; `tests/store-kit.test.js` holds the summary to the manifest, the justifications to the permission list and the screenshots to 1280x800
- [x] **Docs site.** Move the user docs onto `https://cloakscan.ai-automation-tools.dev/docs/` (`cloakscan-site` repo `docs/`), per the org docs-site playbook (`org-docs/Docs/Playbooks/docs-site.md`) and the `docs-site` skill's "Move a repo's docs onto its site": convert the user guides, give the homepage a Docs link and card, delete the repo's copies and point every link at the pages, and add the *Docs site* section with its page map to `AGENTS.md`. Done when `https://cloakscan.ai-automation-tools.dev/docs/` answers 200 and lists every guide, `grep` finds no link to a deleted guide in either repo, and the PR body has its `Docs site:` line. — done 2026-12-08: the repo had no guide files, so the user docs came out of the README and the code: eight pages in `cloakscan-site` `docs/` (Introduction, Install, Scan a page, Export findings, Troubleshooting, What it detects, Permissions and privacy, Responsible use), paired site PR on `roadmap/auto-2026-12-08`; the homepage has a Docs nav link and card; the README's detection table and Responsible use section shrink to links to the pages; `AGENTS.md` has the *Docs site* section and page map; preview served over http with every page, asset and internal link 200. Live check after merge
- [ ] Register the org's Chrome Web Store developer account ($5 one-time, per ADR-001; not Mike's personal account). 🔒 Needs owner
- [ ] Submit the listing using `docs/store/` and see it through review. 🔒 Needs owner
- [x] **Stamp the demo build** *(Homepage refresh, 2026-11-09)* — **What:** add a `<meta name="build" content="<sha>">` tag to the demo's page, set to the commit SHA at deploy time, as Incubate's boilerplate does. `Get-SurfaceDrift.py` finds no build stamp on https://cloakscan-demo.ai-automation-tools.dev/, so a stale deploy can't be told from a current one. **Done when:** `Get-SurfaceDrift.py` shows the cloakscan demo `current` after a deploy. — 2026-11-24: `src/index.html` carries `<meta name="build" content="__BUILD_SHA__" />` and `pages.yml` swaps in `github.sha` before upload, on `roadmap/auto-2026-11-24`; `tests/demo-theme.test.js` checks both; done 2026-11-28: merged in #41 and deployed; the live demo's `<meta name="build">` serves `e41ed54c3d92`, the head of `main`, so the stamp reads `current`
- [ ] Once the listing is live: an "Install from Chrome Web Store" badge in the README hero, and the org front door links the listing instead of the demo alone.
- [ ] Pick the launch channel (Show HN, dev.to, r/artificial, or the front door only) and publish one launch post with a real before/after scan. 🔒 Needs owner
- [ ] Slice 5, post-launch fixes: triage every issue opened in the first four weeks after launch, and fix the ones that block normal use.
- [ ] 2027-03-22 check against the decision memo: under 100 installs despite a real launch means the distribution bet failed, and the ledger row moves to `rejected`. 🔒 Needs owner

### 📣 Publish and promote

- [x] Custom subdomain `cloakscan.ai-automation-tools.dev`. 🔒 Needs owner — done 2026-10-26 at graduation (cloakscan-site; demo on cloakscan-demo).

### 💰 Revenue

- [ ] Decide whether continuous scanning as a paid tier is worth scoping. Only if the 2027-03-22 check passes, and with its own ADR. 🔒 Needs owner

### 🔭 Later

- [x] **Findings in the Agent Security Suite format.** An "Export findings" action that saves the current page's hits as a document valid against the suite's [agent inventory schema v0.1](https://ai-automation-tools.dev/schemas/agent-inventory/v0.1.json) (vendored to `schemas/`, never edited): an empty `identities` array and one `findings[]` entry per hit, `ruleId` `cloakscan/<technique>`, severity, the page URL and hidden text as evidence. A test validates the export against the schema. Why: lets prompt-injection findings sit in the same report as the suite's identity findings. Optional; after the store listing. — done 2026-11-10: an "Export findings (JSON)" button in `src/extension/popup.js` (shared with the demo) downloads the document; schema vendored at `schemas/agent-inventory/v0.1.json`; `tests/export.test.js` validates a fixture scan, a clean page and the demo's download against it. Built ahead of the listing because every item above it is owner-only or waits on the listing
- [ ] Firefox build from the same source, loaded as a temporary add-on and passing the same fixture test. (A Should from the spec.)
- [ ] A shareable "page hygiene" report for teams auditing their own pages. Needs its own scoping note first, since a link implies hosting. (A Should from the spec.)

---

<p align="center">
  <a href="README.md">← Docs home</a> ·
  <a href="CHANGELOG.md">Changelog →</a>
</p>
