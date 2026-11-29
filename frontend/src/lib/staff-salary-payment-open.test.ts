import { describe, expect, it } from "vitest";

import {
  shouldInitStaffSalaryOpenSession,
  shouldPrefillStaffSalaryCash,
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

  it("hook keeps draft across date/staff/period changes (guard)", () => {
    const hook = sourceDeclaring("useStaffSalaryPayment");
    expect(hook).toContain("shouldInitStaffSalaryOpenSession");
    expect(hook).toContain("shouldPrefillStaffSalaryCash");
    expect(hook).toContain("openSessionRef");
    // Context change must refresh status only — not wipe salary/cash/extra.
    expect(hook).not.toMatch(
      /loadedContextRef\.current = contextKey;\s*cashPrefillRef\.current = "";\s*setSalaryText\(""\)/,
    );
  });
});
