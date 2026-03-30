import { beforeEach, describe, expect, it } from "vitest";
import {
  getRankClass,
  getRankInfo,
  processPacmPlJournal,
  setCcfData,
} from "../../src/core/ccf-rank";

describe("ccf rank core", () => {
  beforeEach(() => {
    setCcfData({
      rankUrl: {
        "/conf/popl/popl": "A",
        "/journals/pacmpl/pacmpl": "A/B",
        "/journals/tosem/tosem": "B/C",
      },
      rankDb: {
        "/conf/popl": "/conf/popl/popl",
        "/journals/pacmpl": "/journals/pacmpl/pacmpl",
        "/journals/tosem": "/journals/tosem/tosem",
      },
      rankFullName: {
        "/conf/popl/popl":
          "ACM SIGPLAN-SIGACT Symposium on Principles of Programming Languages",
        "/journals/tosem/tosem":
          "ACM Transactions on Software Engineering and Methodology",
      },
      rankAbbrName: {
        "/conf/popl/popl": "POPL",
        "/journals/tosem/tosem": "TOSEM",
      },
      fullUrl: {
        "ACM SIGPLAN-SIGACT SYMPOSIUM ON PRINCIPLES OF PROGRAMMING LANGUAGES":
          "/conf/popl/popl",
        "ACM TRANSACTIONS ON SOFTWARE ENGINEERING AND METHODOLOGY":
          "/journals/tosem/tosem",
      },
      abbrFull: {
        POPL: "ACM SIGPLAN-SIGACT SYMPOSIUM ON PRINCIPLES OF PROGRAMMING LANGUAGES",
        TOSEM: "ACM TRANSACTIONS ON SOFTWARE ENGINEERING AND METHODOLOGY",
      },
    });
  });

  it("looks up rank by abbreviation with canonical info", () => {
    expect(getRankInfo("POPL", "abbr")).toEqual({
      ranks: ["A"],
      info: "ACM SIGPLAN-SIGACT Symposium on Principles of Programming Languages",
    });
  });

  it("looks up rank by meeting token through abbrFull/fullUrl/rankUrl", () => {
    expect(getRankInfo("POPL", "meeting")).toEqual({
      ranks: ["A"],
      info: "ACM SIGPLAN-SIGACT Symposium on Principles of Programming Languages",
    });
  });

  it("looks up rank by publication title through fullUrl/rankUrl", () => {
    expect(
      getRankInfo(
        "ACM Transactions on Software Engineering and Methodology",
        "publication",
      ),
    ).toEqual({
      ranks: ["B", "C"],
      info: "ACM Transactions on Software Engineering and Methodology",
    });
  });

  it("looks up rank directly by canonical url", () => {
    expect(getRankInfo("/journals/pacmpl/pacmpl", "url")).toEqual({
      ranks: ["A", "B"],
      info: "/journals/pacmpl/pacmpl",
    });
  });

  it("returns empty rank info when lookup is missing", () => {
    expect(getRankInfo(undefined, "publication")).toEqual({
      ranks: [],
      info: "",
    });
    expect(getRankInfo("unknown", "abbr")).toEqual({
      ranks: [],
      info: "",
    });
  });

  it("resolves class by highest priority prefix including composite ranks", () => {
    expect(getRankClass(["B/C", "A/B"])).toBe("ccf-a");
    expect(getRankClass(["B/C", "P"])).toBe("ccf-b");
    expect(getRankClass(["none"])).toBe("ccf-none");
  });

  it("maps PACMPL POPL issue to POPL conference URL and scans fallback hits", () => {
    expect(processPacmPlJournal({ hit: [{ info: { number: "popl" } }], "@sent": 1 })).toBe(
      "/conf/popl/popl",
    );
    expect(
      processPacmPlJournal({
        hit: [{ info: { number: "unknown" } }, { info: { number: "icfp" } }],
        "@sent": 2,
      }),
    ).toBe("/conf/icfp/icfp");
    expect(processPacmPlJournal({ hit: [{ info: { number: "unknown" } }], "@sent": 1 })).toBe(
      "/journals/pacmpl/pacmpl",
    );
  });
});
