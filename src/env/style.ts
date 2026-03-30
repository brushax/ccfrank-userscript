import { monkeyWindow } from "vite-plugin-monkey/dist/client";

export function injectStyle(css: string): void {
  const addStyle = monkeyWindow.GM_addStyle;

  if (typeof addStyle === "function") {
    addStyle(css);
    return;
  }

  const head = document.head ?? document.documentElement;
  if (!head) {
    throw new Error("Unable to locate document head to inject styles");
  }

  const style = document.createElement("style");
  style.textContent = css;
  head.appendChild(style);
}
