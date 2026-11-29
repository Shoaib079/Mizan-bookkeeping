"use client";

/** Suppliers list — directory with balances, search, and paging (audit A2/A3). */

import Link from "next/link";
import { useMemo, useState } from "react";

import { SupplierForm, type SupplierRow } from "@/components/forms/supplier-form";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/components/ui/data-table";
import { ForbiddenMessage } from "@/components/reports/forbidden-message";
import { ListPage } from "@/components/page/list-page";
import { EntityBalanceSticker } from "@/components/entity-balance-sticker";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/status-badge";
import { MobileCardList, MobileCardRow } from "@/components/ui/mobile-card-list";
import { Users } from "lucide-react";
import { DirectoryBalanceCell } from "@/components/directory-balance-cell";
import { useWriteChrome } from "@/lib/use-write-chrome";
import { useEntity } from "@/lib/entity-context";
import { formatTry } from "@/lib/money";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { useEntityList } from "@/lib/use-entity-list";
import { useSupplierBalances } from "@/lib/use-balance-map";
import { supplierDirectoryBalanceLabel } from "@/lib/supplier-balance";
import { cn } from "@/lib/utils";

/** Hub payables omit settled suppliers — missing after a successful load is ₺0.
 * Missing while loading / after a failed fetch must not look Settled. */
function supplierDirectoryBalanceMinor(
  balances: Map<string, number>,
  supplierId: string,
  opts: { loading: boolean; failed: boolean },
): number | undefined {
  if (opts.failed) return undefined;
  if (balances.has(supplierId)) return balances.get(supplierId);
  if (opts.loading) return undefined;
  return 0;
}

function SupplierCardList({
  rows,
  balances,
  balancesLoading,
  balancesFailed,
}: {
  rows: SupplierRow[];
  balances: Map<string, number>;
  balancesLoading: boolean;
  balancesFailed: boolean;
}) {
  return (
    <MobileCardList>
      {rows.map((row) => {
        const balance = supplierDirectoryBalanceMinor(balances, row.id, {
          loading: balancesLoading,
          failed: balancesFailed,
        });
        return (
          <MobileCardRow
            key={row.id}
            href={`/suppliers/${row.id}`}
            title={row.name}
            meta={
              <>
                <span>{row.vkn || "No VKN"}</span>
                <StatusBadge status={row.is_active ? "active" : "inactive"} />
              </>
            }
            amount={
              <DirectoryBalanceCell
                balanceMinor={balance}
                party="supplier"
                loading={balancesLoading && balance === undefined}
                formatAbs={(abs) => formatTry(abs)}
                className={cn(
                  balance != null && balance > 0 && "text-destructive",
                  balance != null && balance < 0 && "text-success",
                )}
              />
            }
          />
        );
      })}
    </MobileCardList>
  );
}

function SupplierTable({
  rows,
  balances,
  balancesLoading,
  balancesFailed,
}: {
  rows: SupplierRow[];
  balances: Map<string, number>;
  balancesLoading: boolean;
  balancesFailed: boolean;
}) {
  return (
    <DataTable>
      <DataTableHead>
        <tr>
          <DataTableHeaderCell>Name</DataTableHeaderCell>
          <DataTableHeaderCell>VKN</DataTableHeaderCell>
          <DataTableHeaderCell>Status</DataTableHeaderCell>
          <DataTableHeaderCell align="right">Balance</DataTableHeaderCell>
        </tr>
      </DataTableHead>
      <DataTableBody>
        {rows.map((row) => {
          const balance = supplierDirectoryBalanceMinor(balances, row.id, {
            loading: balancesLoading,
            failed: balancesFailed,
          });
          return (
            <DataTableRow key={row.id} href={`/suppliers/${row.id}`}>
              <DataTableCell>
                <Link
                  href={`/suppliers/${row.id}`}
                  className="font-medium text-foreground hover:underline"
                >
                  {row.name}
                </Link>
              </DataTableCell>
              <DataTableCell>{row.vkn}</DataTableCell>
              <DataTableCell>
                <StatusBadge status={row.is_active ? "active" : "inactive"} />
              </DataTableCell>
              <DataTableCell align="right">
                <DirectoryBalanceCell
                  balanceMinor={balance}
                  party="supplier"
                  loading={balancesLoading && balance === undefined}
                  formatAbs={(abs) => formatTry(abs)}
                  className={cn(
                    balance != null && balance > 0 && "text-destructive",
                    balance != null && balance < 0 && "text-success",
                  )}
                />
              </DataTableCell>
            </DataTableRow>
          );
        })}
      </DataTableBody>
    </DataTable>
  );
}

export default function SuppliersPage() {
  const { entityId } = useEntity();
  const { showWrite } = useWriteChrome();
  const [showInactive, setShowInactive] = useState(false);
  const [searchDraft, setSearchDraft] = useState("");
  const search = useDebouncedValue(searchDraft.trim(), 300);
  const listPath = useMemo(() => {
    const params = new URLSearchParams({
      include_inactive: showInactive ? "true" : "false",
    });
    if (search) params.set("q", search);
    return `/suppliers?${params.toString()}`;
  }, [showInactive, search]);
  const { items, total, loading, error, forbidden, reload, offset, setOffset, pageSize } =
    useEntityList<SupplierRow>(listPath, entityId);
  const balancesState = useSupplierBalances(entityId);
  const [formOpen, setFormOpen] = useState(false);

  const activeItems = useMemo(() => items.filter((row) => row.is_active), [items]);
  const inactiveItems = useMemo(() => items.filter((row) => !row.is_active), [items]);
  const activeCount = showInactive ? activeItems.length : total;

  const sections = (
    render: (props: { rows: SupplierRow[] }) => React.ReactNode,
  ) => {
    if (!showInactive) return render({ rows: items });
    return (
      <>
        {activeItems.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-2 text-sm font-semibold text-foreground">
              Active suppliers
            </h2>
            {render({ rows: activeItems })}
          </section>
        )}
        {inactiveItems.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-2 text-sm font-semibold text-muted-foreground">
              Inactive suppliers
            </h2>
            <p className="mb-3 text-xs text-muted-foreground">
              Deactivated suppliers stay in history but are hidden from invoice
              linking and new payments.
            </p>
            {render({ rows: inactiveItems })}
          </section>
        )}
      </>
    );
  };

  return (
    <ListPage
      title="Supplier directory"
      loading={loading}
      error={error}
      forbidden={
        entityId && forbidden ? (
          <ForbiddenMessage context="supplier list" />
        ) : undefined
      }
      primaryAction={
        showWrite ? (
          <Button
            type="button"
            disabled={!entityId}
            onClick={() => setFormOpen(true)}
          >
            New supplier
          </Button>
        ) : undefined
      }
      toolbar={
        <>
          <Input
            value={searchDraft}
            disabled={!entityId}
            placeholder="Search suppliers…"
            className="w-56"
            onChange={(event) => setSearchDraft(event.target.value)}
          />
          {entityId && (
            <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                checked={showInactive}
                onChange={(event) => setShowInactive(event.target.checked)}
                className="h-4 w-4 rounded border-border"
              />
              Show inactive suppliers
            </label>
          )}
        </>
      }
      countLabel={
        entityId
          ? showInactive
            ? `${activeCount} active · ${inactiveItems.length} inactive`
            : `${total} active supplier${total === 1 ? "" : "s"}`
          : "Select a restaurant in the sidebar"
      }
      summary={
        entityId && !balancesState.error ? (
          <EntityBalanceSticker
            label={supplierDirectoryBalanceLabel(balancesState.totalKurus)}
            caption="Across all suppliers — any month until paid."
            signedBalanceMinor={balancesState.totalKurus}
            format={balancesState.loading ? () => "…" : formatTry}
            className="sm:ml-0 sm:max-w-none"
          />
        ) : undefined
      }
      skeletonColumns={4}
      isEmpty={Boolean(entityId) && items.length === 0}
      empty={
        <EmptyState
          icon={Users}
          title={search ? "No suppliers match your search" : "No suppliers yet"}
          hint={
            search
              ? "Try a different name or clear the search."
              : "Create a supplier to track payables and e-Fatura invoices."
          }
        />
      }
      table={sections((props) => (
        <SupplierTable
          {...props}
          balances={balancesState.balances}
          balancesLoading={balancesState.loading}
          balancesFailed={Boolean(balancesState.error)}
        />
      ))}
      mobile={sections((props) => (
        <SupplierCardList
          {...props}
          balances={balancesState.balances}
          balancesLoading={balancesState.loading}
          balancesFailed={Boolean(balancesState.error)}
        />
      ))}
      pager={{ offset, pageSize, total, onOffsetChange: setOffset }}
    >
      <SupplierForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={() => void reload()}
      />
    </ListPage>
  );
}
