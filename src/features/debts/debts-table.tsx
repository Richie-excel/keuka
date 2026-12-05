import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { HandCoins } from "lucide-react";
import { DataTable, type Column } from "@/components/data-table";
import { DataPagination } from "@/components/pagination";
import { StatusBadge } from "@/components/status-badge";
import { TableRowActions } from "@/components/table-row-actions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DebtStatus, PermissionKey } from "@/enums";
import type { DebtResponse } from "@/interfaces";
import { formatDate, formatDateTime, formatMoney } from "@/lib/utils";
import { PAGE_SIZE } from "@/constants";
import { useAuth } from "@/shared/hooks/useAuth";
import { useDebt, useDebts } from "@/shared/hooks/use-debts";
import { partnerAccountPath } from "@/features/partners/partner-types";
import { RepayDialog } from "./debt-dialogs";

const STATUS_TONE = {
  [DebtStatus.OPEN]: "pending",
  [DebtStatus.PARTIALLY_REPAID]: "pending",
  [DebtStatus.REPAID]: "positive",
} as const;

/**
 * Loans, newest first: one partner's (`partnerId`), or the whole company's
 * with a link to each partner. Open one to see how it was repaid; record a
 * repayment from the row.
 */
export function DebtsTable({ partnerId }: { partnerId?: string }) {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const [page, setPage] = useState(1);
  const debts = useDebts({ page, size: PAGE_SIZE }, partnerId);
  const [viewing, setViewing] = useState<string | null>(null);
  const [repaying, setRepaying] = useState<DebtResponse | null>(null);
  const canRepay = hasPermission(PermissionKey.DEBT_UPDATE);

  const columns: Column<DebtResponse>[] = [
    ...(partnerId
      ? []
      : [
          {
            header: t("debts.columns.partner"),
            cell: (debt: DebtResponse) => (
              <Link
                to={partnerAccountPath(debt.partnerId)}
                className="font-medium underline-offset-4 hover:underline"
                onClick={(event) => event.stopPropagation()}
              >
                {debt.partnerName ?? "—"}
              </Link>
            ),
          },
        ]),
    { header: t("debts.columns.lentAt"), cell: (debt) => formatDate(debt.lentAt) },
    { header: t("debts.columns.amount"), cell: (debt) => formatMoney(debt.amount) },
    {
      header: t("debts.columns.repaid"),
      cell: (debt) => formatMoney(debt.repaidAmount),
      hideOnMobile: true,
    },
    { header: t("debts.columns.outstanding"), cell: (debt) => <strong>{formatMoney(debt.outstanding)}</strong> },
    {
      header: t("debts.columns.dueDate"),
      cell: (debt) => (debt.dueDate ? formatDate(debt.dueDate) : "—"),
      hideOnMobile: true,
    },
    {
      header: t("debts.columns.status"),
      cell: (debt) => <StatusBadge label={t(`debts.status.${debt.status}`)} tone={STATUS_TONE[debt.status]} />,
    },
  ];

  if (debts.isError) {
    return (
      <p role="alert" className="text-sm text-destructive-text">
        {debts.error.message}
      </p>
    );
  }

  return (
    <>
      <DataTable
        columns={columns}
        rows={debts.data?.content ?? []}
        rowKey={(debt) => debt.id}
        emptyTitle={t("debts.emptyTitle")}
        emptyDescription={t("debts.emptyDescription")}
        actionsLabel={t("common.actions.row")}
        onRowClick={(debt) => setViewing(debt.id)}
        rowActions={(debt) => (
          <TableRowActions
            actionsLabel={t("common.actions.row")}
            labels={{
              view: t("common.actions.view"),
              edit: t("common.actions.edit"),
              delete: t("common.actions.delete"),
            }}
            canView
            onView={() => setViewing(debt.id)}
            extraActions={[
              {
                id: "repay",
                label: t("debts.repay.action"),
                icon: HandCoins,
                visible: canRepay && debt.status !== DebtStatus.REPAID,
                onClick: () => setRepaying(debt),
              },
            ]}
          />
        )}
      />
      {debts.data && debts.data.totalPages > 1 && (
        <DataPagination page={page} pageCount={debts.data.totalPages} onPageChange={setPage} />
      )}
      <DebtDetailsDialog id={viewing} onOpenChange={(open) => !open && setViewing(null)} />
      <RepayDialog debt={repaying} onOpenChange={(open) => !open && setRepaying(null)} />
    </>
  );
}

/** One loan and every repayment of it, oldest first. */
function DebtDetailsDialog({ id, onOpenChange }: { id: string | null; onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation();
  const debt = useDebt(id ?? undefined);
  const data = debt.data;

  return (
    <Dialog open={Boolean(id)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("debts.details.title", { name: data?.partnerName ?? "…" })}</DialogTitle>
          <DialogDescription>
            {data &&
              t("debts.details.description", {
                date: formatDateTime(data.lentAt),
                name: data.recordedByName ?? "—",
              })}
          </DialogDescription>
        </DialogHeader>
        {debt.isError && (
          <p role="alert" className="text-sm text-destructive-text">
            {debt.error.message}
          </p>
        )}
        {data && (
          <div className="grid gap-4 text-sm">
            <dl className="grid grid-cols-3 gap-3 rounded-lg bg-muted/60 p-3">
              <div>
                <dt className="text-xs">{t("debts.columns.amount")}</dt>
                <dd className="font-semibold">{formatMoney(data.amount)}</dd>
              </div>
              <div>
                <dt className="text-xs">{t("debts.columns.repaid")}</dt>
                <dd className="font-semibold">{formatMoney(data.repaidAmount)}</dd>
              </div>
              <div>
                <dt className="text-xs">{t("debts.columns.outstanding")}</dt>
                <dd className="font-semibold">{formatMoney(data.outstanding)}</dd>
              </div>
            </dl>
            {data.notes && <p className="whitespace-pre-line">{data.notes}</p>}
            <div>
              <h3 className="mb-2 font-semibold">{t("debts.details.repayments")}</h3>
              {data.repayments.length === 0 ? (
                <p>{t("debts.details.noRepayments")}</p>
              ) : (
                <ul className="grid gap-2">
                  {data.repayments.map((repayment) => (
                    <li
                      key={repayment.id}
                      className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2"
                    >
                      <span>
                        {formatDateTime(repayment.repaidAt)} ·{" "}
                        {t(`payments.methods.${repayment.method}`, repayment.method)}
                        {repayment.reference && ` · ${repayment.reference}`}
                        {repayment.purchaseId && (
                          <>
                            {" · "}
                            <Link
                              to={`/procurement/purchases/${repayment.purchaseId}`}
                              className="underline underline-offset-4"
                            >
                              {t("debts.details.openPurchase")}
                            </Link>
                          </>
                        )}
                      </span>
                      <span className="font-semibold">{formatMoney(repayment.amount)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
