import { openExternalLink } from "@/utility/open-external-link";

export const APP_VERSION = "2.0.7.11";
export const UPDATE_RELEASES_URL = "https://github.com/mushduck/ADECheckUpdate/releases/latest";
const PAGES_BASE_URL = "https://mushduck.github.io/ADECheckUpdate";
const GITHUB_API_LATEST_URL = "https://api.github.com/repos/mushduck/ADECheckUpdate/releases/latest";
const REQUEST_TIMEOUT_MS = 5000;

export function parseVersion(versionStr) {
  if (typeof versionStr !== "string") return null;
  const match = versionStr.trim().match(/v?(\d+(?:\.\d+)*)/i);
  if (!match) return null;
  return match[1].split(".").map(part => parseInt(part, 10) || 0);
}

export function compareVersions(remote, local) {
  const a = parseVersion(remote);
  const b = parseVersion(local);
  if (!a || !b) return 0;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const numA = a[i] ?? 0;
    const numB = b[i] ?? 0;
    if (numA > numB) return 1;
    if (numA < numB) return -1;
  }
  return 0;
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...options,
      cache: "no-store",
      signal: controller.signal
    });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchVersionJson(ts) {
  const res = await fetchWithTimeout(`${PAGES_BASE_URL}/version.json?t=${ts}`);
  if (!res.ok) return null;
  const data = await res.json();
  if (!data || !data.version || !parseVersion(String(data.version))) return null;
  return {
    version: String(data.version).trim(),
    url: typeof data.url === "string" && data.url ? data.url : UPDATE_RELEASES_URL,
    notes: typeof data.notes === "string" ? data.notes.trim() : ""
  };
}

async function fetchVersionText(ts) {
  const res = await fetchWithTimeout(`${PAGES_BASE_URL}/version.txt?t=${ts}`);
  if (!res.ok) return null;
  const text = (await res.text()).trim();
  const match = text.match(/v?(\d+(?:\.\d+)+)/i);
  if (!match) return null;
  return {
    version: match[1],
    url: UPDATE_RELEASES_URL,
    notes: ""
  };
}

async function fetchPagesIndex(ts) {
  const res = await fetchWithTimeout(`${PAGES_BASE_URL}/?t=${ts}`);
  if (!res.ok) return null;
  const html = await res.text();
  const metaMatch = html.match(/<meta\s+name=["']ade-version["']\s+content=["']([^"']+)["']/i) ||
    html.match(/<meta\s+content=["']([^"']+)["']\s+name=["']ade-version["']/i);
  if (metaMatch && parseVersion(metaMatch[1])) {
    return {
      version: metaMatch[1].trim(),
      url: UPDATE_RELEASES_URL,
      notes: ""
    };
  }
  const stripped = html.replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .trim();
  const verMatch = stripped.match(/\bv?(\d+\.\d+\.\d+(?:\.\d+)?)\b/);
  if (!verMatch) return null;
  return {
    version: verMatch[1],
    url: UPDATE_RELEASES_URL,
    notes: ""
  };
}

async function fetchGitHubApiLatest() {
  const res = await fetchWithTimeout(GITHUB_API_LATEST_URL, {
    headers: { Accept: "application/vnd.github+json" }
  });
  if (!res.ok) return null;
  const data = await res.json();
  const raw = data?.tag_name || data?.name;
  if (!raw || !parseVersion(String(raw))) return null;
  return {
    version: String(raw).replace(/^v/i, "").trim(),
    url: typeof data.html_url === "string" && data.html_url ? data.html_url : UPDATE_RELEASES_URL,
    notes: typeof data.body === "string" ? data.body.trim().slice(0, 400) : ""
  };
}

async function fetchLatestReleaseInfo() {
  const ts = Date.now();
  const sources = [
    () => fetchVersionJson(ts),
    () => fetchVersionText(ts),
    () => fetchPagesIndex(ts),
    () => fetchGitHubApiLatest()
  ];
  for (const load of sources) {
    try {
      const info = await load();
      if (info) return info;
    } catch {
      // Try next fallback source silently
    }
  }
  return null;
}

function showUpdateModalWhenReady(info, immediate = false) {
  const payload = {
    currentVersion: APP_VERSION,
    latestVersion: info.version,
    downloadUrl: info.url || UPDATE_RELEASES_URL,
    notes: info.notes || ""
  };
  if (immediate) {
    Modal.updateAvailable.show(payload);
    return;
  }
  let attempts = 0;
  const tryShow = () => {
    if (GameUI.initialized && !ui.view.modal.current) {
      Modal.updateAvailable.show(payload);
      return;
    }
    attempts++;
    if (attempts < 20) {
      setTimeout(tryShow, 1000);
    }
  };
  tryShow();
}

export const UpdateChecker = {
  _pendingPromise: null,
  _promptedThisSession: false,

  get currentVersion() {
    return APP_VERSION;
  },

  openDownloadPage(url = UPDATE_RELEASES_URL) {
    openExternalLink(url || UPDATE_RELEASES_URL);
  },

  async check({ manual = false } = {}) {
    if (this._pendingPromise) return this._pendingPromise;
    if (!manual && this._promptedThisSession) return null;

    this._pendingPromise = (async () => {
      try {
        const info = await fetchLatestReleaseInfo();
        if (!info) {
          if (manual && GameUI.initialized) {
            GameUI.notify.error("Update check failed. Please check your connection and try again.");
          }
          return null;
        }
        if (compareVersions(info.version, APP_VERSION) > 0) {
          this._promptedThisSession = true;
          showUpdateModalWhenReady(info, manual);
          return info;
        }
        if (manual && GameUI.initialized) {
          GameUI.notify.info(`You are already on the latest version (v${APP_VERSION}).`);
        }
        return info;
      } catch {
        if (manual && GameUI.initialized) {
          GameUI.notify.error("Update check failed. Please check your connection and try again.");
        }
        return null;
      } finally {
        this._pendingPromise = null;
      }
    })();

    return this._pendingPromise;
  },

  checkOnStartup() {
    if (typeof player !== "undefined" && player.options?.checkUpdates === false) return;
    setTimeout(() => {
      this.check({ manual: false });
    }, 2500);
  }
};
