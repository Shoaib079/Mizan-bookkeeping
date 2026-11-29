import { describe, expect, it } from "vitest";

import { sourceAt } from "@/test-support/source";

describe("staff monthly salary UI (Decisions §16)", () => {
  it("Staff page shows each member's saved monthly salary", () => {
    const page = sourceAt("app/staff/page.tsx");
    expect(page).toContain("Monthly salary");
    expect(page).toContain("monthly_salary_minor");
    expect(page).toContain("formatStaffBalanceMinor");
  });

  it("Employee form edits monthly_salary_minor", () => {
    const form = sourceAt("components/forms/employee-form.tsx");
    expect(form).toContain("monthly_salary_minor");
    expect(form).toContain("Monthly salary");
    expect(form).toContain("monthlySalaryText");
  });

  it("Pay salary still prefills from salary-period status (saved default path)", () => {
    const hook = sourceAt("components/forms/use-staff-salary-payment.ts");
    expect(hook).toContain("salary-periods");
    expect(hook).toContain("period_salary_minor");
    expect(hook).toContain("setSalaryText(formatCashPrefill");
  });
});
