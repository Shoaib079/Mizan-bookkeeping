/** Fetch + map a journal entry for TransactionPeek. */

import { apiFetch } from "@/lib/api";
import type { PeekEntry, PeekEntryLine } from "@/components/ledger/transaction-drawer";

export type JournalPeekLineApi = {
  amount_kurus: number;
  side: "debit" | "credit";
  account_label?: string | null;
};

export type JournalPeekApi = {
  id: string;
  entry_date: string;
  description: string;
  source: string;
  status?: string;
  reverses_entry_id?: string | null;
  reversed_by_entry_id?: string | null;
  amends_entry_id?: string | null;
  amended_by_entry_id?: string | null;
  lines: JournalPeekLineApi[];
  related_note?: string | null;
  related_note_label?: string | null;
};

export type OpenJournalPeekSeed = {
  journalEntryId: string;
  /** Optional related note from the list row when the API has none yet. */
  relatedNote?: string | null;
  relatedNoteLabel?: string;
};

export function journalPeekUrl(entityId: string, entryId: string): string {
  return `/entities/${entityId}/ledger/entries/by-id/${entryId}`;
}

export function peekEntryFromApi(
  entry: JournalPeekApi,
  seed?: Pick<OpenJournalPeekSeed, "relatedNote" | "relatedNoteLabel">,
): PeekEntry {
  const lines: PeekEntryLine[] = entry.lines.map((line) => ({
    amount_kurus: line.amount_kurus,
    side: line.side,
    account_label: line.account_label ?? undefined,
  }));
  const relatedNote =
    (entry.related_note && entry.related_note.trim()) ||
    (seed?.relatedNote && seed.relatedNote.trim()) ||
    null;
  const relatedNoteLabel =
    entry.related_note_label ||
    seed?.relatedNoteLabel ||
    (relatedNote ? "Notes" : undefined);
  return {
    id: entry.id,
    entry_date: entry.entry_date,
    description: entry.description,
    source: entry.source,
    status: entry.status,
    reverses_entry_id: entry.reverses_entry_id,
    reversed_by_entry_id: entry.reversed_by_entry_id,
    amends_entry_id: entry.amends_entry_id,
    amended_by_entry_id: entry.amended_by_entry_id,
    lines,
    relatedNote: relatedNote || undefined,
    relatedNoteLabel,
  };
}

export async function fetchJournalPeek(
  entityId: string,
  seed: OpenJournalPeekSeed,
): Promise<PeekEntry> {
  const entry = await apiFetch<JournalPeekApi>(
    journalPeekUrl(entityId, seed.journalEntryId),
  );
  return peekEntryFromApi(entry, seed);
}
