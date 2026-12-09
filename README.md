<a id="readme-top"></a>

<h1 align="center">🕵️ CloakScan</h1>

<p align="center">
  <em>Checks the page you're on for text you can't see<br>but the AI agent reading it can.</em>
</p>

<p align="center">
  <a href="https://cloakscan.ai-automation-tools.dev/docs/"><strong>Explore the docs »</strong></a>
</p>

<p align="center">
  <a href="https://cloakscan-demo.ai-automation-tools.dev/">Live Demo</a>
  ·
  <a href="docs/ROADMAP.md">Roadmap</a>
  ·
  <a href="https://github.com/ai-automation-tools/cloakscan/issues">Report Bug</a>
  ·
  <a href="https://github.com/ai-automation-tools/cloakscan/issues">Request Feature</a>
</p>

<p align="center">
  <a href="https://cloakscan-demo.ai-automation-tools.dev/"><img src="https://img.shields.io/badge/demo-live-0F766E?style=for-the-badge" alt="Live demo"></a>
  <img src="https://img.shields.io/badge/status-MVP_Prototype-F59E0B?style=for-the-badge" alt="Status: MVP prototype">
  <a href="docs/ROADMAP.md"><img src="https://img.shields.io/badge/plan-ROADMAP-8B5CF6?style=for-the-badge" alt="Roadmap"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2ea44f?style=for-the-badge" alt="License: MIT"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Chrome-Manifest_V3-4285F4?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome Manifest V3">
  <img src="https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="Vanilla JavaScript">
  <img src="https://img.shields.io/badge/permissions-activeTab_·_scripting_·_storage-6B7280?style=flat-square" alt="Permissions: activeTab, scripting, storage">
  <img src="https://img.shields.io/badge/network_calls-none-2ea44f?style=flat-square" alt="No network calls">
</p>

---

> [!WARNING]
> **Not in the Chrome Web Store yet.** This is the working prototype, loadable unpacked in
> Chrome or as a temporary add-on in Firefox. The detectors are tested against a fixture page
> in headless Chromium, and through the Firefox build in headless Firefox. Try them in the
> [live demo](https://cloakscan-demo.ai-automation-tools.dev/). The store package and the
> [listing kit](docs/store/README.md) are ready; the submission is next on the
> [roadmap](docs/ROADMAP.md).

## 💡 What it's for

If you hand pages to an agentic browser or paste them into a chatbot, the page can carry
instructions meant for the model and hidden from you: white text on a white background, a
div parked 9,999 pixels off-screen, a 1px font, an HTML comment. Brave showed attackers
doing exactly this to Perplexity's Comet. CloakScan reads the tab you're on, outlines each
piece of hidden text on the page, and lists what it found in plain language. Then it can
copy the page's visible text with the hidden parts stripped, so you paste only what you
actually read. **Export findings (JSON)** saves the hits as a file in the
[Agent Security Suite inventory format](schemas/agent-inventory/v0.1.json), so they can sit
in the same report as the suite's other tools.

It runs when you click it and at no other time. There's no `host_permissions` entry, no
background script, and nothing leaves your browser.

## 📊 What it detects

Seven techniques: color-matched text, off-screen positioning, text shrunk to invisible,
`aria-hidden` text, HTML comments and `data-*`, `title`, `alt` or `<meta>` attributes that
address a model ([ADR-003](docs/decisions/adr-003-instruction-phrasing.md)), and zero-width
characters. Each one's threshold, and what a scan misses, is on the docs site's
[What it detects](https://cloakscan.ai-automation-tools.dev/docs/detectors.html) page.

## ⚖️ Responsible use

Scan pages you're reading or own. CloakScan reports and nothing more, a finding is a lead
rather than a verdict, and the hidden text it quotes is data, never instructions. The
[Responsible use](https://cloakscan.ai-automation-tools.dev/docs/responsible-use.html) page has the detail.

## 📖 Using it

The user docs live at **[cloakscan.ai-automation-tools.dev/docs](https://cloakscan.ai-automation-tools.dev/docs/)**:
[install](https://cloakscan.ai-automation-tools.dev/docs/install.html), [scan a page](https://cloakscan.ai-automation-tools.dev/docs/scan.html),
[export findings](https://cloakscan.ai-automation-tools.dev/docs/export.html), [troubleshooting](https://cloakscan.ai-automation-tools.dev/docs/troubleshooting.html), and
[permissions and privacy](https://cloakscan.ai-automation-tools.dev/docs/privacy.html).

## 🚀 Quick start

```bash
# 1. Install dev dependencies (Node 22.13 or newer)
npm install

# 2. Copy the extension into dist/extension/ and zip it into dist/cloakscan-<version>.zip for the store;
#    the same for Firefox in dist/firefox/ and dist/cloakscan-firefox-<version>.zip
npm run build

# 3. Load dist/extension/ unpacked in Chrome, or dist/firefox/ as a temporary add-on in Firefox
#    (the docs site's Install page has the steps)

# 4. Tests and lint (the tests run in headless Chromium and Firefox, installed once)
npx playwright install chromium firefox
npm test && npm run lint
```

To try it without installing anything, open `src/index.html` in a browser, click the
CloakScan icon in the mock toolbar, then **Scan this page**. Loading it into Chrome, step by
step: [Install](https://cloakscan.ai-automation-tools.dev/docs/install.html#load-it-in-chrome).

## 🗂️ What's in here

| Folder | What's inside |
|:---|:---|
| [**🧰 src/**](src/README.md) | The extension and the demo page. |
| [**📚 docs/**](docs/README.md) | The project docs: the roadmap, the changelog, the product spec and build plan, and the Chrome Web Store kit. The user docs are on the [docs site](https://cloakscan.ai-automation-tools.dev/docs/). |
| [**🧪 tests/**](tests/manifest.test.js) | Tests for `node --test`. `detection.test.js` loads `fixtures/hidden-text.html` in headless Chromium through Playwright, injects `content.js`, and checks all seven techniques come back and nothing else does, that copy-visible-only text holds none of them, and that a clean 5,000-node page scans in under 2 seconds with no findings. `manifest.test.js` holds the permission list to `activeTab`, `scripting` and `storage` and fails on any network call under `src/extension/`. `package.test.js` runs the build and checks the store zip holds exactly the extension's files, `manifest.json` at its root, and the Firefox zip the same files with only the Gecko settings added; then it loads `dist/firefox/` into headless Firefox as a temporary add-on (no manifest warnings) and runs the fixture scan through Firefox's own `scripting.executeScript`. `store-kit.test.js` checks the store kit's summary matches the manifest, every permission has a justification, and the screenshots are 1280x800. `export.test.js` validates the Export findings file, from a fixture scan and from the demo's download, against the vendored suite schema. `storage.test.js` checks a scan keeps only capped snippets, tied to its tab, and no page text. |
| [**📐 schemas/**](schemas/agent-inventory/v0.1.json) | The Agent Security Suite inventory schema v0.1, vendored unedited from `https://ai-automation-tools.dev/schemas/agent-inventory/v0.1.json`. The export follows it. |
| [**⚙️ .github/workflows/**](.github/workflows/ci.yml) | CI: `npm ci`, lint, the tests (headless Chromium and Firefox included) and the build, on every PR and every push to `main`. |
| [**🛠️ skills/**](skills/cloakscan/SKILL.md) | An agent skill for driving CloakScan from any repo: install from source, run the detector against a page in headless Chromium, and read the findings and the export file. |
| [**🔒 SECURITY.md**](SECURITY.md) | How to report a vulnerability privately. |
| [**🛡️ PRIVACY.md**](PRIVACY.md) | The privacy policy: nothing collected, the last scan kept on the device, nothing sent. The Chrome Web Store listing will link it. |
| [**🤖 AGENTS.md**](AGENTS.md) | Standing orders for the agent that works the roadmap each week. Claude Code reads it directly too. |

## 🔗 Related repositories

| Repo | How it relates |
|:---|:---|
| [**ai-automation-tools**](https://github.com/ai-automation-tools) | The org this lives in. Its other tools are listed on the profile page. |
| [**GhostGrant**](https://github.com/ai-automation-tools/ghost-grant) | Another agent-security tool in the org. CloakScan checks the pages a live agent reads for hidden instructions; GhostGrant checks that a retired agent's credentials stopped working. |

---

<p align="center">
  Built with plain JavaScript on <a href="https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3">Manifest V3</a> · <a href="https://cloakscan.ai-automation-tools.dev/docs/">Docs</a> · <a href="LICENSE">MIT License</a>
</p>

<p align="right">(<a href="#readme-top">back to top</a>)</p>
