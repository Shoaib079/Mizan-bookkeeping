/** How a staff ledger row names its period, extra days, and advance offsets.
 *
 * Both read only the row, so they belong beside the other display rules rather
 * than inside the page — which is also what made room when the size ratchet
 * objected to the page asking the backend for its verdicts.
 *
 * Zero-net auto-settle (salary −X + advance applied +X) used to read as
 * "Advance applied" with Amount 0,00 — like a live advance when the sticker
 * was already Settled. These labels are history, not "there is an advance."
 */

import { staffMovementLabels } from "@/lib/subledger-labels";

/** Short month names, indexed 1-12 so `period_month` reads directly. */
const MONTH_NAMES = [
  "", "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** Type column + void confirm for a pure advance↔salary offset (net 0). */
export const STAFF_ADVANCE_OFFSET_TYPE = "Cleared against advance";

/** Description for that offset — no "Advance applied" / "from advance" noise. */
export const STAFF_ADVANCE_OFFSET_DESCRIPTION =
  "Salary settled against advance (no cash)";

type StaffRowLabelFields = {
  movement_type: string;
  extra_days?: number | null;
  period_year?: number | null;
  period_month?: number | null;
};

export function extraDaysLabel(entry: StaffRowLabelFields): string | null {
  if (
    entry.movement_type !== "extra_days_paid" &&
    entry.movement_type !== "extra_days_accrued"
  ) {
    return null;
  }
  if (!entry.extra_days) return null;
  return `${entry.extra_days} day${entry.extra_days === 1 ? "" : "s"}`;
}

export function salaryPeriodLabel(entry: StaffRowLabelFields): string | null {
  if (entry.movement_type !== "salary_accrued") return null;
  if (!entry.period_year || !entry.period_month) return null;
  const month = MONTH_NAMES[entry.period_month] ?? String(entry.period_month);
  return `${month} ${entry.period_year}`;
}

/** Type label for a grouped staff display row (offset vs ordinary movement). */
export function staffDisplayTypeLabel(
  movementType: string,
  isAdvanceOffset: boolean,
): string {
  if (isAdvanceOffset) return STAFF_ADVANCE_OFFSET_TYPE;
  return staffMovementLabels[movementType] ?? movementType;
}

/** Description for a grouped staff display row. */
export function staffDisplayDescription(
  description: string,
  isAdvanceOffset: boolean,
): string {
  if (isAdvanceOffset) return STAFF_ADVANCE_OFFSET_DESCRIPTION;
  return description;
}
