"use client";

/** FX purchase — Phase 9 Slice 4. */

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";

import { CashDrawerPicker } from "@/components/forms/cash-drawer-picker";
import { Button } from "@/components/ui/button";
import { DateInput } from "@/components/ui/date-input";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/input";
import { MoneyInput } from "@/components/ui/money-input";
import { apiFetch } from "@/lib/api";
import { useSubmitIdempotency } from "@/lib/use-submit-idempotency";
import { useToast } from "@/lib/toast";
import type { MoneyAccountLeaf } from "@/lib/banking-types";
import { useEntity } from "@/lib/entity-context";
import { parseFxNative } from "@/lib/fx-money";
import {
  clearFxAmountFieldsOnCurrencySwitch,
  computeRateKurusFromNativeAndTry,
  computeTryCostKurusFromRate,
  fxPurchaseDescriptionForApi,
} from "@/lib/fx-purchase-helpers";
import { defaultMainDrawerId } from "@/lib/load-money-accounts";
import { formatKurus, parseTrDate, parseTryToKurus } from "@/lib/money";
import { todayTrDate } from "@/lib/dates";

export type FxPurchaseFormFieldsProps = {
  fxAccountId: string;
  currency: string;
  onSaved?: () => void;
  onClose?: () => void;
};

export function FxPurchaseFormFields({
  fxAccountId,
  currency,
  onSaved,
  onClose,
}: FxPurchaseFormFieldsProps) {
  const { entityId, actorId } = useEntity();
  const { toast } = useToast();
  const submitIdempotency = useSubmitIdempotency();
  const prevFxAccountId = useRef(fxAccountId);

  const [tryCashAccounts, setTryCashAccounts] = useState<MoneyAccountLeaf[]>(
    [],
  );
  const [tryCashId, setTryCashId] = useState("");
  const [nativeText, setNativeText] = useState("");
  const [rateText, setRateText] = useState("");
  const [tryCostText, setTryCostText] = useState("");
  const [tryCostTouched, setTryCostTouched] = useState(false);
  const [rateTouched, setRateTouched] = useState(false);
  const [dateText, setDateText] = useState(() => todayTrDate());
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadAccounts = useCallback(async () => {
    if (!entityId) return;
    const cashRes = await apiFetch<{ items: MoneyAccountLeaf[] }>(
      `/entities/${entityId}/banking/accounts?account_kind=cash&limit=50`,
    );
    const accounts = cashRes.items.filter((a) => a.is_active);
    setTryCashAccounts(accounts);
    const drawerId = defaultMainDrawerId(
      accounts.map((a) => ({
        id: a.id,
        gl_account_id: "",
        name: a.name,
        account_kind: a.account_kind,
      })),
    );
    if (drawerId) setTryCashId(drawerId);
    else if (accounts[0]) setTryCashId(accounts[0].id);
  }, [entityId]);

  useEffect(() => {
    submitIdempotency.resetSubmit();
    void loadAccounts().catch(() => undefined);
  }, [loadAccounts, submitIdempotency]);

  useEffect(() => {
    if (prevFxAccountId.current === fxAccountId) return;
    prevFxAccountId.current = fxAccountId;
    const cleared = clearFxAmountFieldsOnCurrencySwitch();
    setNativeText(cleared.nativeText);
    setRateText(cleared.rateText);
    setTryCostText(cleared.tryCostText);
    setTryCostTouched(cleared.tryCostTouched);
    setRateTouched(cleared.rateTouched);
  }, [fxAccountId]);

  useEffect(() => {
    if (tryCostTouched) return;
    const computed = computeTryCostKurusFromRate(nativeText, rateText);
    if (computed === null) return;
    setTryCostText(formatKurus(computed));
  }, [nativeText, rateText, tryCostTouched]);

  useEffect(() => {
    if (rateTouched) return;
    const computed = computeRateKurusFromNativeAndTry(nativeText, tryCostText);
    if (computed === null) return;
    setRateText(formatKurus(computed));
  }, [nativeText, tryCostText, rateTouched]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!entityId) {
      setError("Select a restaurant in the sidebar first.");
      return;
    }
    const nativeQuantity = parseFxNative(nativeText);
    const tryCostKurus = parseTryToKurus(tryCostText);
    const purchaseDate = parseTrDate(dateText);
    if (nativeQuantity === null || nativeQuantity <= 0) {
      setError(`Enter a valid ${currency} amount.`);
      return;
    }
    if (tryCostKurus === null || tryCostKurus <= 0) {
      setError("Enter a valid TRY cost.");
      return;
    }
    if (!purchaseDate) {
      setError("Date must be DD.MM.YYYY.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const idempotencyKey = submitIdempotency.beginSubmit();
      await apiFetch(`/entities/${entityId}/fx/purchases`, {
        method: "POST",
        idempotencyKey,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fx_money_account_id: fxAccountId,
          try_cash_money_account_id: tryCashId,
          native_quantity: nativeQuantity,
          try_cost_kurus: tryCostKurus,
          purchase_date: purchaseDate,
          description: fxPurchaseDescriptionForApi(description),
          actor_id: actorId,
        }),
      });
      submitIdempotency.completeSubmit();
      onSaved?.();
      toast("FX purchase recorded");
      onClose?.();
      setNativeText("");
      setRateText("");
      setTryCostText("");
      setTryCostTouched(false);
      setRateTouched(false);
      setDescription("");
    } catch (err) {
      submitIdempotency.failSubmit();
      setError(err instanceof Error ? err.message : "Purchase failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div>
        <Label htmlFor="fx-buy-date">Date (DD.MM.YYYY)</Label>
        <DateInput
          id="fx-buy-date"
          value={dateText}
          onChange={setDateText}
          required
        />
      </div>
      <div>
        <Label htmlFor="fx-buy-native">Amount ({currency})</Label>
        <Input
          id="fx-buy-native"
          placeholder="e.g. 100,00"
          value={nativeText}
          onChange={(e) => setNativeText(e.target.value)}
          required
        />
      </div>
      <div>
        <Label htmlFor="fx-buy-rate">Rate (TRY per 1 {currency})</Label>
        <MoneyInput
          id="fx-buy-rate"
          placeholder="e.g. 34,50"
          value={rateText}
          onChange={(value) => {
            setRateTouched(true);
            setRateText(value);
          }}
        />
      </div>
      <div>
        <Label htmlFor="fx-buy-try">TRY paid</Label>
        <MoneyInput
          id="fx-buy-try"
          placeholder="e.g. 3.450,00"
          value={tryCostText}
          onChange={(value) => {
            setTryCostTouched(true);
            setTryCostText(value);
          }}
          required
        />
        {nativeText.trim() && (
          <p className="mt-1.5 text-sm text-muted-foreground">
            You will receive {nativeText.trim()} {currency}
          </p>
        )}
      </div>
      <CashDrawerPicker
        id="fx-buy-from"
        accounts={tryCashAccounts}
        value={tryCashId}
        onValueChange={setTryCashId}
        label="Pay from cash drawer"
      />
      <div>
        <Label htmlFor="fx-buy-desc">Note (optional)</Label>
        <Input
          id="fx-buy-desc"
          placeholder={`Buy ${currency}`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={submitting}>
        {submitting ? "Recording…" : "Record purchase"}
      </Button>
    </form>
  );
}

type Props = {
  open: boolean;
  onClose: () => void;
  fxAccountId: string;
  currency: string;
  onSaved?: () => void;
};

export function FxPurchaseForm({
  open,
  onClose,
  fxAccountId,
  currency,
  onSaved,
}: Props) {
  return (
    <Dialog open={open} title={`Buy ${currency}`} onClose={onClose}>
      {open && (
        <FxPurchaseFormFields
          key={fxAccountId}
          fxAccountId={fxAccountId}
          currency={currency}
          onSaved={onSaved}
          onClose={onClose}
        />
      )}
    </Dialog>
  );
}
