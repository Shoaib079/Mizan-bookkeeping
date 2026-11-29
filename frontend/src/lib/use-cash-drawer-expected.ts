"use client";

/** Load Main Drawer book balance as of the Count cash / Close day session date. */

import { useEffect, useState } from "react";

import {
  fetchMoneyAccountBalanceAsOf,
  sessionDateIso,
} from "@/lib/cash-drawer-expected";

type Args = {
  open: boolean;
  entityId: string | null | undefined;
  moneyAccountId: string;
  dateText: string;
  /** Live list balance — used only until the first as-of load succeeds. */
  liveBalanceKurus: number | null;
};

export function useCashDrawerExpectedBalance({
  open,
  entityId,
  moneyAccountId,
  dateText,
  liveBalanceKurus,
}: Args): number | null {
  const [expectedKurus, setExpectedKurus] = useState<number | null>(null);
  const asOfIso = sessionDateIso(dateText);

  useEffect(() => {
    if (!open || !entityId || !moneyAccountId || !asOfIso) {
      setExpectedKurus(null);
      return;
    }
    let cancelled = false;
    void fetchMoneyAccountBalanceAsOf(entityId, moneyAccountId, asOfIso)
      .then((balance) => {
        if (!cancelled) setExpectedKurus(balance);
      })
      .catch(() => {
        if (!cancelled) setExpectedKurus(null);
      });
    return () => {
      cancelled = true;
    };
  }, [open, entityId, moneyAccountId, asOfIso]);

  if (expectedKurus !== null) return expectedKurus;
  // Incomplete date or first paint — fall back to live list balance.
  if (!asOfIso) return liveBalanceKurus;
  return expectedKurus ?? liveBalanceKurus;
}
