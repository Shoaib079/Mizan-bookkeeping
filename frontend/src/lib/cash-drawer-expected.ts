/** Book balance for Count cash / Close day — as of the session date. */

import { apiFetch } from "@/lib/api";
import { parseTrDate } from "@/lib/money";

/** ISO YYYY-MM-DD from DD.MM.YYYY session date, or null if incomplete. */
export function sessionDateIso(dateText: string): string | null {
  return parseTrDate(dateText.trim());
}

type ExpectedRead = {
  money_account_id: string;
  as_of: string;
  expected_balance_kurus: number;
};

export async function fetchMoneyAccountBalanceAsOf(
  entityId: string,
  moneyAccountId: string,
  asOfIso: string,
): Promise<number> {
  const params = new URLSearchParams({
    money_account_id: moneyAccountId,
    as_of: asOfIso,
  });
  const res = await apiFetch<ExpectedRead>(
    `/entities/${entityId}/cash/drawer-sessions/expected?${params}`,
  );
  return res.expected_balance_kurus;
}
