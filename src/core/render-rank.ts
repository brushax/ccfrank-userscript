import { getRankClass, getRankInfo, type RankLookupType } from "./ccf-rank";

function toRankLabel(ranks: string[]): string {
  if (ranks.length === 0) {
    return "CCF None";
  }
  if (ranks.length === 1 && ranks[0] === "E") {
    return "Expanded";
  }
  if (ranks.length === 1 && ranks[0] === "P") {
    return "Preprint";
  }
  return `CCF ${ranks.join("/")}`;
}

export function createRankBadge(refine: string | undefined, type: RankLookupType): HTMLSpanElement {
  const rankInfo = getRankInfo(refine, type);
  const badge = document.createElement("span");
  badge.classList.add("ccf-rank");
  badge.classList.add(getRankClass(rankInfo.ranks));
  badge.textContent = toRankLabel(rankInfo.ranks);

  if (rankInfo.info.length > 0) {
    badge.classList.add("ccf-tooltip");
    const tip = document.createElement("pre");
    tip.classList.add("ccf-tooltiptext");
    tip.textContent = rankInfo.info;
    badge.appendChild(tip);
  }

  return badge;
}

export function appendRankBadgeAfter(
  anchor: Element,
  refine: string | undefined,
  type: RankLookupType,
): HTMLSpanElement | null {
  if (anchor.nextElementSibling?.classList.contains("ccf-rank")) {
    return null;
  }
  const badge = createRankBadge(refine, type);
  anchor.insertAdjacentElement("afterend", badge);
  return badge;
}
