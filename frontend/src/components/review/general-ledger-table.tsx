"use client";

/** GL results: count/pager + expandable entry table (desktop) / cards (phone). */

import { Fragment, type Dispatch, type SetStateAction } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

import type { CorrectableLedgerEntry } from "@/components/forms/correct-ledger-entry-form";
import { GlEntryActions } from "@/components/ledger/gl-entry-actions";
import { PeekActionsStop } from "@/components/ledger/peek-actions-stop";
import {
  useTransactionPeek,
  type PeekEntry,
} from "@/components/ledger/transaction-drawer";
import {
  EntryDetailPanel,
  type JournalEntryLine,
  type JournalEntryRow,
} from "@/components/review/general-ledger-entry-detail";
import { PAGE_SIZE } from "@/components/review/use-general-ledger-panel";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
} from "@/components/ui/data-table";
import { MobileCardList, MobileCardRow } from "@/components/ui/mobile-card-list";
import { StatusBadge } from "@/components/ui/status-badge";
import { journalEntryRowClassName } from "@/lib/ledger-display";
import {
  moneyAmountClassName,
  moneyLeadingIcon,
} from "@/lib/mobile-ledger-card";
import { formatTrDate, formatTry } from "@/lib/money";
import { ledgerRowSourceLabel } from "@/lib/transaction-registry";
import { useIsMobileShell } from "@/lib/use-mobile-shell";
import { cn } from "@/lib/utils";

function entryTotalKurus(lines: JournalEntryLine[]): number {
  return lines.reduce(
    (sum, line) => sum + (line.side === "debit" ? line.amount_kurus : 0),
    0,
  );
}

export type GeneralLedgerTableProps = {
  items: JournalEntryRow[];
  total: number;
  offset: number;
  pageStart: number;
  pageEnd: number;
  canPrev: boolean;
  canNext: boolean;
  focusId: string;
  expandedId: string | null;
  onExpandedIdChange: Dispatch<SetStateAction<string | null>>;
  onSetParams: (updates: Record<string, string | null>) => void;
  onCorrectTarget: (entry: CorrectableLedgerEntry) => void;
  onSaved: () => void;
  accountLabel: (accountId: string) => string;
  onNavigateEntry: (entryId: string) => void;
};

export function GeneralLedgerTable({
  items,
  total,
  offset,
  pageStart,
  pageEnd,
  canPrev,
  canNext,
  focusId,
  expandedId,
  onExpandedIdChange,
  onSetParams,
  onCorrectTarget,
  onSaved,
  accountLabel,
  onNavigateEntry,
}: GeneralLedgerTableProps) {
  const isMobile = useIsMobileShell();
  const { openTransaction } = useTransactionPeek();

  function openPeek(row: JournalEntryRow) {
    const peek: PeekEntry = {
      id: row.id,
      entry_date: row.entry_date,
      description: row.description,
      source: row.source,
      status: row.status,
      reverses_entry_id: row.reverses_entry_id,
      reversed_by_entry_id: row.reversed_by_entry_id,
      amends_entry_id: row.amends_entry_id,
      amended_by_entry_id: row.amended_by_entry_id,
      lines: row.lines.map((line) => ({
        amount_kurus: line.amount_kurus,
        side: line.side,
        account_label: accountLabel(line.account_id),
      })),
    };
    openTransaction(peek);
  }

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {total === 0
            ? "No entries in this range."
            : `${total} entr${total === 1 ? "y" : "ies"} · showing ${pageStart}–${pageEnd}`}
        </p>
        {total > PAGE_SIZE && (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              className="h-8 px-3"
              disabled={!canPrev}
              onClick={() =>
                onSetParams({
                  offset: String(Math.max(0, offset - PAGE_SIZE)),
                  focus: null,
                })
              }
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="h-8 px-3"
              disabled={!canNext}
              onClick={() =>
                onSetParams({
                  offset: String(offset + PAGE_SIZE),
                  focus: null,
                })
              }
            >
              Next
            </Button>
          </div>
        )}
      </div>

      {focusId && !items.some((row) => row.id === focusId) && (
        <p className="mb-3 text-xs text-muted-foreground">
          Linked entry not on this page — widen the date range or browse pages.
        </p>
      )}

      {items.length > 0 &&
        (isMobile ? (
          <div className="space-y-3">
            <MobileCardList>
              {items.map((row) => {
                const totalKurus = entryTotalKurus(row.lines);
                const expanded = expandedId === row.id;
                return (
                  <MobileCardRow
                    key={row.id}
                    title={row.description}
                    onClick={() => openPeek(row)}
                    meta={
                      <>
                        <span>
                          {ledgerRowSourceLabel(
                            row.source,
                            row.reverses_entry_id,
                          )}
                        </span>
                        <span>·</span>
                        <span>{formatTrDate(row.entry_date)}</span>
                        <StatusBadge status={row.status} />
                      </>
                    }
                    amount={formatTry(totalKurus)}
                    amountClassName={moneyAmountClassName(totalKurus)}
                    leadingIcon={moneyLeadingIcon(totalKurus)}
                    trailing={
                      <PeekActionsStop>
                        <div className="mt-1 flex flex-wrap justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            className="h-8 px-2 text-xs"
                            aria-expanded={expanded}
                            onClick={() =>
                              onExpandedIdChange((current) =>
                                current === row.id ? null : row.id,
                              )
                            }
                          >
                            {expanded ? "Hide" : "Lines"}
                          </Button>
                          <GlEntryActions
                            row={row}
                            onGenericEdit={() =>
                              onCorrectTarget({
                                id: row.id,
                                entry_date: row.entry_date,
                                description: row.description,
                                source: row.source,
                                lines: row.lines,
                              })
                            }
                            onSaved={onSaved}
                          />
                        </div>
                      </PeekActionsStop>
                    }
                  />
                );
              })}
            </MobileCardList>
            {expandedId &&
              items
                .filter((row) => row.id === expandedId)
                .map((row) => (
                  <div
                    key={row.id}
                    id={`ledger-entry-${row.id}`}
                    className="rounded-[var(--radius-list)] border border-border bg-card p-3"
                  >
                    <EntryDetailPanel
                      row={row}
                      accountLabel={accountLabel}
                      onNavigateEntry={onNavigateEntry}
                    />
                  </div>
                ))}
          </div>
        ) : (
          <DataTable wide>
            <DataTableHead>
              <tr>
                <DataTableHeaderCell>&nbsp;</DataTableHeaderCell>
                <DataTableHeaderCell>Date</DataTableHeaderCell>
                <DataTableHeaderCell>Source</DataTableHeaderCell>
                <DataTableHeaderCell>Description</DataTableHeaderCell>
                <DataTableHeaderCell>Status</DataTableHeaderCell>
                <DataTableHeaderCell align="right">Amount</DataTableHeaderCell>
                <DataTableHeaderCell>Actions</DataTableHeaderCell>
              </tr>
            </DataTableHead>
            <DataTableBody>
              {items.map((row) => {
                const expanded = expandedId === row.id;
                return (
                  <Fragment key={row.id}>
                    <tr
                      id={`ledger-entry-${row.id}`}
                      className={cn(
                        "cursor-pointer",
                        row.id === focusId
                          ? "bg-primary/5 hover:bg-muted/20"
                          : "hover:bg-muted/20",
                        journalEntryRowClassName(row.status),
                      )}
                      onClick={() => openPeek(row)}
                    >
                      <DataTableCell>
                        <PeekActionsStop>
                          <button
                            type="button"
                            className="rounded p-1 text-muted-foreground hover:text-foreground"
                            aria-expanded={expanded}
                            aria-label={
                              expanded ? "Collapse entry" : "Expand entry"
                            }
                            onClick={() =>
                              onExpandedIdChange((current) =>
                                current === row.id ? null : row.id,
                              )
                            }
                          >
                            {expanded ? (
                              <ChevronDown className="size-4" />
                            ) : (
                              <ChevronRight className="size-4" />
                            )}
                          </button>
                        </PeekActionsStop>
                      </DataTableCell>
                      <DataTableCell>
                        {formatTrDate(row.entry_date)}
                      </DataTableCell>
                      <DataTableCell>
                        {ledgerRowSourceLabel(
                          row.source,
                          row.reverses_entry_id,
                        )}
                      </DataTableCell>
                      <DataTableCell>{row.description}</DataTableCell>
                      <DataTableCell>
                        <StatusBadge status={row.status} />
                      </DataTableCell>
                      <DataTableCell align="right" className="tabular-nums">
                        {formatTry(entryTotalKurus(row.lines))}
                      </DataTableCell>
                      <DataTableCell align="right">
                        <PeekActionsStop>
                          <GlEntryActions
                            row={row}
                            onGenericEdit={() =>
                              onCorrectTarget({
                                id: row.id,
                                entry_date: row.entry_date,
                                description: row.description,
                                source: row.source,
                                lines: row.lines,
                              })
                            }
                            onSaved={onSaved}
                          />
                        </PeekActionsStop>
                      </DataTableCell>
                    </tr>
                    {expanded && (
                      <tr>
                        <td colSpan={7} className="p-0">
                          <EntryDetailPanel
                            row={row}
                            accountLabel={accountLabel}
                            onNavigateEntry={onNavigateEntry}
                          />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </DataTableBody>
          </DataTable>
        ))}
    </>
  );
}
