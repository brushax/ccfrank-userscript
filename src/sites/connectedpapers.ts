import { extractAuthorToken, hasRankBadgeAfter, parseYear } from "../core/dom";
import { appendRankBadgeAfter } from "../core/render-rank";
import type { SiteAdapter, SiteAdapterContext } from "./types";

async function annotateMainPaper(context: SiteAdapterContext, documentRoot: Document = document) {
  const node = documentRoot.querySelector(".list-group-item-mod.minilist-main-paper.main");
  if (!node) {
    return;
  }

  const containers = node.querySelectorAll(".horizontal-flexbox");
  const titleContainer = containers[1];
  const infoContainer = containers[2];
  const titleNode = titleContainer?.querySelector("h5");
  if (!titleContainer || !infoContainer || !titleNode || hasRankBadgeAfter(titleNode)) {
    return;
  }

  const infoRows = infoContainer.querySelectorAll("div");
  const title = (titleContainer.textContent ?? "").trim();
  const author = extractAuthorToken(infoRows[0]?.textContent ?? "");
  const year = parseYear(infoRows[1]?.textContent ?? "");
  if (!title || !author || year === null) {
    return;
  }

  const lookup = await context.fetchRank({ title, author, year, version: context.version });
  if (!lookup.flag) {
    return;
  }
  appendRankBadgeAfter(titleNode, lookup.dblpPath, "url");
}

async function annotateRelatedPapers(context: SiteAdapterContext, documentRoot: Document = document) {
  const items = Array.from(
    documentRoot.querySelectorAll(".list-group-item-mod.minilist-list-entry"),
  );
  const tasks: Promise<void>[] = [];

  for (const item of items) {
    const containers = item.querySelectorAll(".horizontal-flexbox");
    const titleContainer = containers[0];
    const infoContainer = containers[1];
    const titleNode = titleContainer?.querySelector("h5");
    if (!titleContainer || !infoContainer || !titleNode || hasRankBadgeAfter(titleNode)) {
      continue;
    }

    const infoRows = infoContainer.querySelectorAll("div");
    const title = (titleContainer.textContent ?? "").trim();
    const author = extractAuthorToken(infoRows[0]?.textContent ?? "");
    const year = parseYear(infoRows[1]?.textContent ?? "");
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

export async function annotateConnectedPapers(
  context: SiteAdapterContext,
  documentRoot: Document = document,
): Promise<void> {
  await annotateMainPaper(context, documentRoot);
  await annotateRelatedPapers(context, documentRoot);
}

export const connectedPapersAdapter: SiteAdapter = {
  id: "connectedpapers",
  matches(location) {
    return location.hostname.includes("connectedpapers.com");
  },
  run(context) {
    void annotateConnectedPapers(context);
    setInterval(() => {
      void annotateConnectedPapers(context);
    }, 700);
  },
};
