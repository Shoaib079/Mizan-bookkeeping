"use client";

/** FX expense spend — Phase 9 Slice 4. */

import { FormEvent, useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { DateInput } from "@/components/ui/date-input";
import { FormDialogShell } from "@/components/ui/form-dialog-shell";
import { Combobox } from "@/components/ui/combobox";
import { Input, Label } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { useSubmitIdempotency } from "@/lib/use-submit-idempotency";
import { useToast } from "@/lib/toast";
import { useEntity } from "@/lib/entity-context";
import { parseFxNative } from "@/lib/fx-money";
import { parseTrDate } from "@/lib/money";
import {
  filterExpenseAccounts,
  formatExpenseAccountLabel,
  type ChartAccount,
} from "@/lib/expense-accounts";
import { todayTrDate } from "@/lib/dates";

type Props = {
  open: boolean;
  onClose: () => void;
  fxAccountId: string;
  currency: string;
  dateText?: string;
  onDateChange?: (value: string) => void;
  embedded?: boolean;
  onSaved?: () => void;
};

export function FxExpenseSpendForm({
  open,
  onClose,
  fxAccountId,
  currency,
  dateText: controlledDateText,
  onDateChange,
  embedded,
  onSaved,
}: Props) {
  const { entityId, actorId } = useEntity();
  const { toast } = useToast();
  const submitIdempotency = useSubmitIdempotency();

  useEffect(() => {
    if (open) submitIdempotency.resetSubmit();
  }, [open, submitIdempotency]);
  const [expenseAccounts, setExpenseAccounts] = useState<ChartAccount[]>([]);
  const [expenseAccountId, setExpenseAccountId] = useState("");
  const [nativeText, setNativeText] = useState("");
  const [localDateText, setLocalDateText] = useState("");
  const dateText = controlledDateText ?? localDateText;
  const setDateText = onDateChange ?? setLocalDateText;

  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadAccounts = useCallback(async () => {
    if (!entityId) return;
    const res = await apiFetch<{ items: ChartAccount[] }>(
      `/entities/${entityId}/chart-of-accounts?limit=200`,
    );
    const expenses = filterExpenseAccounts(res.items);
    setExpenseAccounts(expenses);
    if (expenses[0]) setExpenseAccountId(expenses[0].id);
  }, [entityId]);

  useEffect(() => {
    if (open) {
      if (controlledDateText === undefined) setDateText(todayTrDate());
      void loadAccounts().catch(() => undefined);
    }
  }, [open, loadAccounts, controlledDateText, setDateText]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!entityId) {
      setError("Select a restaurant in the sidebar first.");
      return;
    }
    const nativeQuantity = parseFxNative(nativeText);
    const spendDate = parseTrDate(dateText);
    if (nativeQuantity === null || nativeQuantity <= 0) {
      setError(`Enter a valid ${currency} amount.`);
      return;
    }
    if (!spendDate) {
      setError("Date must be DD.MM.YYYY.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const idempotencyKey = submitIdempotency.beginSubmit();
      await apiFetch(`/entities/${entityId}/fx/expense-spends`, {
        method: "POST",
        idempotencyKey,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fx_money_account_id: fxAccountId,
          expense_account_id: expenseAccountId,
          native_quantity: nativeQuantity,
          spend_date: spendDate,
          description,
          actor_id: actorId,
        }),
      });
      submitIdempotency.completeSubmit();
      onSaved?.();
      toast("FX spend recorded");
      onClose();
      setNativeText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Spend failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormDialogShell
      embedded={embedded}
      open={open}
      title={`Spend ${currency} on expense`}
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <Label htmlFor="fx-spend-date">Date (DD.MM.YYYY)</Label>
          <DateInput
            id="fx-spend-date"
            value={dateText}
            onChange={setDateText}
            required
          />
        </div>
        <div>
          <Label htmlFor="fx-spend-native">Amount ({currency})</Label>
          <Input
            id="fx-spend-native"
            placeholder="e.g. 25,00"
            value={nativeText}
            onChange={(e) => setNativeText(e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="fx-spend-exp">Expense account</Label>
          <Combobox
            id="fx-spend-exp"
            value={expenseAccountId}
            onValueChange={setExpenseAccountId}
            options={expenseAccounts.map((a) => ({
              value: a.id,
              label: formatExpenseAccountLabel(a),
            }))}
            placeholder="Expense account…"
          />
        </div>
        <div>
          <Label htmlFor="fx-spend-desc">Note (optional)</Label>
          <Input
            id="fx-spend-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={submitting}>
          {submitting ? "Recording…" : "Record spend"}
        </Button>
      </form>
    </FormDialogShell>
  );
}
