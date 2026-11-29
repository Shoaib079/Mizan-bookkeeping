import { describe, expect, it } from "vitest";

import { sourceDeclaring } from "@/test-support/source";
import {
  STAFF_ADVANCE_OFFSET_DESCRIPTION,
  STAFF_ADVANCE_OFFSET_TYPE,
  staffDisplayDescription,
  staffDisplayTypeLabel,
} from "@/lib/staff-ledger-labels";

describe("staff advance-offset display labels", () => {
  it("names a zero-net settle as cleared against advance, not Advance applied", () => {
    expect(staffDisplayTypeLabel("salary_payment", true)).toBe(
      STAFF_ADVANCE_OFFSET_TYPE,
    );
    expect(staffDisplayDescription("whatever", true)).toBe(
      STAFF_ADVANCE_OFFSET_DESCRIPTION,
    );
    expect(STAFF_ADVANCE_OFFSET_TYPE).not.toMatch(/advance applied/i);
    expect(STAFF_ADVANCE_OFFSET_DESCRIPTION).not.toMatch(/advance applied/i);
  });

  it("leaves ordinary rows alone", () => {
    expect(staffDisplayTypeLabel("salary_payment", false)).toBe(
      "Salary payment",
    );
    expect(staffDisplayDescription("Salary payment · Yasir", false)).toBe(
      "Salary payment · Yasir",
    );
  });
});

describe("staff ledger stays quiet about advance composition", () => {
  it("does not forever print incl. from / held as advance on rows", () => {
    const source = sourceDeclaring("StaffDetailLedger");
    expect(source).not.toMatch(/from advance/i);
    expect(source).not.toMatch(/held as\s*\n?\s*advance/i);
    expect(source).not.toContain("Advance applied");
    expect(source).toContain("staffDisplayTypeLabel");
    expect(source).toContain("staffDisplayDescription");
  });
});
