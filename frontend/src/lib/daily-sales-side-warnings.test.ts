import { describe, expect, it } from "vitest";

import {
  draftMissingSideWarnings,
  missingSideWarnings,
  postedSidesFromSummaries,
} from "@/lib/daily-sales-side-warnings";

describe("daily-sales-side-warnings", () => {
  it("warns when only cash is present", () => {
    expect(missingSideWarnings({ cashKurus: 100, cardKurus: 0 })).toEqual([
      "No card sales recorded for this day yet",
    ]);
  });

  it("warns when only card is present", () => {
    expect(missingSideWarnings({ cashKurus: 0, cardKurus: 50 })).toEqual([
      "No cash sales recorded for this day yet",
    ]);
  });

  it("is silent when both sides are present", () => {
    expect(missingSideWarnings({ cashKurus: 1, cardKurus: 1 })).toEqual([]);
  });

  it("draft warnings ignore empty fields", () => {
    expect(
      draftMissingSideWarnings({
        cashText: "10,00",
        cardText: "",
        cashKurus: 1000,
        cardKurus: 0,
      }),
    ).toEqual(["No card sales recorded for this day yet"]);
  });

  it("reads posted sides from summary rows", () => {
    expect(
      postedSidesFromSummaries([
        {
          status: "posted",
          cash_kurus: 100,
          card_kurus: 0,
          confirmed_cash_kurus: 100,
          confirmed_card_kurus: 0,
        },
        {
          status: "draft",
          cash_kurus: 0,
          card_kurus: 50,
        },
      ]),
    ).toEqual({ cashPosted: true, cardPosted: false });
  });
});
