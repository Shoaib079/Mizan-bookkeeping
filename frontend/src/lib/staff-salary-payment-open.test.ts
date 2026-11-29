import { describe, expect, it } from "vitest";

import {
  shouldInitStaffSalaryOpenSession,
  shouldPrefillStaffSalaryCash,
  staffSalaryPeriodAmountResetOnContextChange,
} from "@/lib/staff-salary-payment-open";
import { sourceDeclaring } from "@/test-support/source";

describe("staff salary payment draft persistence", () => {
  it("resets draft only on closed→open, not while already open", () => {
    expect(shouldInitStaffSalaryOpenSession(false)).toBe(true);
    expect(shouldInitStaffSalaryOpenSession(true)).toBe(false);
  });

  it("prefills cash only when the field is empty", () => {
    expect(shouldPrefillStaffSalaryCash("")).toBe(true);
    expect(shouldPrefillStaffSalaryCash("   ")).toBe(true);
    expect(shouldPrefillStaffSalaryCash("12.500,00")).toBe(false);
  });

  it("on month/staff change clears period salary/cash so the new month can prefill", () => {
    expect(
      staffSalaryPeriodAmountResetOnContextChange({
        lockCashAmount: false,
      }),
    ).toEqual({ clearSalary: true, clearCash: true });
    expect(
      staffSalaryPeriodAmountResetOnContextChange({
        defaultCashMinor: 50_000,
        lockCashAmount: true,
      }),
    ).toEqual({ clearSalary: true, clearCash: false });
  });

  it("hook keeps note/extra days across context; refreshes period amounts (guard)", () => {
    const hook = sourceDeclaring("useStaffSalaryPayment");
    expect(hook).toContain("shouldInitStaffSalaryOpenSession");
    expect(hook).toContain("staffSalaryPeriodAmountResetOnContextChange");
    expect(hook).toContain("openSessionRef");
    // Context-change block refreshes salary/cash only — not extra days / note.
    const ctxIdx = hook.indexOf("staffSalaryPeriodAmountResetOnContextChange({");
    expect(ctxIdx).toBeGreaterThan(-1);
    const ctxBlock = hook.slice(ctxIdx, ctxIdx + 420);
    expect(ctxBlock).toContain("clearSalary");
    expect(ctxBlock).toContain("clearCash");
    expect(ctxBlock).not.toContain('setExtraDaysText("")');
    expect(ctxBlock).not.toContain('setDescription("")');
  });
});
