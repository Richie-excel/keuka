import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Banknote, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PartnerType, PermissionKey } from "@/enums";
import { PageHeader } from "@/shared/layout/page-header";
import { useAuth } from "@/shared/hooks/useAuth";
import { usePartner } from "@/shared/hooks/use-partners";
import {
  ALL_PARTNERS_SECTION,
  buyerDetailsPath,
  partnerSectionPath,
} from "@/features/partners/partner-types";
import { PartnerFinanceSummary } from "./partner-finance-summary";
import { DebtsTable } from "./debts-table";
import { LendDialog } from "./debt-dialogs";

/**
 * One partner's account: their whole financial position with the company at
 * a glance, then the money lent to them, with lending and repayments.
 */
export function PartnerAccountPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const { hasPermission } = useAuth();
  const partner = usePartner(id);
  const [lending, setLending] = useState(false);

  const data = partner.data;
  const isBuyer = data?.type === PartnerType.BUYER;
  const canReadDebts = hasPermission(PermissionKey.DEBT_READ);
  // Buyers are prefinanced, not lent to; an inactive partner gets nothing new.
  const canLend = hasPermission(PermissionKey.DEBT_CREATE) && Boolean(data?.active) && !isBuyer;

  return (
    <div>
      <Link
        to={partnerSectionPath(ALL_PARTNERS_SECTION)}
        className="mb-3 inline-flex items-center gap-1.5 text-sm underline-offset-4 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t("debts.account.back")}
      </Link>
      <PageHeader
        title={data?.name ?? t("debts.account.title")}
        description={data ? t(`partners.types.${data.type}`, data.type) : undefined}
        icon={Wallet}
        action={
          <div className="flex flex-wrap gap-2">
            {isBuyer && data && (
              <Button asChild variant="outline">
                <Link to={buyerDetailsPath(data.id)}>
                  {t("partners.openPrefinancing")}
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
            )}
            {canLend && (
              <Button type="button" onClick={() => setLending(true)}>
                <Banknote aria-hidden="true" />
                {t("debts.lend.action")}
              </Button>
            )}
          </div>
        }
      />

      {partner.isError ? (
        <p role="alert" className="text-sm text-destructive-text">
          {partner.error.message}
        </p>
      ) : (
        id && (
          <div className="grid gap-6">
            <PartnerFinanceSummary partnerId={id} />
            {canReadDebts && !isBuyer && (
              <Card>
                <CardHeader>
                  <CardTitle>{t("debts.account.loans")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-3 text-sm">{t("debts.account.loansHint")}</p>
                  <DebtsTable partnerId={id} />
                </CardContent>
              </Card>
            )}
          </div>
        )
      )}

      {data && <LendDialog partner={data} open={lending} onOpenChange={setLending} />}
    </div>
  );
}
