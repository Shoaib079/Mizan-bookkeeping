import { parseFxNative } from "@/lib/fx-money";
import { parseTryToKurus } from "@/lib/money";

/** TRY paid (kuruş) from foreign amount × rate (TRY per 1 unit). Rate is UI-only. */
export function computeTryCostKurusFromRate(
  nativeText: string,
  rateText: string,
): number | null {
  const nativeQuantity = parseFxNative(nativeText);
  const rateKurus = parseTryToKurus(rateText);
  if (
    nativeQuantity === null ||
    rateKurus === null ||
    nativeQuantity <= 0 ||
    rateKurus <= 0
  ) {
    return null;
  }
  return Math.round((nativeQuantity * rateKurus) / 100);
}

/** Rate (TRY kuruş per 1.00 foreign) from foreign amount + TRY total.
 *
 * Inverse of `computeTryCostKurusFromRate` so filling Amount + TRY paid can
 * fill Rate — the path owners use when they know what they paid, not the rate.
 */
export function computeRateKurusFromNativeAndTry(
  nativeText: string,
  tryCostText: string,
): number | null {
  const nativeQuantity = parseFxNative(nativeText);
  const tryCostKurus = parseTryToKurus(tryCostText);
  if (
    nativeQuantity === null ||
    tryCostKurus === null ||
    nativeQuantity <= 0 ||
    tryCostKurus <= 0
  ) {
    return null;
  }
  return Math.round((tryCostKurus * 100) / nativeQuantity);
}

/** Blank description → null for API; backend applies a ledger fallback. */
export function fxPurchaseDescriptionForApi(description: string): string | null {
  const trimmed = description.trim();
  return trimmed ? trimmed : null;
}

export function fxWalletToggleLabel(currency: string | null | undefined): string {
  return (currency ?? "?").toUpperCase();
}

export type FxAmountFieldState = {
  nativeText: string;
  rateText: string;
  tryCostText: string;
  tryCostTouched: boolean;
  rateTouched: boolean;
};

export function clearFxAmountFieldsOnCurrencySwitch(): FxAmountFieldState {
  return {
    nativeText: "",
    rateText: "",
    tryCostText: "",
    tryCostTouched: false,
    rateTouched: false,
  };
}

export function shouldClearFxAmountFields(
  previousWalletId: string,
  nextWalletId: string,
): boolean {
  return previousWalletId !== nextWalletId;
}
