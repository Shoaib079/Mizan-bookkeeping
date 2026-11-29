/** Soft advisories for same-day cash vs card daily sales (Decisions §9). */

export type DaySalesSides = {
  cashPosted: boolean;
  cardPosted: boolean;
};

export function missingSideWarnings(sides: {
  cashKurus: number;
  cardKurus: number;
}): string[] {
  const warnings: string[] = [];
  if (sides.cashKurus > 0 && sides.cardKurus <= 0) {
    warnings.push("No card sales recorded for this day yet");
  }
  if (sides.cardKurus > 0 && sides.cashKurus <= 0) {
    warnings.push("No cash sales recorded for this day yet");
  }
  return warnings;
}

/** Warnings while typing — same copy as API, never blocks submit. */
export function draftMissingSideWarnings(input: {
  cashText: string;
  cardText: string;
  cashKurus: number;
  cardKurus: number;
}): string[] {
  const hasCash = input.cashText.trim() !== "" && input.cashKurus > 0;
  const hasCard = input.cardText.trim() !== "" && input.cardKurus > 0;
  if (!hasCash && !hasCard) return [];
  return missingSideWarnings({
    cashKurus: hasCash ? input.cashKurus : 0,
    cardKurus: hasCard ? input.cardKurus : 0,
  });
}

export function postedSidesFromSummaries(
  items: Array<{
    status: string;
    confirmed_cash_kurus?: number | null;
    confirmed_card_kurus?: number | null;
    cash_kurus: number;
    card_kurus: number;
  }>,
): DaySalesSides {
  let cash = 0;
  let card = 0;
  for (const row of items) {
    if (row.status !== "posted") continue;
    cash += row.confirmed_cash_kurus ?? row.cash_kurus;
    card += row.confirmed_card_kurus ?? row.card_kurus;
  }
  return { cashPosted: cash > 0, cardPosted: card > 0 };
}
