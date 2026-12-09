<a id="docs-top"></a>

<h1 align="center">📚 CloakScan Documentation</h1>

<p align="center">
  <em>What CloakScan is meant to do, the order it gets built in, and what has shipped so far.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/audience-builders-8B5CF6?style=for-the-badge" alt="Audience: builders">
  <a href="ROADMAP.md"><img src="https://img.shields.io/badge/plan-ROADMAP-2ea44f?style=for-the-badge" alt="Roadmap"></a>
  <a href="../README.md"><img src="https://img.shields.io/badge/↩-repository_root-6B7280?style=for-the-badge" alt="Repository root"></a>
</p>

---

> [!NOTE]
> **Using CloakScan?** The user docs (install, scanning a page, the export file, what each
> detector catches, permissions and troubleshooting) are on the docs site:
> **[cloakscan.ai-automation-tools.dev/docs](https://cloakscan.ai-automation-tools.dev/docs/)**. This folder holds the project docs.

## 🗺️ Planning

| Document | What's inside |
|:---|:---|
| [**🗺️ ROADMAP.md**](ROADMAP.md) | The release gates, one per weekly run, then the listing and launch work that waits until the repo is public. |
| [**📋 CHANGELOG.md**](CHANGELOG.md) | Every change, newest first. Roadmap items show up here the week they're ticked. |
| [**🔗 UPSTREAMS.md**](UPSTREAMS.md) | Every platform and tool CloakScan depends on, what the code assumes about each, and where to check it. |

## 📦 Product

| Section | What's inside |
|:---|:---|
| [**📦 product/**](product/README.md) | The v1 spec with its Won't list, and the five-slice build plan where the launch is the actual experiment. |

## 🧩 Chrome Web Store

| Document | What's inside |
|:---|:---|
| [**🧩 store/**](store/README.md) | The submission kit: listing copy, single-purpose statement, permission justifications, privacy-practices answers and two 1280x800 screenshots, ready to paste into the developer dashboard. |

## ⚖️ Decisions

| Document | What's inside |
|:---|:---|
| [**ADR-003: instruction phrasing**](decisions/adr-003-instruction-phrasing.md) | How the aria-hidden and comment checks decide text reads like an instruction, the options weighed, and what it misses on purpose. ADR-001 and ADR-002 stay in the private plan; `AGENTS.md` summarizes them. |

## 🧭 Diagrams

No architecture diagram, by choice. The detector flow is short (scan the page, run each check, list the findings), and [product/](product/README.md) and the code describe it well enough.

<p align="right">(<a href="#docs-top">back to top</a>)</p>

---

<p align="center">
  <a href="../README.md">← Repository home</a> ·
  <a href="ROADMAP.md">Next: Roadmap →</a>
</p>
