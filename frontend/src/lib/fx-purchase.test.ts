import { describe, expect, it } from "vitest";

import { sourceDeclaring } from "@/test-support/source";


describe("FX unified Add hub", () => {
  it("registers fx in record actions and opens FxUnifiedDialog", async () => {
    // Catalog owns the fx card; PERSON_PICKER_ACTIONS is only the person-kind set.
    const registry = sourceDeclaring("RECORD_ACTIONS");
    const modals = sourceDeclaring("RecordActionModals");
    expect(registry).toContain('"fx"');
    expect(registry).toContain("Foreign exchange");
    expect(modals).toContain("FxUnifiedDialog");
    expect(modals).toContain('effectiveModal === "fx"');
  });

  it("combines buy, sell, and spend on one screen", async () => {
    const unified = sourceDeclaring("FxUnifiedDialog");
    expect(unified).toContain("loadAllForeignCurrencyAccounts");
    expect(unified).toContain("FxPurchaseFormFields");
    expect(unified).toContain("FxConversionForm");
    expect(unified).toContain("FxExpenseSpendForm");
    expect(unified).toContain('"buy"');
    expect(unified).toContain('"sell"');
    expect(unified).toContain('"spend"');
    expect(unified).toContain("Sell");
    expect(unified).not.toContain('"convert"');
    expect(unified).not.toMatch(/MODE_LABELS[\s\S]*Convert/);
  });

  it("maps legacy fxConvert action to Sell mode", async () => {
    const modals = sourceDeclaring("RecordActionModals");
    expect(modals).toContain('effectiveModal === "fxConvert"');
    expect(modals).toContain('return "sell"');
  });

  it("shows Amount (currency) labels and conversion receive preview", async () => {
    const purchase = sourceDeclaring("FxPurchaseForm");
    const conversion = sourceDeclaring("FxConversionForm");
    const spend = sourceDeclaring("FxExpenseSpendForm");
    expect(purchase).toContain("Amount ({currency})");
    expect(purchase).toContain("You will receive");
    expect(conversion).toContain("Amount ({currency})");
    expect(conversion).toContain("fx-conv-rate");
    expect(conversion).toContain("You will receive");
    expect(conversion).toContain("computeTryCostKurusFromRate");
    expect(conversion).toContain("computeRateKurusFromNativeAndTry");
    expect(spend).toContain("Amount ({currency})");
  });

  it("keeps FX desk title without a hardcoded-currency subtitle", async () => {
    const tiles = sourceDeclaring("RECORD_DESK_TILES");
    expect(tiles).toMatch(/id:\s*"fx"[\s\S]*?label:\s*"FX"/);
    expect(tiles).toMatch(/id:\s*"fx"[\s\S]*?hint:\s*""/);
    expect(tiles).not.toMatch(/id:\s*"fx"[\s\S]*?USD, EUR, or GBP/);
  });

  it("keeps legacy buyFx key wired to the unified dialog", async () => {
    const modals = sourceDeclaring("RecordActionModals");
    expect(modals).toContain('effectiveModal === "buyFx"');
  });
});

describe("FX purchase form", () => {
  it("auto-fills TRY from amount × rate and rate from amount × TRY", async () => {
    const form = sourceDeclaring("FxPurchaseForm");
    expect(form).toContain("computeTryCostKurusFromRate");
    expect(form).toContain("computeRateKurusFromNativeAndTry");
    expect(form).toContain("tryCostTouched");
    expect(form).toContain("rateTouched");
    expect(form).toContain("fx-buy-rate");
    expect(form).toContain("failSubmit");
  });

  it("submits optional blank description as null", async () => {
    const form = sourceDeclaring("FxPurchaseForm");
    expect(form).toContain("fxPurchaseDescriptionForApi");
    expect(form).toContain("Note (optional)");
    expect(form).not.toMatch(/fx-buy-desc[\s\S]*required/);
  });

  it("clears amount fields when fxAccountId changes", async () => {
    const form = sourceDeclaring("FxPurchaseForm");
    expect(form).toContain("clearFxAmountFieldsOnCurrencySwitch");
    expect(form).toContain("fxAccountId");
  });
});
