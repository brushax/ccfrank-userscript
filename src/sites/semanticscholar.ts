import { hasRankBadgeAfter, normalizeText } from "../core/dom";
import { appendRankBadgeAfter } from "../core/render-rank";
import type { SiteAdapter } from "./types";

function extractVenueToken(source: string): string {
  let token = normalizeText(source);
  const paren = token.match(/\(([^)]+)\)/);
  if (paren?.[1]) {
    token = paren[1];
  }
  const apostrophe = token.indexOf("'");
  if (apostrophe >= 0) {
    token = token.slice(0, apostrophe).trim();
  }
  return token;
}

export function annotateSemanticScholar(documentRoot: Document = document): void {
  const venues = Array.from(documentRoot.querySelectorAll(".cl-paper-venue"));
  for (const venue of venues) {
    if (hasRankBadgeAfter(venue)) {
      continue;
    }
    const token = extractVenueToken(venue.textContent ?? "");
    appendRankBadgeAfter(venue, token, "abbr");
  }
}

export const semanticScholarAdapter: SiteAdapter = {
  id: "semanticscholar",
  matches(location) {
    return location.hostname.includes("semanticscholar.org");
  },
  run() {
    annotateSemanticScholar();
    setInterval(() => {
      annotateSemanticScholar();
    }, 700);
    window.addEventListener("popstate", () => {
      annotateSemanticScholar();
    });
  },
};
