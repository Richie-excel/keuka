import { useQuery, useQueryClient } from "@tanstack/react-query";
import { debtsApi } from "@/api/debts";
import { qk } from "@/shared/hooks/query-keys";
import { useIdempotentMutation } from "@/shared/hooks/use-idempotent-mutation";
import type {
  CreateDebtRequest,
  DebtResponse,
  PageParams,
  RepayDebtRequest,
} from "@/interfaces";

export function useDebts(page?: PageParams, partnerId?: string, enabled = true) {
  return useQuery({
    queryKey: qk.debts.list({ ...page, partnerId }),
    queryFn: () => debtsApi.list(page, partnerId),
    enabled,
  });
}

export function useDebt(id: string | undefined) {
  return useQuery({
    queryKey: qk.debts.detail(id ?? ""),
    queryFn: () => debtsApi.byId(id as string),
    enabled: Boolean(id),
  });
}

export function useDebtSummary(enabled = true) {
  return useQuery({
    queryKey: qk.debts.summary(),
    queryFn: debtsApi.summary,
    enabled,
  });
}

/** One partner's whole financial position: loans, purchases, prefinance. */
export function usePartnerFinance(partnerId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: qk.debts.partnerFinance(partnerId ?? ""),
    queryFn: () => debtsApi.partnerFinance(partnerId as string),
    enabled: Boolean(partnerId) && enabled,
  });
}

/** Lending and repaying move cash: the till and the partner's figures change too. */
function useInvalidateDebtWorld() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: qk.debts.all });
    queryClient.invalidateQueries({ queryKey: qk.cashSessions.all });
  };
}

export function useLendToPartner() {
  const invalidate = useInvalidateDebtWorld();
  return useIdempotentMutation<CreateDebtRequest, DebtResponse>({
    mutationFn: (input, idempotencyKey) => debtsApi.lend(input, idempotencyKey),
    onSuccess: invalidate,
    meta: { success: "toast.debts.lent" },
  });
}

export function useRepayDebt() {
  const invalidate = useInvalidateDebtWorld();
  return useIdempotentMutation<{ id: string; input: RepayDebtRequest }, DebtResponse>({
    mutationFn: ({ id, input }, idempotencyKey) => debtsApi.repay(id, input, idempotencyKey),
    onSuccess: invalidate,
    meta: { success: "toast.debts.repaid" },
  });
}
