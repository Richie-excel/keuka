import { ApiRoutes } from "@/api/routes";
import { apiClient } from "@/lib/api-client";
import { withPageQuery, withQueryParam } from "@/api/paging";
import type {
  CreateDebtRequest,
  DebtResponse,
  DebtSummaryResponse,
  PageParams,
  PageResponse,
  PartnerFinanceResponse,
  RepayDebtRequest,
} from "@/interfaces";

/**
 * Money the company lends its partners (`/api/v1/partners/debts`).
 *
 * Lending takes the cash out of a till; a cash repayment puts it back in. A
 * farmer's purchase repays their debts by itself (DEBT_OFFSET), so there is no
 * "repay from cocoa" call here: the server does it when the purchase is saved.
 */
export const debtsApi = {
  list(page?: PageParams, partnerId?: string): Promise<PageResponse<DebtResponse>> {
    return apiClient.get<PageResponse<DebtResponse>>(
      withPageQuery(withQueryParam(ApiRoutes.debts.all, "partnerId", partnerId), page),
    );
  },

  summary(): Promise<DebtSummaryResponse> {
    return apiClient.get<DebtSummaryResponse>(ApiRoutes.debts.summary);
  },

  byId(id: string): Promise<DebtResponse> {
    return apiClient.get<DebtResponse>(ApiRoutes.debts.byId(id));
  },

  lend(input: CreateDebtRequest, idempotencyKey?: string): Promise<DebtResponse> {
    return apiClient.post<DebtResponse>(ApiRoutes.debts.all, input, idempotencyKey);
  },

  repay(id: string, input: RepayDebtRequest, idempotencyKey?: string): Promise<DebtResponse> {
    return apiClient.post<DebtResponse>(ApiRoutes.debts.repayments(id), input, idempotencyKey);
  },

  partnerFinance(partnerId: string): Promise<PartnerFinanceResponse> {
    return apiClient.get<PartnerFinanceResponse>(ApiRoutes.debts.partnerFinance(partnerId));
  },
};
