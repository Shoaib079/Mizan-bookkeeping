import { describe, expect, it } from "vitest";

import { sessionDateIso } from "@/lib/cash-drawer-expected";
import { sourceDeclaring, sourceDeclaringAll } from "@/test-support/source";

describe("cash drawer expected as-of session date", () => {
  it("parses complete DD.MM.YYYY to ISO", () => {
    expect(sessionDateIso("28.11.2026")).toBe("2026-11-28");
    expect(sessionDateIso("28.11.")).toBeNull();
  });

  it("Count cash and Close day load expected via as-of hook", () => {
    const count = sourceDeclaring("CashCountForm");
    const close = sourceDeclaringAll(
      "CashDrawerCloseDayForm",
      "useCashDrawerCloseDay",
      "CashCloseDayFormBody",
    );
    expect(count).toContain("useCashDrawerExpectedBalance");
    expect(close).toContain("useCashDrawerExpectedBalance");
    expect(sourceDeclaring("useCashDrawerExpectedBalance")).toContain(
      "fetchMoneyAccountBalanceAsOf",
    );
    expect(sourceDeclaring("fetchMoneyAccountBalanceAsOf")).toContain(
      "drawer-sessions/expected",
    );
  });

  it("mutation: wiring expected back to live balance_kurus only goes red", () => {
    const count = sourceDeclaring("CashCountForm");
    const close = sourceDeclaring("useCashDrawerCloseDay");
    expect(count).not.toMatch(
      /const expectedKurus = selectedAccount\?\.balance_kurus/,
    );
    expect(close).not.toMatch(
      /const expectedKurus = selectedAccount\?\.balance_kurus/,
    );
  });
});
