import { describe, expect, it } from "vitest";
import { ccfData } from "../../src/core/ccf-data";
import { getRankInfo } from "../../src/core/ccf-rank";

describe("generated ccf data", () => {
  it("exposes normalized rank values and generated table directions", () => {
    const validRanks = new Set(["A", "B", "C", "E", "P", "none", "A/B", "B/C"]);
    for (const value of Object.values(ccfData.rankUrl)) {
      expect(value).toBe(value.trim());
      expect(validRanks.has(value)).toBe(true);
    }

    expect(ccfData.rankUrl["/conf/popl/popl"]).toBe("A");
    expect(ccfData.rankUrl["/journals/tosem/tosem"]).toBe("A");
    expect(ccfData.rankDb["/conf/popl"]).toBe("/conf/popl/popl");
    expect(ccfData.fullUrl["ACM TRANSACTIONS ON SOFTWARE ENGINEERING AND METHODOLOGY"]).toBe(
      "/journals/tosem/tosem",
    );
    expect(ccfData.rankFullName["/journals/tosem/tosem"]).toBe(
      "ACM Transactions on Software Engineering and Methodology",
    );
    expect(ccfData.rankAbbrName["/conf/popl/popl"]).toBe("POPL");
    expect(ccfData.abbrFull.POPL).toBe(
      "ACM SIGPLAN-SIGACT SYMPOSIUM ON PRINCIPLES OF PROGRAMMING LANGUAGES",
    );
  });

  it("resolves default generated-data lookups through rank core", () => {
    expect(getRankInfo("POPL", "abbr").ranks).toEqual(["A"]);
    expect(getRankInfo("POPL", "meeting").ranks).toEqual(["A"]);
    expect(
      getRankInfo(
        "ACM Transactions on Software Engineering and Methodology",
        "publication",
      ).ranks,
    ).toEqual(["A"]);
  });
});
