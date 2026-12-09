/* Barra discreta de progresso do GLB (Fit loading language).
   Usa THREE.LoadingManager.onProgress; sem total → indeterminada. */

const STYLE_ID = "sys-load-bar-style";

const CSS = [
  ".sysLoadBar{",
  "position:absolute;z-index:2;left:50%;",
  "bottom:calc(42% - 1.4rem);transform:translateX(-50%);",
  "width:min(11.5rem,42vw);height:2px;border-radius:999px;",
  "background:rgba(98,84,65,.18);overflow:hidden;pointer-events:none;",
  "}",
  ".sysLoadBar__fill{",
  "display:block;width:100%;height:100%;transform-origin:left center;",
  "transform:scaleX(0);background:#625441;border-radius:inherit;",
  "}",
  ".sysLoadBar.is-indeterminate .sysLoadBar__fill{",
  "width:34%;transform:none;",
  "animation:sysLoadIndeterminate 1.15s ease-in-out infinite;",
  "}",
  "@keyframes sysLoadIndeterminate{",
  "0%{transform:translateX(-130%)}",
  "100%{transform:translateX(340%)}",
  "}",
  '[data-slack-state="ready"] .sysLoadBar,',
  '[data-slack-state="fallback"] .sysLoadBar,',
  '[data-click-state="ready"] .sysLoadBar,',
  '[data-click-state="fallback"] .sysLoadBar,',
  '[data-fit10-state="ready"] .sysLoadBar,',
  '[data-fit10-state="fallback"] .sysLoadBar,',
  '[data-fit15-state="ready"] .sysLoadBar,',
  '[data-fit15-state="fallback"] .sysLoadBar,',
  '[data-newfit40-state="ready"] .sysLoadBar,',
  '[data-newfit40-state="fallback"] .sysLoadBar{display:none}',
].join("");

function ensureStyle() {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
}

function ensureBar(root, loadingSelector) {
  let bar = root.querySelector("[data-sys-load-bar]");
  if (bar) return bar;
  bar = document.createElement("div");
  bar.className = "sysLoadBar is-indeterminate";
  bar.dataset.sysLoadBar = "";
  bar.setAttribute("role", "progressbar");
  bar.setAttribute("aria-label", "Carregando modelo 3D");
  bar.setAttribute("aria-valuemin", "0");
  bar.setAttribute("aria-valuemax", "100");
  const fill = document.createElement("span");
  fill.className = "sysLoadBar__fill";
  fill.dataset.sysLoadFill = "";
  bar.appendChild(fill);
  const loading = loadingSelector ? root.querySelector(loadingSelector) : null;
  if (loading && loading.parentNode) loading.insertAdjacentElement("afterend", bar);
  else {
    const stage = root.querySelector("[data-slack-stage], [data-click-stage], [data-fit10-stage], [data-fit15-stage], [data-newfit40-stage]") || root;
    stage.appendChild(bar);
  }
  return bar;
}

function setRatio(bar, ratio) {
  const fill = bar.querySelector("[data-sys-load-fill]") || bar.firstElementChild;
  const value = Math.max(0, Math.min(1, ratio));
  bar.classList.remove("is-indeterminate");
  if (fill) fill.style.transform = "scaleX(" + value.toFixed(4) + ")";
  bar.setAttribute("aria-valuenow", String(Math.round(value * 100)));
}

export function attachGlbLoadProgress(root, THREE, { loadingSelector } = {}) {
  ensureStyle();
  const bar = ensureBar(root, loadingSelector);
  bar.classList.add("is-indeterminate");
  bar.removeAttribute("aria-valuenow");
  const manager = new THREE.LoadingManager();
  manager.onStart = function () {
    bar.classList.add("is-indeterminate");
    bar.removeAttribute("aria-valuenow");
  };
  manager.onProgress = function (_url, loaded, total) {
    if (!total || !Number.isFinite(total) || total <= 0) {
      bar.classList.add("is-indeterminate");
      bar.removeAttribute("aria-valuenow");
      return;
    }
    setRatio(bar, loaded / total);
  };
  manager.onLoad = function () {
    setRatio(bar, 1);
  };
  manager.onError = function () {
    bar.classList.add("is-indeterminate");
  };
  return { manager, bar };
}
