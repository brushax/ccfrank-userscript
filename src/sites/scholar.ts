import { extractAuthorToken, hasRankBadgeAfter, parseYear } from "../core/dom";
import { appendRankBadgeAfter } from "../core/render-rank";
import type { SiteAdapter, SiteAdapterContext } from "./types";

async function annotateScholarSearch(context: SiteAdapterContext, documentRoot: Document = document) {
  const rows = Array.from(documentRoot.querySelectorAll("#gs_res_ccl_mid > div > div.gs_ri"));
  const tasks: Promise<void>[] = [];

  for (const row of rows) {
    const titleNode = row.querySelector("h3 > a");
    if (!titleNode || hasRankBadgeAfter(titleNode)) {
      continue;
    }
    const title = (titleNode.textContent ?? "").trim();
    const rawMeta = (row.querySelector(".gs_a")?.textContent ?? "").replace(/[,\-…]/g, " ");
    const year = parseYear(rawMeta);
    const author = extractAuthorToken(rawMeta);
    if (!title || !author || year === null) {
      continue;
    }

    tasks.push(
      context.fetchRank({ title, author, year, version: context.version }).then((lookup) => {
        if (!lookup.flag) {
          return;
        }
        appendRankBadgeAfter(titleNode, lookup.dblpPath, "url");
      }),
    );
  }

  await Promise.all(tasks);
}

async function annotateScholarCitations(
  context: SiteAdapterContext,
  documentRoot: Document = document,
): Promise<void> {
  const rows = Array.from(documentRoot.querySelectorAll("tr.gsc_a_tr"));
  const tasks: Promise<void>[] = [];

  for (const row of rows) {
    const titleNode = row.querySelector("td.gsc_a_t > a");
    if (!titleNode || hasRankBadgeAfter(titleNode)) {
      continue;
    }
    const title = (titleNode.textContent ?? "").trim();
    const authorRaw = row.querySelector("div.gs_gray")?.textContent ?? "";
    const author = extractAuthorToken(authorRaw);
    const yearRaw = row.querySelector("td.gsc_a_y")?.textContent ?? "";
    const year = parseYear(yearRaw);
    if (!title || !author || year === null) {
      continue;
    }

    tasks.push(
      context.fetchRank({ title, author, year, version: context.version }).then((lookup) => {
        if (!lookup.flag) {
          return;
        }
        appendRankBadgeAfter(titleNode, lookup.dblpPath, "url");
      }),
    );
  }

  await Promise.all(tasks);
}

export async function annotateScholar(
  context: SiteAdapterContext,
  documentRoot: Document = document,
): Promise<void> {
  const path = window.location.pathname;
  if (path === "/scholar") {
    await annotateScholarSearch(context, documentRoot);
    return;
  }
  if (path === "/citations") {
    await annotateScholarCitations(context, documentRoot);
  }
}

export const scholarAdapter: SiteAdapter = {
  id: "scholar",
  matches(location) {
    return location.hostname.startsWith("scholar.google.");
  },
  run(context) {
    void annotateScholar(context);
    if (window.location.pathname === "/citations") {
      const target = document.getElementById("gsc_a_b");
      if (target) {
        const observer = new MutationObserver(() => {
          void annotateScholar(context);
        });
        observer.observe(target, { childList: true, subtree: true });
      }
    }
  },
};
