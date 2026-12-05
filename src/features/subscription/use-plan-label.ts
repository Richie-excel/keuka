import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import type { PlanResponse } from "@/api/plans";
import { usePlans } from "@/shared/hooks/use-plans";
import { localizePlan } from "./localize-plan";

/**
 * A plan as people read it, never its code: "Essentiel · Yearly" ("Essentiel
 * · Annuelle"), or just "Free trial". The name is the plan's own, in the
 * reader's language; the period tells two prices of one plan apart.
 */
export function planLabel(plan: PlanResponse, t: TFunction): string {
  if (plan.trialDays != null) return plan.name;
  return t("plans.planLabel", {
    name: plan.name,
    period: t(`plans.billingPeriod.${plan.billingPeriod}`, plan.billingPeriod),
  });
}

/**
 * `planCode → label`, from the plan catalogue. A code the catalogue does not
 * know (a retired plan) is still shown readably: "ESSENTIEL_YEAR" →
 * "Essentiel Year".
 */
export function usePlanLabel(): (code: string | null | undefined) => string {
  const { t, i18n } = useTranslation();
  const plans = usePlans({ page: 1, size: 100 });
  const byCode = new Map(
    (plans.data?.content ?? []).map((plan) => [plan.code.toUpperCase(), localizePlan(plan, i18n.language)]),
  );

  return (code) => {
    if (!code) return "—";
    const plan = byCode.get(code.toUpperCase());
    if (plan) return planLabel(plan, t);
    return code
      .toLowerCase()
      .split("_")
      .filter(Boolean)
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(" ");
  };
}
