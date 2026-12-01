import { DEV } from "@/env";

window.NotImplementedError = class NotImplementedError extends Error {
  constructor() {
    super("The method is not implemented.");
    this.name = "NotImplementedError";
  }
};

function formatCrashError(err) {
  if (!err) return "Unknown error";
  if (typeof err === "string") return err;
  if (err instanceof Error) {
    const title = `${err.name || "Error"}: ${err.message || ""}`.trim();
    return err.stack ? `${title}\n${err.stack}` : title;
  }
  try {
    return String(err.message || JSON.stringify(err));
  } catch (e) {
    return String(err);
  }
}

function persistCrashLog(text) {
  try {
    localStorage.setItem("ade_last_crash", JSON.stringify({
      time: new Date().toISOString(),
      message: text
    }));
  } catch (e) {
    // Ignore storage quota or private mode errors
  }
}

function showDomCrashOverlay(text) {
  if (typeof document === "undefined" || !document.body) return;
  if (document.getElementById("ade-crash-overlay")) return;

  const overlay = document.createElement("div");
  overlay.id = "ade-crash-overlay";
  overlay.style.cssText = [
    "position: fixed",
    "inset: 0",
    "z-index: 2147483647",
    "background: rgba(10, 10, 15, 0.96)",
    "color: #f0f0f5",
    "display: flex",
    "flex-direction: column",
    "justify-content: center",
    "align-items: center",
    "padding: 20px",
    "box-sizing: border-box",
    "font-family: sans-serif"
  ].join("; ");

  const box = document.createElement("div");
  box.style.cssText = [
    "width: 100%",
    "max-width: 560px",
    "max-height: 85vh",
    "background: #161822",
    "border: 1px solid #ef5350",
    "border-radius: 10px",
    "padding: 16px",
    "box-sizing: border-box",
    "display: flex",
    "flex-direction: column",
    "gap: 12px"
  ].join("; ");

  const title = document.createElement("div");
  title.textContent = "Game Error Detected";
  title.style.cssText = "font-size: 18px; font-weight: bold; color: #ff8a80;";

  const desc = document.createElement("div");
  desc.textContent = "Please copy the error details below for troubleshooting. This log was also saved locally (localStorage: ade_last_crash):";
  desc.style.cssText = "font-size: 13px; line-height: 1.5; color: #cfd8dc;";

  const pre = document.createElement("pre");
  pre.textContent = text;
  pre.style.cssText = [
    "margin: 0",
    "padding: 10px",
    "background: #0d0e14",
    "border: 1px solid #2c3040",
    "border-radius: 6px",
    "color: #eceff1",
    "font-size: 12px",
    "line-height: 1.4",
    "white-space: pre-wrap",
    "word-break: break-word",
    "overflow: auto",
    "max-height: 45vh",
    "user-select: text",
    "-webkit-user-select: text"
  ].join("; ");

  const actions = document.createElement("div");
  actions.style.cssText = "display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end;";

  const makeBtn = (label, bg) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    btn.style.cssText = [
      "padding: 8px 14px",
      "border: none",
      "border-radius: 6px",
      `background: ${bg}`,
      "color: #ffffff",
      "font-size: 13px",
      "font-weight: bold",
      "cursor: pointer"
    ].join("; ");
    return btn;
  };

  const copyBtn = makeBtn("Copy Error", "#2e7d32");
  copyBtn.addEventListener("click", () => {
    const finishCopy = ok => {
      copyBtn.textContent = ok ? "Copied!" : "Copy Failed";
      setTimeout(() => {
        copyBtn.textContent = "Copy Error";
      }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => finishCopy(true),
        () => finishCopy(false)
      );
      return;
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position: fixed; left: -9999px; top: 0;";
      document.body.appendChild(ta);
      ta.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(ta);
      finishCopy(copied);
    } catch (e) {
      finishCopy(false);
    }
  });

  const closeBtn = makeBtn("Close", "#455a64");
  closeBtn.addEventListener("click", () => {
    overlay.remove();
  });

  const reloadBtn = makeBtn("Reload Game", "#c62828");
  reloadBtn.addEventListener("click", () => {
    window.location.reload();
  });

  actions.appendChild(copyBtn);
  actions.appendChild(closeBtn);
  actions.appendChild(reloadBtn);
  box.appendChild(title);
  box.appendChild(desc);
  box.appendChild(pre);
  box.appendChild(actions);
  overlay.appendChild(box);
  document.body.appendChild(overlay);
}

window.GlobalErrorHandler = {
  handled: false,
  cleanStart: false,
  showFallbackOverlay: showDomCrashOverlay,
  onerror(event) {
    if (this.handled) return;
    this.handled = true;
    const detail = formatCrashError(event);
    persistCrashLog(detail);
    if (!this.cleanStart) {
      const loading = document.getElementById("loading");
      if (loading) loading.style.display = "none";
      requestAnimationFrame(() => this.crash(detail));
      return;
    }
    if (window.player && !window.player.DEV) this.stopGame();
    this.crash(detail);
  },
  stopGame() {
    try {
      if (typeof GameKeyboard !== "undefined") GameKeyboard.disable();
      if (typeof GameIntervals !== "undefined") GameIntervals.stop();
    } catch (e) {
      // Ignore partial-init errors during early crashes
    }
    function clearHandles(set, clear) {
      // eslint-disable-next-line no-empty-function
      let id = set(() => {}, 9999);
      while (id--) {
        clear(id);
      }
    }
    clearHandles(setInterval, clearInterval);
    clearHandles(setTimeout, clearTimeout);
    clearHandles(requestAnimationFrame, cancelAnimationFrame);
  },
  crash(message) {
    const detail = formatCrashError(message);
    persistCrashLog(detail);
    if (window.GameUI !== undefined && GameUI.initialized && typeof Modal !== "undefined" && Modal.message) {
      try {
        const prefix = "Huh. Looks like whatever you just did crashed the game. All good, just send this message to me, Supersonic Seven, in the Discord, along with whatever you did to trigger it";
        const suffix = "Thanks for playing AD: Endgame! We'll fix your issue as soon as we can!";
        Modal.message.show(`${prefix}:\n      "${detail}".<br>${suffix}`, {}, 3);
        // eslint-disable-next-line no-debugger
        debugger;
        return;
      } catch (e) {
        // Fall through to pure-DOM overlay if Vue Modal fails
      }
    }
    showDomCrashOverlay(detail);
    // eslint-disable-next-line no-debugger
    debugger;
  }
};

// eslint-disable-next-line max-params
window.onerror = (event, source, lineno, colno, error) => {
  if (source && !source.endsWith(".js")) return;
  GlobalErrorHandler.onerror(error || event);
};

window.addEventListener("unhandledrejection", event => {
  const reason = event && event.reason;
  if (reason && (reason.name === "AbortError" || reason.name === "NotAllowedError")) return;
  const detail = formatCrashError(reason || "Unhandled Promise Rejection");
  persistCrashLog(detail);
  GlobalErrorHandler.onerror(detail);
});
