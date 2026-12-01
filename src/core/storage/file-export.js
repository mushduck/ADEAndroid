import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Capacitor } from "@capacitor/core";
import { Share } from "@capacitor/share";

const MODE_KEY = "ade-custom-export-mode";
const SUBDIR_KEY = "ade-custom-export-subdir";
export const EXPORT_LOCATION_MODES = ["documents", "external", "share"];

export function sanitizeSubdir(raw) {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/\\/gu, "/")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f:*?"<>|]/gu, "")
    .split("/")
    .map(p => p.trim())
    .filter(p => p && p !== "." && p !== "..")
    .join("/")
    .slice(0, 64);
}

export function sanitizeNativeFilename(filename) {
  // eslint-disable-next-line no-control-regex
  return String(filename || "AD Save.txt").replace(/#/gu, "No.").replace(/[\u0000-\u001f:*?"<>|\\/]/gu, "_").trim() || "AD Save.txt";
}

export const FileExportConfig = {
  get isNative() {
    return Capacitor.isNativePlatform();
  },
  getMode() {
    const saved = localStorage.getItem(MODE_KEY);
    return EXPORT_LOCATION_MODES.includes(saved) ? saved : "documents";
  },
  setMode(mode) {
    const next = EXPORT_LOCATION_MODES.includes(mode) ? mode : "documents";
    localStorage.setItem(MODE_KEY, next);
    return next;
  },
  cycleMode() {
    const curr = this.getMode();
    return this.setMode(EXPORT_LOCATION_MODES[(EXPORT_LOCATION_MODES.indexOf(curr) + 1) % EXPORT_LOCATION_MODES.length]);
  },
  getSubdir() {
    const saved = localStorage.getItem(SUBDIR_KEY);
    return saved === null ? "ADEndgame" : sanitizeSubdir(saved);
  },
  setSubdir(raw) {
    const clean = sanitizeSubdir(raw);
    localStorage.setItem(SUBDIR_KEY, clean);
    return clean;
  },
  getModeLabel(mode = this.getMode()) {
    return { documents: "Public Documents", external: "App Storage", share: "System Share / Save As" }[mode] || "Public Documents";
  },
  getDisplayPath(mode = this.getMode(), subdir = this.getSubdir()) {
    if (mode === "share") return "Opens system share / save dialog on export";
    const s = sanitizeSubdir(subdir);
    const suffix = s ? `${s}/` : "";
    return mode === "external" ? `Android/data/com.antimatterdimensions.endgame/files/${suffix}` : `Documents/${suffix}`;
  }
};

async function shareViaCache(filename, text, title) {
  const res = await Filesystem.writeFile({
    path: `exports/${filename}`,
    data: text,
    directory: Directory.Cache,
    encoding: Encoding.UTF8,
    recursive: true
  });
  try {
    await Share.share({ title: title || "Export Save", dialogTitle: title || "Choose where to save or share file", files: [res.uri] });
    GameUI.notify.info("Opened system share / save dialog");
  } catch (err) {
    if (/cancel/iu.test(String(err?.message || err))) {
      GameUI.notify.info("Cancelled sharing / saving file");
      return;
    }
    throw err;
  }
}

export async function exportTextFile(filename, text, options = {}) {
  if (!Capacitor.isNativePlatform()) {
    const pom = document.createElement("a");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    pom.href = url;
    pom.download = filename;
    pom.style.display = "none";
    document.body.appendChild(pom);
    pom.click();
    document.body.removeChild(pom);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    GameUI.notify.info(options.successWebMessage || "Successfully downloaded file to your device");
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
  if (directory === Directory.Documents) {
    const status = await Filesystem.checkPermissions().catch(() => null);
    if (status?.publicStorage !== "granted") await Filesystem.requestPermissions().catch(() => null);
  }
  try {
    await Filesystem.writeFile({
      path: subdir ? `${subdir}/${safeName}` : safeName,
      data: text,
      directory,
      encoding: Encoding.UTF8,
      recursive: true
    });
    GameUI.notify.info(`Save exported to: ${FileExportConfig.getDisplayPath(mode, subdir)}${safeName}`, 8000);
  } catch (writeErr) {
    try {
      GameUI.notify.info("Direct file write failed, trying system share / save...", 4000);
      await shareViaCache(safeName, text, options.title);
    } catch (shareErr) {
      GameUI.notify.error(`Failed to export file: ${writeErr?.message || shareErr?.message || writeErr}`, 8000);
    }
  }
}
