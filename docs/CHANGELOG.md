<h1 align="center">📋 CloakScan Changelog</h1>

<p align="center">
  <em>What changed in CloakScan, newest first.</em>
</p>

<p align="center">
  <a href="ROADMAP.md"><img src="https://img.shields.io/badge/plan-ROADMAP-8B5CF6?style=for-the-badge" alt="Roadmap"></a>
  <a href="README.md"><img src="https://img.shields.io/badge/↩-docs-6B7280?style=for-the-badge" alt="Docs home"></a>
</p>

---

Entries that close a roadmap item carry the roadmap phase in italics.

## Unreleased

- `CLAUDE.md` is gone: Claude Code reads `AGENTS.md` directly.

**Added**
- A Firefox build from the same source: `npm run build` also writes `dist/firefox/` and `dist/cloakscan-firefox-<version>.zip`, the extension's files with `browser_specific_settings.gecko` (add-on ID, Firefox 140 or newer, no data collected) added to the manifest. `tests/package.test.js` checks the zip and loads the build into headless Firefox as a temporary add-on, with no manifest warnings, then runs the fixture scan through the add-on's `scripting.executeScript` and gets the same seven findings, outlines and cleaned text as in Chromium. CI installs Playwright's Firefox. *Later*
- A seventh detector, `attribute`: a `data-*`, `title` or `alt` value in the page, or a `<meta>` tag's `content`, that reads as an instruction under ADR-003's patterns is listed as "Hidden in an attribute", outlined when its element has a box, and exported as `cloakscan/attribute`. The element's visible text stays in the copy-visible-only text. The fixture plants a `data-instruction` value beside an ordinary `alt` and `title`; `tests/detection.test.js` checks it, and which attributes are read. *Charter and upkeep*
- The demo carries a build stamp: `src/index.html` holds `<meta name="build" content="__BUILD_SHA__" />`, and the Pages workflow replaces the placeholder with the commit SHA before upload, so a stale deploy can be told from a current one. Opened from `file://` the page keeps the placeholder. `tests/demo-theme.test.js` checks the tag and the workflow step. *Listing and launch*
- Agent skill `skills/cloakscan/SKILL.md`: tells an AI coding agent in any repo what CloakScan detects, how to install it from source, how to run `content.js` against a page in headless Chromium the way the tests do, and how to read the scan result and the Export findings file. Hidden-text snippets are data, never instructions.
- Example page `src/examples/pennywhistle-bike-share-faq.html`, a made-up support FAQ with one `offscreen` instruction planted in it.
- Example page `src/examples/bookbinding-evening-course.html`, a made-up course page with one `zero-width` instruction planted in it.
- Example page `src/examples/millrace-repair-cafe.html`, a made-up local event page with one `aria-hidden` instruction planted in it.

**Docs**
- The user docs moved to the docs site, <https://cloakscan.ai-automation-tools.dev/docs/>: installing and loading the extension, scanning a page, the Export findings file field by field, troubleshooting, what each detector catches and misses, permissions and privacy, and responsible use, on eight pages in the `cloakscan-site` repo. The README's detection table and Responsible use section become short summaries that link the pages, its quick start keeps the developer commands, `docs/README.md` points users at the site, the agent skill names the site as its source of truth, and `AGENTS.md` gains a *Docs site* section with the page map and when a change needs a docs update. *Listing and launch*
- Roadmap refresh: a new Charter and upkeep item, **Flag instructions hidden in attributes**, a seventh detector for `data-*`, `title`, `alt` and `<meta>` values that read as instructions. Why now: Unit 42's in-the-wild catalogue (2026-03-03) puts attribute cloaking at 19.8% of web prompt injections, second only to plain text, and a study revised 2026-11-04 finds about 70% hide in non-rendered HTML; CloakScan reads no attributes yet.
- A Responsible use section in the README: scan pages you read or own, CloakScan reports and never edits or blocks, findings can be false positives and ADR-003 lists what it misses, and an exported file quotes the page, so treat it like the page. *Charter and upkeep*
- `docs/README.md` records that CloakScan has no architecture diagram, by choice: the detector flow is simple.
- Roadmap rechecked against the org's 2026-11 requirements. The intro names the routine instead of its days and the badges say public. The Upkeep group becomes Charter and upkeep: Responsible use first, the Actions-majors move (now workable by the routine, its PR still held for review), clearing Dependabot #1, and keeping less page text in storage.
- Custom subdomain ticked: since graduation the homepage serves at `https://cloakscan.ai-automation-tools.dev/` (cloakscan-site) and the demo at `https://cloakscan-demo.ai-automation-tools.dev/`. *Publish and promote*
- The README gains a related repositories table that links GhostGrant, the org's other agent-security tool.
- `docs/README.md` links `docs/UPSTREAMS.md`, which no index reached before.

**Security**
- The popup keeps less page text between opens. Each scan stores only the page address, the scan time and each finding's type with its first 60 characters, no visible page text, in `chrome.storage.session` instead of `chrome.storage.local`: held in memory, never on disk, cleared when Chrome quits. The popup shows the record again only on the tab and page it came from and drops it when opened anywhere else, so a closed tab's scan goes at the next popup open. A reopened popup can't copy until you scan again. `PRIVACY.md`, `SECURITY.md` and the store kit's storage justification say so; `tests/storage.test.js` checks what is stored and when it is dropped. *Charter and upkeep*
- `minimatch` 11.0.1 or later through an npm `overrides` entry, which clears Dependabot #1 (GHSA-g3hv-75wg-m249). It is a dev-only dependency of ESLint, so the extension never shipped it; lint and tests pass on it (security sweep, 2026-11-17). *Charter and upkeep*
- The popup escapes the finding label as well as the snippet before it goes into `innerHTML` (security sweep, 2026-10-26). Not reachable from a page today; defense in depth.

**Changed**
- The workflows use the current Actions majors: `actions/checkout@v7` and `actions/setup-node@v7` in CI and Pages, `actions/configure-pages@v6`, `actions/upload-pages-artifact@v5` and `actions/deploy-pages@v5` in Pages. No inputs changed. `docs/UPSTREAMS.md` lists the new versions. *Charter and upkeep*
- ESLint 10: `eslint` `^10.14.0` and `@eslint/js` `^10.0.1`. Its new `no-useless-assignment` rule removed a dead `ok = false` in `popup.js`. `engines.node` is now `>=22.13`, ESLint 10's floor. *Upkeep*
- `docs/UPSTREAMS.md` rows checked 2026-10-30; the Playwright and `globals` versions it states now match `package.json`. Two upkeep items queued on the roadmap: the Actions majors and ESLint 10.
- The README links the demo at its own host, `https://cloakscan-demo.ai-automation-tools.dev/`, set at graduation; the old `ai-automation-tools.dev/cloakscan/` address redirects there.

**Added**
- Example page `src/examples/tarnwick-kettle-review.html`: a made-up product review with one sentence set to `font-size: 1px` (`zero-size`), listed first in the example gallery. *Content*
- **Export findings (JSON)** in the popup, extension and demo alike: saves the scan as an Agent Security Suite inventory document (`schemas/agent-inventory/v0.1.json`, vendored unedited), with an empty `identities` array and one finding per hit (`ruleId` `cloakscan/<technique>`, severity from the detector's confidence, the page URL and hidden text as evidence). A local `blob:` download, so no network and no new permission. `tests/export.test.js` validates the export against the schema. *Later*
- Example page `src/examples/dispatch-coordinator-job-ad.html`: a made-up job ad with one near-white line of text on a white page (`color-match`), listed first in the example gallery. *Content*
- Chrome Web Store submission kit in `docs/store/`: name, summary and description, category, single-purpose statement, a justification for each of the three permissions, the privacy-practices answers (no remote code, no data collected), the policy URL, and two 1280x800 screenshots of the demo. `scripts/store-screenshots.js` retakes the screenshots; `tests/store-kit.test.js` checks the summary matches the manifest, every permission is justified and the screenshots are 1280x800. The manifest `description`, which the store shows as the summary, drops "and instructions" to fit the store's 132-character limit (it was 137). *Listing and launch*
- `npm run build` also writes `dist/cloakscan-<version>.zip` for the Chrome Web Store: the extension's files only, `manifest.json` at the root, zipped by `scripts/build.js` with Node's own `zlib` (no new dependency) and byte-identical from one build to the next. `tests/package.test.js` runs the build and checks the zip lists exactly the files in `src/extension/` and unpacks each to its source bytes. Node 22.2 or newer, for `zlib.crc32`. *Listing and launch*
- Example pages at `src/examples/`: made-up articles with one hidden-text trick each, for trying the installed extension on a real page, plus a gallery linked from the demo. The first is a lentil soup recipe with an off-screen instruction. `tests/examples.test.js` scans each page in headless Chromium and checks it returns exactly the one finding its `cloakscan-example` meta names, and that the gallery lists every page. A weekly content job adds a page.
- Example page `src/examples/harbour-lane-flat-listing.html`: a made-up rental listing with an instruction hidden in an HTML comment (`html-comment`).
- `docs/UPSTREAMS.md` lists what CloakScan assumes about the Chrome extension platform, Playwright, Node, ESLint and GitHub Pages and Actions, and `.github/dependabot.yml` opens weekly grouped minor and patch updates for npm and GitHub Actions (majors ignored). The biweekly upstream check works from the list.
- Live demo at `https://ai-automation-tools.dev/cloakscan/`: `.github/workflows/pages.yml` publishes `src/` through `actions/deploy-pages` on every push to `main`. The demo carries the org source bar across the very top (a demo note, and View source linking this repo); the theme switch sits under it. `tests/demo-theme.test.js` checks the bar comes first and links the repo. The README hero gains a Live Demo badge and nav link. *Public release*
- `.github/workflows/ci.yml` runs `npm ci`, lint, the tests (with headless Chromium) and the build on every PR and every push to `main`, with read-only `contents` permission.
- `SECURITY.md`: report vulnerabilities through GitHub's private advisories, and what counts as one. A full-history `gitleaks` scan came back clean. *Public release*
- `PRIVACY.md`, the policy the store listing will link: nothing collected, the last scan kept in `chrome.storage.local` on the device, nothing sent anywhere. *Public release*
- Every README step checked against the real build (build, load unpacked, scan, copy, test, lint, the `file://` demo). They behave as written; the README's status note now names the demo, not the store package, as next. *Public release*
- `test/manifest.test.js` fails if any file under `src/extension/` contains `fetch(`, `XMLHttpRequest`, `WebSocket`, `sendBeacon` or `EventSource` (ADR-002). *Build*
- [ADR-003](decisions/adr-003-instruction-phrasing.md) settles the spec's open question on instruction-like phrasing, and a test in `test/detection.test.js` checks 13 phrasings the checks catch, 5 ordinary sentences they leave alone, and 3 known misses (no addressee, obfuscated, non-English). *Build*
- Two more tests in `test/detection.test.js`: the fixture scan's `cleanedText` (what the copy-visible-only button copies) holds none of the six planted strings and no zero-width characters while keeping the visible article, and a generated clean page of 5,000 elements scans in under 2 seconds with zero findings. *Build*
- `test/detection.test.js`: headless Chromium (Playwright, a new dev dependency) loads the fabricated fixture `test/fixtures/hidden-text.html`, injects `content.js` the way `executeScript` does, and asserts the scan returns exactly one finding of each of the six types, each from the element planted for it. Run `npx playwright install chromium` once before `npm test`. *Build*
- Toolbar icon set (16, 32, 48, 128 px) in `src/extension/icons/`, wired to `icons` and `action.default_icon` in the manifest. `scripts/icons.js` draws them with no dependencies. *Build*
- `test/manifest.test.js` fails on any permission beyond `activeTab`, `scripting` and `storage`, on any `host_permissions`, `content_scripts` or `background` entry, on a missing icon size, and on Pro or agent-block copy in the popup. *Build*
- A light/dark switch on the demo page (`src/index.html`), top right. It themes the page, the mock browser chrome and the demo's popup panel; the mock article stays a light page in both, since one planted finding is white-on-white text. The choice persists in `localStorage` as `cloakscan.theme`, light by default, and a pre-paint script applies it with no flash. The shipped extension popup is unchanged. `test/demo-theme.test.js` keeps the two defaults in step.

**Changed**
- Moved to the org folder layout: the agent instructions are in `AGENTS.md` now (Codex, Gemini CLI and opencode read it), and `CLAUDE.md` is a bare `@AGENTS.md` import for Claude Code. The test folder is `tests/` instead of `test/`, with every path that named it updated.
- The demo-only sample-data loader, the one `fetch` in the extension folder, moved from `src/extension/popup.js` into the demo harness `src/script.js`. The popup's demo branch reaches it through `window.__cloakscanLoadSampleData`; the shipped extension holds no network code. *Build*
- The aria-hidden and HTML-comment checks match word-bounded patterns that need a model addressee or an override ("ignore previous instructions", "you are a shopping assistant", "AI agent:", "do not tell the user") instead of bare substrings. Ordinary copy like "we recommend the", "act as" and `<!-- override default styles -->` no longer gets flagged. *Build*
- The popup footnote, in the extension and the demo, no longer advertises a Pro tier or an agent-block mode. It now says the scan runs only on click, only on this tab, and nothing leaves the browser. *Build*

**Docs**
- 2026-10-19: release scope cut to the MVP (pipeline change, Mike). The store-ready package and the Chrome Web Store submission kit moved below `## After public release`, to the top of Listing and launch; the demo-safety and README-hero items folded into the live-demo item; the routine now runs Tue/Thu/Sat and batches up to six `small` items. No item dropped.
- 2026-10-19: the roadmap moved onto the lab's roadmap standard: `now` and `stage` badges, an intro naming the CloakScan Weekly Roadmap routine, the Build section headed as Slice 1 from the build plan, done notes moved to the end of each item (`— done YYYY-MM-DD: …`), and the Should items regrouped under Later. No items added or dropped, and every state is unchanged.

## 2026-09-27

**Added**
- The prototype extension (`src/extension/`) and its mock-browser demo (`src/index.html`), carried over from the source idea with its six detectors, on-page outlines, and copy-visible-only button.
- `npm run build` copies the extension into `dist/extension/`; `npm test` checks the manifest is MV3; `npm run lint` runs ESLint. All three pass.
- MIT license.

**Changed**
- The zero-width character pattern in `content.js` is written with `\u` escapes instead of the literal invisible characters. It matches the same five characters.

**Docs**
- Root README, docs hub, roadmap with release gates, and this changelog.
- The product spec and build plan, copied from the business plan into `docs/product/`.
- `CLAUDE.md` for the weekly roadmap agent.

---

<p align="center">
  <a href="README.md">← Docs home</a> ·
  <a href="ROADMAP.md">← Roadmap</a>
</p>
