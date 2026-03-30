import { hasRankBadgeAfter } from "../core/dom";
import { appendRankBadgeAfter } from "../core/render-rank";
import type { SiteAdapter } from "./types";

function extractMeetings(source: string): string[] {
  const matches = source.match(/\(([^)]+)\)/g) ?? [];
  const meetings: string[] = [];
  for (const raw of matches) {
    const trimmed = raw.slice(1, -1);
    const token = trimmed
      .split(/\s+/)
      .filter((part) => part.length > 0 && !/^\d+$/.test(part))
      .join(" ");
    if (token) {
      meetings.push(token);
    }
  }
  return meetings;
}

export function annotateWos(documentRoot: Document = document): void {
  const publicationSelectors = [".summary-source-title-link[lang='en']", ".summary-source-title[lang='en']"];
  for (const selector of publicationSelectors) {
    const items = Array.from(documentRoot.querySelectorAll(selector));
    for (const item of items) {
      if (hasRankBadgeAfter(item)) {
        continue;
      }
      appendRankBadgeAfter(item, (item.textContent ?? "").trim(), "publication");
    }
  }

  const meetings = Array.from(documentRoot.querySelectorAll("[name='conf_title']"));
  for (const node of meetings) {
    if (hasRankBadgeAfter(node)) {
      continue;
    }
    const candidates = extractMeetings(node.textContent ?? "");
    if (candidates.length === 0) {
      appendRankBadgeAfter(node, "", "meeting");
      continue;
    }
    let anchor: Element = node;
    for (const meeting of candidates) {
      const badge = appendRankBadgeAfter(anchor, meeting, "meeting");
      if (badge) {
        anchor = badge;
      }
    }
  }
}

export const wosAdapter: SiteAdapter = {
  id: "wos",
  matches(location) {
    return location.hostname.includes("webofscience.com");
  },
  run() {
    annotateWos();
    setInterval(() => {
      annotateWos();
    }, 700);
    window.addEventListener("popstate", () => {
      annotateWos();
    });
  },
};
