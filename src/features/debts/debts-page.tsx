import { useTranslation } from "react-i18next";
import { HandCoins, Users } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { formatMoneyParts } from "@/lib/utils";
import { PageHeader } from "@/shared/layout/page-header";
import { useDebtSummary } from "@/shared/hooks/use-debts";
import { DebtsTable } from "./debts-table";

/**
 * Every loan the company has made, newest first, with what partners still
 * owe in total. Lending happens from a partner's account page.
 */
export function DebtsPage() {
  const { t } = useTranslation();
  const summary = useDebtSummary();

  return (
    <div>
      <PageHeader title={t("debts.title")} description={t("debts.description")} icon={HandCoins} />
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <StatCard
          label={t("debts.summary.outstanding")}
          {...formatMoneyParts(summary.data?.outstanding ?? 0)}
          icon={HandCoins}
          tone={summary.data?.outstanding ? "pending" : "positive"}
        />
        <StatCard
          label={t("debts.summary.partnersInDebt")}
          value={String(summary.data?.partnersInDebt ?? 0)}
          icon={Users}
        />
      </div>
      <DebtsTable />
    </div>
  );
}
