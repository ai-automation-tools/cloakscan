// Shared by the real popup (extension/popup.html) and the demo harness (../index.html).
// inExtension tells us which host we're in — every chrome.* call is guarded by it.
const inExtension = typeof chrome !== "undefined" && !!chrome?.scripting && !!chrome?.tabs;

const LABELS = {
  "color-match": "Color-matched text",
  offscreen: "Positioned off-screen",
  "zero-size": "Shrunk to invisible",
  "aria-hidden": "Hidden from screen readers",
  "html-comment": "Hidden in an HTML comment",
  "zero-width": "Zero-width characters",
  attribute: "Hidden in an attribute",
};

// A scan result as an Agent Security Suite inventory document (schemas/agent-inventory/v0.1.json).
// CloakScan finds no identities, so `identities` stays empty and each hit is filed against the page.
function toInventory(result, version) {
  return {
    schemaVersion: "0.1",
    generatedAt: result.scannedAt,
    producer: { name: "cloakscan", version, url: "https://github.com/ai-automation-tools/cloakscan" },
    identities: [],
    findings: result.findings.map((f, i) => ({
      id: `cloakscan-${i + 1}`,
      identityId: result.url,
      ruleId: `cloakscan/${f.type}`,
      severity: f.confidence === "high" ? "high" : "medium",
      title: LABELS[f.type] || f.type,
      evidence: `Hidden text on ${result.url}: "${f.snippet}"`,
      references: [result.url],
    })),
  };
}

// What the extension keeps between popup opens: the findings with snippets cut short, tied to
// the tab and page they came from, and none of the page's visible text.
const STORED_SNIPPET_CHARS = 60;
function toStored(result, tabId) {
  return {
    tabId,
    url: result.url,
    scannedAt: result.scannedAt,
    findings: result.findings.map(({ type, confidence, snippet }) => ({
      type,
      confidence,
      snippet: snippet.length > STORED_SNIPPET_CHARS ? `${snippet.slice(0, STORED_SNIPPET_CHARS)}…` : snippet,
    })),
  };
}

function initCloakScanPopup(root = document) {
  const scanBtn = root.getElementById("cs-scan-btn");
  const copyBtn = root.getElementById("cs-copy-btn");
  const exportBtn = root.getElementById("cs-export-btn");
  const statusEl = root.getElementById("cs-status");
  const summaryEl = root.getElementById("cs-summary");
  const listEl = root.getElementById("cs-findings");

  if (!scanBtn) return; // markup not mounted yet (demo panel starts closed)

  let lastResult = null;

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function riskClass(count) {
    if (count === 0) return "clear";
    if (count <= 2) return "caution";
    return "high";
  }

  function render(result) {
    lastResult = result;
    const { findings } = result;
    summaryEl.textContent = findings.length === 0
      ? "Nothing hidden found"
      : `${findings.length} hidden instruction${findings.length === 1 ? "" : "s"} found`;
    summaryEl.className = `cs-summary ${riskClass(findings.length)}`;

    listEl.innerHTML = "";
    findings.forEach((f) => {
      const li = document.createElement("li");
      li.className = `cs-finding confidence-${f.confidence}`;
      li.innerHTML = `<span class="cs-tag">${escapeHtml(LABELS[f.type] || f.type)}</span><p>"${escapeHtml(f.snippet)}"</p>`;
      listEl.appendChild(li);
    });

    copyBtn.disabled = !result.cleanedText;
    exportBtn.disabled = false;
    statusEl.textContent = `Scanned at ${new Date(result.scannedAt).toLocaleTimeString()}`
      + (result.cleanedText === undefined ? ". Scan again to copy the text." : "");
  }

  async function scanExtension() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content.js"],
    });
    // storage.session lives in memory: nothing is written to disk, and quitting Chrome clears it.
    await chrome.storage.session.set({ cloakscanLastResult: toStored(result, tab.id) });
    render(result);
  }

  async function scanDemo() {
    // The demo harness (../script.js) defines this loader; the extension never calls it.
    const data = await window.__cloakscanLoadSampleData();
    const result = { ...data.scanResult, scannedAt: new Date().toISOString() };
    render(result);
    // The real extension would have just modified the live page via content.js.
    // Here we tell the harness to fake that same effect on the mock page below.
    document.dispatchEvent(new CustomEvent("cloakscan:scanned", { detail: result }));
  }

  scanBtn.addEventListener("click", async () => {
    scanBtn.disabled = true;
    statusEl.textContent = "Scanning…";
    try {
      await (inExtension ? scanExtension() : scanDemo());
    } catch (err) {
      statusEl.textContent = "Scan failed — reload the page and try again";
      console.error("CloakScan scan failed", err);
    } finally {
      scanBtn.disabled = false;
    }
  });

  async function copyText(text) {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // fall through to the execCommand fallback below
      }
    }
    if (typeof document.execCommand !== "function") return false;
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    let ok;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    textarea.remove();
    return ok;
  }

  copyBtn.addEventListener("click", async () => {
    if (!lastResult?.cleanedText) return;
    const ok = await copyText(lastResult.cleanedText);
    const original = copyBtn.textContent;
    copyBtn.textContent = ok ? "Copied" : "Copy failed — select manually";
    setTimeout(() => { copyBtn.textContent = original; }, 1200);
  });

  // Saved as a local download from a blob: URL, so no network and no `downloads` permission.
  exportBtn.addEventListener("click", () => {
    if (!lastResult) return;
    const version = inExtension ? chrome.runtime.getManifest().version : "demo";
    const json = JSON.stringify(toInventory(lastResult, version), null, 2);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    link.download = `cloakscan-findings-${lastResult.scannedAt.slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });

  if (inExtension) {
    // Show the last scan only on the tab and page it came from. Opened anywhere else (the tab
    // closed, navigated away, or this is another tab), the popup drops it instead.
    Promise.all([
      chrome.storage.session.get("cloakscanLastResult"),
      chrome.tabs.query({ active: true, currentWindow: true }),
    ]).then(([{ cloakscanLastResult: saved }, [tab]]) => {
      if (!saved) return;
      if (saved.tabId === tab?.id && saved.url === tab?.url) render(saved);
      else chrome.storage.session.remove("cloakscanLastResult");
    });
  }
}

if (inExtension) {
  document.addEventListener("DOMContentLoaded", () => initCloakScanPopup(document));
} else if (typeof window !== "undefined") {
  // The demo harness mounts the popup markup dynamically, then calls this itself.
  window.initCloakScanPopup = initCloakScanPopup;
}
