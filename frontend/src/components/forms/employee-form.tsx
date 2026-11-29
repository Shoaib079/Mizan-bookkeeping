"use client";

import { FormEvent, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { parseFxNative } from "@/lib/fx-money";
import { parseTryToKurus } from "@/lib/money";
import { formatCashPrefill } from "@/lib/staff-salary";
import { useSubmitIdempotency } from "@/lib/use-submit-idempotency";
import { useEntity } from "@/lib/entity-context";
import { useToast } from "@/lib/toast";

export type EmployeeRow = {
  id: string;
  name: string;
  pay_currency: string;
  monthly_salary_minor: number | null;
  is_active: boolean;
  notes: string | null;
};

type Props = {
  open: boolean;
  onClose: () => void;
  employee?: EmployeeRow | null;
  onSaved?: () => void;
};

function parseSalaryMinor(text: string, isTry: boolean): number | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  return isTry ? parseTryToKurus(trimmed) : parseFxNative(trimmed);
}

export function EmployeeForm({ open, onClose, employee, onSaved }: Props) {
  const { entityId } = useEntity();
  const { toast } = useToast();
  const submitIdempotency = useSubmitIdempotency();

  useEffect(() => {
    if (open) submitIdempotency.resetSubmit();
  }, [open, submitIdempotency]);
  const editing = Boolean(employee);
  const [name, setName] = useState("");
  const [payCurrency, setPayCurrency] = useState("TRY");
  const [monthlySalaryText, setMonthlySalaryText] = useState("");
  const [notes, setNotes] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const currency = employee?.pay_currency ?? "TRY";
    setName(employee?.name ?? "");
    setPayCurrency(currency);
    setMonthlySalaryText(
      employee?.monthly_salary_minor != null && employee.monthly_salary_minor > 0
        ? formatCashPrefill(employee.monthly_salary_minor, currency === "TRY")
        : "",
    );
    setNotes(employee?.notes ?? "");
    setIsActive(employee?.is_active ?? true);
    setError(null);
  }, [open, employee]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!entityId) {
      setError("Select a restaurant in the sidebar first.");
      return;
    }
    const isTry = (editing ? employee?.pay_currency : payCurrency) === "TRY";
    const salaryMinor = parseSalaryMinor(monthlySalaryText, Boolean(isTry));
    if (monthlySalaryText.trim() && (salaryMinor == null || salaryMinor <= 0)) {
      setError("Enter a valid monthly salary, or leave it blank.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      if (editing && employee) {
        const idempotencyKey = submitIdempotency.beginSubmit();
        await apiFetch(
          `/entities/${entityId}/staff/employees/${employee.id}`,
          {
            method: "PATCH",
          idempotencyKey,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name,
              notes: notes || null,
              is_active: isActive,
              ...(salaryMinor != null ? { monthly_salary_minor: salaryMinor } : {}),
            }),
          },
        );
        submitIdempotency.completeSubmit();
      } else {
        const idempotencyKey = submitIdempotency.beginSubmit();
        await apiFetch(`/entities/${entityId}/staff/employees`, {
          method: "POST",
          idempotencyKey,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            pay_currency: payCurrency,
            notes: notes || null,
            ...(salaryMinor != null ? { monthly_salary_minor: salaryMinor } : {}),
          }),
        });
        submitIdempotency.completeSubmit();
      }
      onSaved?.();
      onClose();
      toast(editing ? "Employee updated" : "Employee added");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      title={editing ? "Edit employee" : "New employee"}
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <Label htmlFor="emp-name">Name</Label>
          <Input
            id="emp-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        {!editing && (
          <div>
            <Label htmlFor="emp-currency">Pay currency</Label>
            <Select
              id="emp-currency"
              value={payCurrency}
              onChange={(e) => setPayCurrency(e.target.value)}
            >
              <option value="TRY">TRY</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </Select>
          </div>
        )}
        <div>
          <Label htmlFor="emp-monthly-salary">
            Monthly salary ({editing ? employee?.pay_currency : payCurrency})
          </Label>
          <Input
            id="emp-monthly-salary"
            value={monthlySalaryText}
            onChange={(e) => setMonthlySalaryText(e.target.value)}
            inputMode="decimal"
            placeholder="Optional — prefills Pay salary"
          />
        </div>
        <div>
          <Label htmlFor="emp-notes">Notes (optional)</Label>
          <Input
            id="emp-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
        {editing && (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            Active
          </label>
        )}
        {editing && (
          <p className="text-xs text-muted-foreground">
            Inactive staff stay in the ledger and financial reports; records are
            never deleted.
          </p>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : editing ? "Save changes" : "Create employee"}
        </Button>
      </form>
    </Dialog>
  );
}
