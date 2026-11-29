/** Guard: subledger ledgers wire the shared journal peek opener. */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "../..");

function sourceOf(rel: string): string {
  return readFileSync(resolve(root, rel), "utf8");
}

const PEEK_SURFACES = [
  "components/staff/staff-detail-ledger.tsx",
  "components/partners/partner-detail-ledger.tsx",
  "components/customers/customer-detail-ledger.tsx",
  "components/banking/fx-wallet-ledger-list.tsx",
  "components/review/expenses-review-table.tsx",
  "components/review/expenses-review-mobile-cards.tsx",
  "components/supplier-activity-table.tsx",
  "components/supplier-activity-mobile-cards.tsx",
] as const;

describe("transaction peek everywhere (ZAI-20)", () => {
  it.each(PEEK_SURFACES)("%s opens journal peek on row click", (rel) => {
    const src = sourceOf(rel);
    expect(src).toContain("useOpenJournalPeek");
    expect(src).toContain("openJournalPeek");
    expect(src).toContain("PeekActionsStop");
  });

  it("general ledger opens the shared TransactionPeek drawer", () => {
    const src = sourceOf("components/review/general-ledger-table.tsx");
    expect(src).toContain("useTransactionPeek");
    expect(src).toContain("openPeek");
    expect(src).toContain("PeekActionsStop");
  });

  it("drawer surfaces Note and related note sections", () => {
    const src = sourceOf("components/ledger/transaction-drawer.tsx");
    expect(src).toContain("relatedNote");
    expect(src).toMatch(/\bNote\b/);
    expect(src).toContain("relatedNoteLabel");
  });
});
