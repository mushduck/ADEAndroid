import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Capacitor } from "@capacitor/core";
import { Share } from "@capacitor/share";

const STORAGE_KEYS = {
  MODE: "ade-custom-export-mode",
  SUBDIR: "ade-custom-export-subdir",
};

const DEFAULT_SUBDIR = "ADEndgame";

export const EXPORT_LOCATION_MODES = ["documents", "external", "share"];

export function sanitizeSubdir(raw) {
  if (typeof raw !== "string") return "";
  const cleaned = raw
    .replace(/\\/gu, "/")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f:*?"<>|]/gu, "")
    .split("/")
    .map(part => part.trim())
    .filter(part => part.length > 0 && part !== "." && part !== "..")
    .join("/");
  return cleaned.slice(0, 64);
}

export function sanitizeNativeFilename(filename) {
  const safe = String(filename || "AD Save.txt")
    .replace(/#/gu, "No.")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f:*?"<>|\\/]/gu, "_")
    .trim();
  return safe || "AD Save.txt";
}

function readLocalStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (err) {
    return null;
  }
}

function writeLocalStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    // Ignore storage quota or private-mode errors
  }
}

export const FileExportConfig = {
  get isNative() {
    return Capacitor.isNativePlatform();
  },

  getMode() {
    const saved = readLocalStorage(STORAGE_KEYS.MODE);
    return EXPORT_LOCATION_MODES.includes(saved) ? saved : "documents";
  },

  setMode(mode) {
    const nextMode = EXPORT_LOCATION_MODES.includes(mode) ? mode : "documents";
    writeLocalStorage(STORAGE_KEYS.MODE, nextMode);
    return nextMode;
  },

  cycleMode() {
    const curr = this.getMode();
    const next = EXPORT_LOCATION_MODES[(EXPORT_LOCATION_MODES.indexOf(curr) + 1) % EXPORT_LOCATION_MODES.length];
    return this.setMode(next);
  },

  getSubdir() {
    const saved = readLocalStorage(STORAGE_KEYS.SUBDIR);
    if (saved === null) return DEFAULT_SUBDIR;
    return sanitizeSubdir(saved);
  },

  setSubdir(raw) {
    const clean = sanitizeSubdir(raw);
    writeLocalStorage(STORAGE_KEYS.SUBDIR, clean);
    return clean;
  },

  getModeLabel(mode = this.getMode()) {
    switch (mode) {
      case "documents":
        return "Public Documents";
      case "external":
        return "App Storage";
      case "share":
        return "System Share / Save As";
      default:
        return "Public Documents";
    }
  },

  getDisplayPath(mode = this.getMode(), subdir = this.getSubdir()) {
    const cleanSubdir = sanitizeSubdir(subdir);
    const suffix = cleanSubdir ? `${cleanSubdir}/` : "";
    switch (mode) {
      case "documents":
        return `Documents/${suffix}`;
      case "external":
        return `Android/data/com.antimatterdimensions.endgame/files/${suffix}`;
      case "share":
        return "Opens system share / save dialog on export";
      default:
        return `Documents/${suffix}`;
    }
  }
};

function triggerWebDownload(filename, text, successMessage) {
  const pom = document.createElement("a");
  let objectUrl = null;
  try {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    objectUrl = URL.createObjectURL(blob);
    pom.setAttribute("href", objectUrl);
  } catch (err) {
    pom.setAttribute("href", `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`);
  }
  pom.setAttribute("download", filename);
  pom.style.display = "none";
  document.body.appendChild(pom);
  pom.click();
  document.body.removeChild(pom);
  if (objectUrl) {
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
  GameUI.notify.info(successMessage || "Successfully downloaded file to your device");
}

async function shareViaCache(filename, text, title) {
  const cachePath = `exports/${filename}`;
  const res = await Filesystem.writeFile({
    path: cachePath,
    data: text,
    directory: Directory.Cache,
    encoding: Encoding.UTF8,
    recursive: true
  });
  try {
    await Share.share({
      title: title || "Export Save",
      dialogTitle: title || "Choose where to save or share file",
      files: [res.uri]
    });
    GameUI.notify.info("Opened system share / save dialog");
  } catch (err) {
    if (/cancel/iu.test(String(err?.message || err))) {
      GameUI.notify.info("Cancelled sharing / saving file");
      return;
    }
    throw err;
  }
}

async function ensureDocumentsPermission() {
  try {
    const status = await Filesystem.checkPermissions();
    if (status?.publicStorage !== "granted") {
      await Filesystem.requestPermissions();
    }
  } catch (err) {
    // Non-fatal on Android 13+ where scoped storage does not require legacy permission
  }
}

export async function exportTextFile(filename, text, options = {}) {
  if (!Capacitor.isNativePlatform()) {
    triggerWebDownload(filename, text, options.successWebMessage);
    return;
  }

  const safeName = sanitizeNativeFilename(filename);
  const mode = FileExportConfig.getMode();
  const subdir = FileExportConfig.getSubdir();

  if (mode === "share") {
    try {
      await shareViaCache(safeName, text, options.title);
    } catch (err) {
      GameUI.notify.error(`Failed to share/save file: ${err?.message || err}`, 8000);
    }
    return;
  }

  const directory = mode === "documents" ? Directory.Documents : Directory.External;
  const relPath = subdir ? `${subdir}/${safeName}` : safeName;

  if (directory === Directory.Documents) {
    await ensureDocumentsPermission();
  }

  try {
    await Filesystem.writeFile({
      path: relPath,
      data: text,
      directory,
      encoding: Encoding.UTF8,
      recursive: true
    });
    const displayPath = FileExportConfig.getDisplayPath(mode, subdir);
    GameUI.notify.info(`Save exported to: ${displayPath}${safeName}`, 8000);
  } catch (writeErr) {
    try {
      GameUI.notify.info("Direct file write failed, trying system share / save...", 4000);
      await shareViaCache(safeName, text, options.title);
    } catch (shareErr) {
      GameUI.notify.error(`Failed to export file: ${writeErr?.message || shareErr?.message || writeErr}`, 8000);
    }
  }
}
