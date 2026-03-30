import { beforeEach, describe, expect, it } from "vitest";
import { appendRankBadgeAfter, createRankBadge } from "../../src/core/render-rank";
import { setCcfData } from "../../src/core/ccf-rank";

describe("render rank", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    setCcfData({
      rankUrl: {
        "/conf/popl/popl": "A",
      },
      rankDb: {},
      rankFullName: {
        "/conf/popl/popl": "POPL Full",
      },
      rankAbbrName: {
        "/conf/popl/popl": "POPL",
      },
      fullUrl: {
        "POPL FULL": "/conf/popl/popl",
      },
      abbrFull: {
        POPL: "POPL FULL",
      },
    });
  });

  it("creates a rank badge with class and tooltip", () => {
    const badge = createRankBadge("/conf/popl/popl", "url");

    expect(badge.classList.contains("ccf-rank")).toBe(true);
    expect(badge.classList.contains("ccf-a")).toBe(true);
    expect(badge.textContent).toContain("CCF A");
    expect(badge.querySelector(".ccf-tooltiptext")?.textContent).toContain("/conf/popl/popl");
  });

  it("inserts badges idempotently after target node", () => {
    document.body.innerHTML = '<a id="anchor">POPL</a>';
    const anchor = document.getElementById("anchor");
    expect(anchor).toBeTruthy();

    const first = appendRankBadgeAfter(anchor!, "/conf/popl/popl", "url");
    const second = appendRankBadgeAfter(anchor!, "/conf/popl/popl", "url");

    expect(first).not.toBeNull();
    expect(second).toBeNull();
    expect(document.querySelectorAll(".ccf-rank")).toHaveLength(1);
  });
});
