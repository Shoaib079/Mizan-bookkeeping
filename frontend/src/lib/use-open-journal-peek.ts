"use client";

/** Open the global TransactionPeek for any journal_entry_id (subledgers). */

import { useCallback, useState } from "react";

import { useTransactionPeek } from "@/components/ledger/transaction-drawer";
import { useEntity } from "@/lib/entity-context";
import {
  fetchJournalPeek,
  type OpenJournalPeekSeed,
} from "@/lib/journal-peek";
import { useToast } from "@/lib/toast";

export function useOpenJournalPeek() {
  const { entityId } = useEntity();
  const { openTransaction } = useTransactionPeek();
  const { toast } = useToast();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const openJournalPeek = useCallback(
    async (seed: OpenJournalPeekSeed) => {
      if (!entityId || !seed.journalEntryId) return;
      setLoadingId(seed.journalEntryId);
      try {
        const peek = await fetchJournalPeek(entityId, seed);
        openTransaction(peek);
      } catch (err) {
        toast(
          err instanceof Error ? err.message : "Could not load transaction",
        );
      } finally {
        setLoadingId(null);
      }
    },
    [entityId, openTransaction, toast],
  );

  return { openJournalPeek, loadingId };
}
