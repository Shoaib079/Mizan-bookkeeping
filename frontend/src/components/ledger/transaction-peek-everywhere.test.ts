/** Guard: subledger ledgers wire the shared journal peek opener. */

import { describe, expect, it } from "vitest";

import { sourceDeclaring } from "@/test-support/source";

const PEEK_SURFACES = [
  "StaffDetailLedger",
  "PartnerDetailLedger",
  "CustomerDetailLedger",
  "FxWalletLedgerList",
  "ExpensesReviewTable",
  "ExpensesReviewMobileCards",
  "SupplierActivityTable",
  "SupplierActivityMobileCards",
] as const;

describe("transaction peek everywhere (ZAI-20)", () => {
  it.each(PEEK_SURFACES)("%s opens journal peek on row click", (name) => {
    const src = sourceDeclaring(name);
    expect(src).toContain("useOpenJournalPeek");
    expect(src).toContain("openJournalPeek");
    expect(src).toContain("PeekActionsStop");
  });

  it("general ledger opens the shared TransactionPeek drawer", () => {
    const src = sourceDeclaring("GeneralLedgerTable");
    expect(src).toContain("useTransactionPeek");
    expect(src).toContain("openPeek");
    expect(src).toContain("PeekActionsStop");
  });

  it("drawer surfaces Note and related note sections", () => {
    const src = sourceDeclaring("TransactionPeekProvider");
    expect(src).toContain("relatedNote");
    expect(src).toMatch(/\bNote\b/);
    expect(src).toContain("relatedNoteLabel");
  });
});
