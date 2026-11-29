import { describe, expect, it } from "vitest";

import { journalPeekUrl, peekEntryFromApi } from "@/lib/journal-peek";

describe("journal peek mapping", () => {
  it("builds the single-entry URL", () => {
    expect(journalPeekUrl("ent-1", "je-9")).toBe(
      "/entities/ent-1/ledger/entries/by-id/je-9",
    );
  });

  it("maps lines, note, and related note from the API", () => {
    const peek = peekEntryFromApi({
      id: "je-1",
      entry_date: "2026-07-16",
      description: "Taxi to market",
      source: "expense_entry",
      status: "posted",
      lines: [
        {
          amount_kurus: 5000,
          side: "debit",
          account_label: "5000 · General expense",
        },
        { amount_kurus: 5000, side: "credit", account_label: "1000 · Cash" },
      ],
      related_note: "Receipt in drawer",
      related_note_label: "Notes",
    });

    expect(peek.description).toBe("Taxi to market");
    expect(peek.relatedNote).toBe("Receipt in drawer");
    expect(peek.relatedNoteLabel).toBe("Notes");
    expect(peek.lines?.[0]?.account_label).toContain("General expense");
  });

  it("falls back to seed related note when API omits it", () => {
    const peek = peekEntryFromApi(
      {
        id: "je-2",
        entry_date: "2026-07-16",
        description: "Supplier payment",
        source: "payment",
        lines: [],
      },
      {
        relatedNote: "INV-44",
        relatedNoteLabel: "Invoice / dekont no.",
      },
    );
    expect(peek.relatedNote).toBe("INV-44");
    expect(peek.relatedNoteLabel).toBe("Invoice / dekont no.");
  });
});
