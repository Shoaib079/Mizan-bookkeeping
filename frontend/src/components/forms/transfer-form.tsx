"use client";

/** Account transfer — Phase 9 Slice 4. */

import { FormEvent, useCallback, useEffect, useState } from "react";
import { ArrowUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DateInput } from "@/components/ui/date-input";
import { Dialog } from "@/components/ui/dialog";
import { Combobox } from "@/components/ui/combobox";
import { Input, Label } from "@/components/ui/input";
import { MoneyInput } from "@/components/ui/money-input";
import { ValidationHint } from "@/components/ui/validation-hint";
import { apiFetch } from "@/lib/api";
import { useSubmitIdempotency } from "@/lib/use-submit-idempotency";
import { useToast } from "@/lib/toast";
import {
  cashHomeReferenceAccount,
  filterTransferMoneyAccounts,
  formatMoneyAccountOptionLabel,
  loadBankAndCashAccounts,
  mainTillAccount,
  type MoneyAccountOption,
} from "@/lib/load-money-accounts";
import { useEntity } from "@/lib/entity-context";
import { parseTrDate, parseTryToKurus } from "@/lib/money";
import { todayTrDate } from "@/lib/dates";

type Props = {
  open: boolean;
  onClose: () => void;
  defaultFromId?: string;
  defaultToId?: string;
  onTransferred?: () => void;
  /** When true, render the form body without a Dialog shell (Record desk). */
  embedded?: boolean;
};

export function TransferForm({
  open,
  onClose,
  defaultFromId,
  defaultToId,
  onTransferred,
  embedded = false,
}: Props) {
  const { entityId, actorId } = useEntity();
  const { toast } = useToast();
  const submitIdempotency = useSubmitIdempotency();

  useEffect(() => {
    if (open) submitIdempotency.resetSubmit();
  }, [open, submitIdempotency]);
  const [accounts, setAccounts] = useState<MoneyAccountOption[]>([]);
  const [fromId, setFromId] = useState("");
  const [toId, setToId] = useState("");
  const [dateText, setDateText] = useState("");
  const [amountText, setAmountText] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function swapTransferDirection() {
    setFromId(toId);
    setToId(fromId);
  }

  const loadAccounts = useCallback(async () => {
    if (!entityId) return;
    // Cash + bank only — FX wallets and credit cards are not transfer endpoints.
    const items = filterTransferMoneyAccounts(
      await loadBankAndCashAccounts(entityId),
    );
    const mainCash = mainTillAccount(items);
    const homeCash = cashHomeReferenceAccount(items);
    const pair =
      mainCash && homeCash && mainCash.id !== homeCash.id
        ? [mainCash, homeCash]
        : items;
    setAccounts(pair);
    if (defaultFromId) setFromId(defaultFromId);
    else if (pair[0]) setFromId(pair[0].id);
    if (defaultToId) setToId(defaultToId);
    else if (pair[1]) setToId(pair[1].id);
  }, [entityId, defaultFromId, defaultToId]);

  useEffect(() => {
    if (open) {
      setDateText(todayTrDate());
      setDescription("");
      setError(null);
      void loadAccounts().catch(() => undefined);
    }
  }, [open, loadAccounts]);

  const amountKurus = parseTryToKurus(amountText);
  const sameAccount = fromId !== "" && toId !== "" && fromId === toId;
  const amountInvalid =
    amountText.trim() !== "" &&
    (amountKurus === null || amountKurus <= 0);
  const submitBlocked =
    sameAccount ||
    amountKurus === null ||
    amountKurus <= 0 ||
    !fromId ||
    !toId;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!entityId) {
      setError("Select a restaurant in the sidebar first.");
      return;
    }
    if (fromId === toId) {
      setError("From and to accounts must differ.");
      return;
    }
    const amountKurus = parseTryToKurus(amountText);
    const transferDate = parseTrDate(dateText);
    if (amountKurus === null || amountKurus <= 0) {
      setError("Enter a valid amount.");
      return;
    }
    if (!transferDate) {
      setError("Date must be DD.MM.YYYY.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const idempotencyKey = submitIdempotency.beginSubmit();
      await apiFetch(`/entities/${entityId}/banking/transfers`, {
        method: "POST",
        idempotencyKey,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from_money_account_id: fromId,
          to_money_account_id: toId,
          transfer_date: transferDate,
          amount_kurus: amountKurus,
          description,
          actor_id: actorId,
        }),
      });
      submitIdempotency.completeSubmit();
      onTransferred?.();
      toast("Transfer recorded");
      onClose();
      setAmountText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transfer failed");
    } finally {
      setSubmitting(false);
    }
  }

  const accountOptions = accounts.map((a) => ({
    value: a.id,
    label: formatMoneyAccountOptionLabel(a, {
      cashAccountCount: accounts.filter((row) => row.account_kind === "cash")
        .length,
    }),
  }));

  if (!open && !embedded) return null;

  const formBody = (
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <Label htmlFor="xfer-date">Date (DD.MM.YYYY)</Label>
          <DateInput
            id="xfer-date"
            value={dateText}
            onChange={setDateText}
            required
          />
        </div>
        <div>
          <Label htmlFor="xfer-from">From</Label>
          <Combobox
            id="xfer-from"
            value={fromId}
            onValueChange={setFromId}
            options={accountOptions}
            placeholder="From account…"
          />
        </div>
        <div>
          <Label htmlFor="xfer-to">To</Label>
          <Combobox
            id="xfer-to"
            value={toId}
            onValueChange={setToId}
            options={accountOptions}
            placeholder="To account…"
          />
        </div>
        <Button
          type="button"
          variant="secondary"
          className="w-full"
          onClick={swapTransferDirection}
          disabled={!fromId || !toId || submitting}
          title="Swap from and to accounts"
        >
          <ArrowUpDown className="mr-2 size-4" />
          Swap direction
        </Button>
        {sameAccount && (
          <ValidationHint>From and to accounts must be different.</ValidationHint>
        )}
        <div>
          <Label htmlFor="xfer-amount">Amount (TRY)</Label>
          <MoneyInput
            id="xfer-amount"
            placeholder="e.g. 1.500,00"
            value={amountText}
            onChange={setAmountText}
            showPreview={false}
            showInvalidHint={false}
            required
          />
          {amountInvalid && (
            <ValidationHint>Enter an amount greater than zero.</ValidationHint>
          )}
        </div>
        <div>
          <Label htmlFor="xfer-desc">Note (optional)</Label>
          <Input
            id="xfer-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional note"
          />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={submitting || submitBlocked}>
          {submitting ? "Transferring…" : "Record transfer"}
        </Button>
      </form>
  );

  if (embedded) return formBody;

  return (
    <Dialog open={open} title="Transfer between accounts" onClose={onClose}>
      {formBody}
    </Dialog>
  );
}
