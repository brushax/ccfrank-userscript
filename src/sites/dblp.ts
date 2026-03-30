import { ccfData } from "../core/ccf-data";
import { debounce, hasRankBadgeAfter, normalizeText } from "../core/dom";
import { appendRankBadgeAfter } from "../core/render-rank";
import type { SiteAdapter, SiteAdapterContext } from "./types";

type FilterRank = "ALL" | "A" | "B" | "C";

function normalizeDbPath(path: string): string {
  if (!path) {
    return "";
  }
  return path.startsWith("/") ? path : `/${path}`;
}

function resolveCanonicalPath(path: string): string {
  const normalized = normalizeDbPath(path);
  return ccfData.rankDb[normalized] ?? normalized;
}

function extractPathFromDblpHref(href: string): string {
  let pathname = href;
  try {
    pathname = new URL(href, window.location.origin).pathname;
  } catch {
    pathname = href;
  }

  const dbIndex = pathname.indexOf("/db/");
  const htmlIndex = pathname.lastIndexOf(".html");
  if (dbIndex === -1 || htmlIndex === -1 || htmlIndex <= dbIndex + 4) {
    return "";
  }

  let key = pathname.slice(dbIndex + 3, htmlIndex);
  key = key.replace(/[0-9]{1,4}(?:-[0-9]{1,4})?$/, "");
  return resolveCanonicalPath(key);
}

function extractPathFromDbPage(pathname: string): string {
  const dbIndex = pathname.indexOf("/db/");
  if (dbIndex === -1) {
    return "";
  }

  let key = pathname.slice(dbIndex + 3);
  if (key.endsWith("/index.html")) {
    key = key.slice(0, -"/index.html".length);
  } else {
    const lastSlash = key.lastIndexOf("/");
    if (lastSlash > 0) {
      key = key.slice(0, lastSlash);
    }
  }
  return resolveCanonicalPath(key);
}

export function annotateDblpSearchResults(documentRoot: Document = document): void {
  const links = Array.from(documentRoot.querySelectorAll("cite > a"));
  for (const link of links) {
    if (hasRankBadgeAfter(link)) {
      continue;
    }

    const issueNode = link.querySelector("span[itemprop=issueNumber]");
    const issue = normalizeText(issueNode?.textContent ?? "");
    if (issue && ccfData.abbrFull[issue.toUpperCase()]) {
      appendRankBadgeAfter(link, issue, "abbr");
      continue;
    }

    const href = link.getAttribute("href") ?? "";
    const path = extractPathFromDblpHref(href);
    appendRankBadgeAfter(link, path, "url");
  }
}

export function annotateDblpVenuePage(documentRoot: Document = document): void {
  const path = extractPathFromDbPage(window.location.pathname);
  if (!path) {
    return;
  }

  const header =
    documentRoot.querySelector("h1") ??
    documentRoot.querySelector("#breadcrumbs > ul > li > span:nth-child(3) > a > span");
  if (!header || hasRankBadgeAfter(header)) {
    return;
  }
  appendRankBadgeAfter(header, path, "url");
}

function applyFilter(rank: FilterRank, documentRoot: Document = document): void {
  const entries = Array.from(documentRoot.querySelectorAll("#completesearch-publs > div > ul > li"));
  for (const entry of entries) {
    if (rank === "ALL") {
      (entry as HTMLElement).style.display = "";
      continue;
    }
    const text = (entry.textContent ?? "").toUpperCase();
    (entry as HTMLElement).style.display = text.includes(`CCF ${rank}`) ? "" : "none";
  }
}

function ensureFilterUi(documentRoot: Document = document): void {
  if (documentRoot.querySelector(".ccf-filter")) {
    return;
  }

  const wrapper = documentRoot.createElement("div");
  wrapper.className = "ccf-filter";
  wrapper.innerHTML = `
    <button data-rank="ALL" class="active">ALL</button>
    <button data-rank="A">CCF A</button>
    <button data-rank="B">CCF B</button>
    <button data-rank="C">CCF C</button>
  `;
  wrapper.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement)) {
      return;
    }
    for (const button of Array.from(wrapper.querySelectorAll("button"))) {
      button.classList.remove("active");
    }
    target.classList.add("active");
    const rank = (target.dataset.rank ?? "ALL") as FilterRank;
    applyFilter(rank, documentRoot);
  });
  documentRoot.body.appendChild(wrapper);
}

function scheduleDblpRecheck(): void {
  setInterval(() => {
    annotateDblpSearchResults();
    annotateDblpVenuePage();
  }, 700);

  let popstateBound = false;
  setInterval(() => {
    const waiting = document.querySelector("#completesearch-publs > div > p.waiting");
    if (waiting instanceof HTMLElement && waiting.style.display !== "none") {
      return;
    }
    if (!popstateBound) {
      window.addEventListener("popstate", () => {
        annotateDblpSearchResults();
        applyFilter("ALL");
      });
      popstateBound = true;
    }
    annotateDblpSearchResults();
  }, 700);

  const debouncedFilter = debounce(() => {
    const active = document.querySelector<HTMLButtonElement>(".ccf-filter button.active");
    const rank = (active?.dataset.rank ?? "ALL") as FilterRank;
    applyFilter(rank);
  }, 200);
  window.addEventListener("scroll", debouncedFilter);
}

export const dblpAdapter: SiteAdapter = {
  id: "dblp",
  matches(location) {
    return location.hostname.includes("dblp");
  },
  run() {
    ensureFilterUi();
    annotateDblpSearchResults();
    annotateDblpVenuePage();
    scheduleDblpRecheck();
  },
};

export function setupDblpAdapter(_context: SiteAdapterContext): void {
  dblpAdapter.run(_context);
}
