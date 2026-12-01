import "drag-drop-touch";
import "./shims";
import "./merge-globals";
import { browserCheck, init } from "./game";
import { DEV } from "./env";
import { watchLatestCommit } from "./commit-watcher";
import { initMobileHoldRepeat } from "./core/mobile-hold-repeat";

if (browserCheck()) init();
if (DEV) watchLatestCommit();
initMobileHoldRepeat();
