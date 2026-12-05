import { useTranslation } from "react-i18next";
import { ArrowDownLeft, ArrowUpRight, HandCoins, Scale, ShoppingCart } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { PartnerType } from "@/enums";
import { formatDate, formatMoneyParts, formatWeight } from "@/lib/utils";
import { usePartnerFinance } from "@/shared/hooks/use-debts";

/**
 * A partner's whole financial position at a glance: what they owe the
 * company, what the company owes them, the balance, the cocoa bought from
 * them and the loans they took. Every figure is the server's.
 */
export function PartnerFinanceSummary({
  partnerId,
  compact = false,
}: {
  partnerId: string;
  /** Two columns at most, for a dialog. */
  compact?: boolean;
}) {
  const { t } = useTranslation();
  const finance = usePartnerFinance(partnerId);

  if (finance.isPending) return <p className="text-sm text-muted-foreground">…</p>;
  if (finance.isError) {
    return (
      <p role="alert" className="text-sm text-destructive-text">
        {finance.error.message}
      </p>
    );
  }

  const data = finance.data;
  const isBuyer = data.partnerType === PartnerType.BUYER;
  const net = data.net;
  const netHelper =
    net > 0 ? t("debts.finance.netCompanyOwes") : net < 0 ? t("debts.finance.netPartnerOwes") : t("debts.finance.netEven");

  return (
    <div className={compact ? "grid gap-3 sm:grid-cols-2" : "grid gap-3 sm:grid-cols-2 xl:grid-cols-4"}>
      <StatCard
        label={t("debts.finance.owesCompany")}
        {...formatMoneyParts(data.owesCompany)}
        icon={ArrowDownLeft}
        tone={data.owesCompany > 0 ? "pending" : "positive"}
        helper={
          isBuyer
            ? t("debts.finance.owesCompanyBuyerHint", { count: data.prefinance.openAdvances })
            : t("debts.finance.owesCompanyHint", { count: data.debts.open })
        }
      />
      <StatCard
        label={t("debts.finance.companyOwes")}
        {...formatMoneyParts(data.companyOwes)}
        icon={ArrowUpRight}
        tone={data.companyOwes > 0 ? "negative" : "positive"}
        helper={t("debts.finance.companyOwesHint")}
      />
      <StatCard
        label={t("debts.finance.net")}
        {...formatMoneyParts(Math.abs(net))}
        icon={Scale}
        tone={net === 0 ? "positive" : net > 0 ? "negative" : "pending"}
        helper={netHelper}
      />
      <StatCard
        label={t("debts.finance.cocoaSold")}
        {...formatMoneyParts(data.purchases.amount)}
        icon={ShoppingCart}
        helper={t("debts.finance.cocoaSoldHint", {
          count: data.purchases.count,
          weight: formatWeight(data.purchases.netKg),
          date: data.purchases.lastPurchaseAt ? formatDate(data.purchases.lastPurchaseAt) : "—",
        })}
      />
      {!isBuyer && data.debts.lent > 0 && (
        <StatCard
          label={t("debts.finance.loans")}
          {...formatMoneyParts(data.debts.lent)}
          icon={HandCoins}
          helper={t("debts.finance.loansHint", {
            repaid: formatMoneyParts(data.debts.repaid).value,
            byCocoa: formatMoneyParts(data.purchases.repaidByDebtOffset).value,
          })}
        />
      )}
    </div>
  );
}
