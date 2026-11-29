"use client";

/** Delivery hub — platforms, sales, settlements — Phase 9 Slice 5. */

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { DeliveryCommissionInvoices } from "@/components/delivery/delivery-commission-invoices";
import { DeliveryReportForm } from "@/components/forms/delivery-report-form";
import { DeliverySettlementForm } from "@/components/forms/delivery-settlement-form";
import { PageHeader } from "@/components/page/page-header";
import { Button } from "@/components/ui/button";
import { PageSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { useWriteChrome } from "@/lib/use-write-chrome";
import { useEntity } from "@/lib/entity-context";
import { formatTry } from "@/lib/money";
import type { DeliveryClearingReconciliation } from "@/lib/pos-delivery-types";

export default function DeliveryPage() {
  const { entityId } = useEntity();
  const { showWrite } = useWriteChrome();
  const [recon, setRecon] = useState<DeliveryClearingReconciliation | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportFormOpen, setReportFormOpen] = useState(false);
  const [settleFormOpen, setSettleFormOpen] = useState(false);

  const reload = useCallback(async () => {
    if (!entityId) {
      setRecon(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<DeliveryClearingReconciliation>(
        `/entities/${entityId}/delivery/clearing-reconciliation`,
      );
      setRecon(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Load failed");
      setRecon(null);
    } finally {
      setLoading(false);
    }
  }, [entityId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return (
    <>
      <PageHeader
        title="Delivery overview"
      hideTitleOnDesktop
        meta="Platform sales, commission, and settlement reconciliation."
        primaryAction={
          showWrite ? (
            <Button
              type="button"
              disabled={!entityId}
              onClick={() => setReportFormOpen(true)}
            >
              Record sales
            </Button>
          ) : undefined
        }
        actions={
          showWrite ? (
            <Button
              type="button"
              variant="secondary"
              disabled={!entityId}
              onClick={() => setSettleFormOpen(true)}
            >
              Record settlement
            </Button>
          ) : undefined
        }
      />

      {!entityId && (
        <p className="text-sm text-muted-foreground">
          Select a restaurant in the sidebar.
        </p>
      )}
      {error && <p className="mb-4 text-sm text-destructive">{error}</p>}
      <PageSkeleton when={loading} />

      {recon && recon.platforms.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No delivery platforms yet.{" "}
          <Link href="/delivery/platforms" className="text-primary underline">
            Add a platform
          </Link>{" "}
          to track platform sales and settlements.
        </p>
      )}

      {recon && recon.platforms.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {recon.platforms.map((p) => (
            <section
              key={p.delivery_platform_id}
              className="rounded-lg border border-border bg-card p-4"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold">{p.platform_name}</h2>
                  <p className="text-xs text-muted-foreground">
                    GL clearing {p.clearing_account_code}
                    {!p.is_active && " · inactive"}
                  </p>
                </div>
                <span className="tabular-nums text-sm font-medium">
                  {formatTry(p.clearing_balance_kurus)}
                </span>
              </div>
              <dl className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-muted-foreground">Gross sales</dt>
                  <dd className="tabular-nums">
                    {formatTry(p.total_reported_gross_kurus)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Commission posted</dt>
                  <dd className="tabular-nums">
                    {formatTry(p.total_commission_posted_kurus)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Bank received</dt>
                  <dd className="tabular-nums">
                    {formatTry(p.total_settled_net_kurus)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">
                    Platform remainder
                  </dt>
                  <dd className="tabular-nums">
                    {formatTry(p.balance_left_kurus)}
                  </dd>
                </div>
              </dl>
              {p.clearing_balance_kurus !== p.balance_left_kurus && (
                <p className="mt-2 text-xs text-muted-foreground">
                  GL clearing and platform remainder can differ — clearing is
                  the books balance on {p.clearing_account_code}; remainder is
                  gross sales minus bank received minus commission posted.
                </p>
              )}
              <div className="mt-4 border-t border-border pt-4">
                <DeliveryCommissionInvoices
                  entityId={entityId}
                  platformId={p.delivery_platform_id}
                  platformName={p.platform_name}
                />
              </div>
            </section>
          ))}
        </div>
      )}

      <p className="mt-4 text-xs text-muted-foreground">
        Commission e-Faturas: upload via{" "}
        <strong>New → Supplier invoice (e-Fatura)</strong>. Komisyon invoices
        are auto-detected and linked to the platform; post to clearing (not
        payables). Record bank payouts as they arrive — balances can carry
        across months.
      </p>

      <DeliveryReportForm
        open={reportFormOpen}
        onClose={() => setReportFormOpen(false)}
        onSaved={() => void reload()}
      />
      <DeliverySettlementForm
        open={settleFormOpen}
        onClose={() => setSettleFormOpen(false)}
        onSaved={() => void reload()}
      />
    </>
  );
}
