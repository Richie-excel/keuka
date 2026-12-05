import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Banknote, Info } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field } from "@/components/field";
import { DatePicker } from "@/components/date-picker";
import { SubmitButton } from "@/components/submit-button";
import { useDialogBusy } from "@/components/ui/dialog-busy";
import { MANUAL_PAYMENT_METHODS, PaymentMethod } from "@/enums";
import type { CashSessionResponse, DebtResponse, PartnerResponse } from "@/interfaces";
import { apiErrorMessage } from "@/lib/api-error-message";
import { parseAmount, sanitizeAmountInput } from "@/lib/amount";
import { formatMoney } from "@/lib/utils";
import { useOpenCashSession } from "@/shared/hooks/use-cash-sessions";
import { useLendToPartner, useRepayDebt } from "@/shared/hooks/use-debts";

/** Where the cash comes from or goes: the open till, or why there is none. */
function TillNotice({
  till,
  loading,
  exceeds,
}: {
  till: CashSessionResponse | undefined;
  loading: boolean;
  exceeds?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <p
      role="status"
      className={`mb-4 flex items-start gap-2 rounded-md px-3 py-2 text-xs ${
        till && !exceeds ? "bg-success-subtle text-success" : "bg-warning-subtle text-warning"
      }`}
    >
      <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      {loading ? (
        "…"
      ) : till ? (
        t(exceeds ? "purchases.paidNow.exceedsTill" : "purchases.paidNow.tillAvailable", {
          amount: formatMoney(till.availableBalance),
        })
      ) : (
        <span>
          {t("purchases.paidNow.noTill")}{" "}
          <Link to="/finance/till" className="font-medium underline">
            {t("purchases.paidNow.openTill")}
          </Link>
        </span>
      )}
    </p>
  );
}

/** Lends a partner cash from the open till. */
export function LendDialog({
  partner,
  open,
  onOpenChange,
}: {
  partner: PartnerResponse;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("debts.lend.title", { name: partner.name })}</DialogTitle>
          <DialogDescription>{t("debts.lend.description")}</DialogDescription>
        </DialogHeader>
        {open && <LendBody partner={partner} onClose={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function LendBody({ partner, onClose }: { partner: PartnerResponse; onClose: () => void }) {
  const { t } = useTranslation();
  const tillQuery = useOpenCashSession();
  const till = tillQuery.openSession;
  const lend = useLendToPartner();
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string>();
  useDialogBusy(lend.isPending);

  const value = parseAmount(amount);
  const exceedsTill = Boolean(till && value > till.availableBalance);
  const valid = value > 0 && Boolean(till) && !exceedsTill;

  async function submit() {
    setError(undefined);
    try {
      await lend.submitAsync({
        partnerId: partner.id,
        amount: value,
        ...(dueDate && { dueDate }),
        ...(notes.trim() && { notes: notes.trim() }),
        ...(till && { cashSessionId: till.id }),
      });
      onClose();
    } catch (cause) {
      setError(apiErrorMessage(cause));
    }
  }

  return (
    <div>
      <Field
        label={t("debts.lend.amount")}
        htmlFor="lend-amount"
        required
        error={exceedsTill ? t("purchases.paidNow.exceedsTill") : undefined}
      >
        <Input
          id="lend-amount"
          inputMode="decimal"
          autoComplete="off"
          value={amount}
          onChange={(event) => setAmount(sanitizeAmountInput(event.target.value))}
          placeholder={t("debts.lend.amountPlaceholder")}
        />
      </Field>
      <Field label={t("debts.lend.dueDate")} htmlFor="lend-due" hint={t("debts.lend.dueDateHint")}>
        <DatePicker id="lend-due" value={dueDate} onValueChange={setDueDate} clearable />
      </Field>
      <Field label={t("debts.lend.notes")} htmlFor="lend-notes">
        <Input
          id="lend-notes"
          maxLength={255}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder={t("debts.lend.notesPlaceholder")}
        />
      </Field>
      <TillNotice till={till} loading={tillQuery.isPending} exceeds={exceedsTill} />
      {error && (
        <p role="alert" className="mb-3 text-sm text-destructive-text">
          {error}
        </p>
      )}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={lend.isPending}>
          {t("common.cancel")}
        </Button>
        <SubmitButton pending={lend.isPending} disabled={!valid} onClick={submit}>
          <Banknote aria-hidden="true" />
          {t("debts.lend.submit")}
        </SubmitButton>
      </DialogFooter>
    </div>
  );
}

/** Records a repayment the partner brings: cash goes into the open till. */
export function RepayDialog({
  debt,
  onOpenChange,
}: {
  debt: DebtResponse | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <Dialog open={Boolean(debt)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("debts.repay.title")}</DialogTitle>
          <DialogDescription>
            {debt && t("debts.repay.description", { name: debt.partnerName ?? "—", amount: formatMoney(debt.outstanding) })}
          </DialogDescription>
        </DialogHeader>
        {debt && <RepayBody debt={debt} onClose={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function RepayBody({ debt, onClose }: { debt: DebtResponse; onClose: () => void }) {
  const { t } = useTranslation();
  const [method, setMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const isCash = method === PaymentMethod.CASH;
  const tillQuery = useOpenCashSession(isCash);
  const till = tillQuery.openSession;
  const repay = useRepayDebt();
  const [amount, setAmount] = useState(String(debt.outstanding));
  const [reference, setReference] = useState("");
  const [error, setError] = useState<string>();
  useDialogBusy(repay.isPending);

  const value = parseAmount(amount);
  const tooMuch = value > debt.outstanding + 0.005;
  const valid = value > 0 && !tooMuch && (!isCash || Boolean(till));

  async function submit() {
    setError(undefined);
    try {
      await repay.submitAsync({
        id: debt.id,
        input: {
          amount: value,
          method,
          ...(isCash && till && { cashSessionId: till.id }),
          ...(!isCash && reference.trim() && { reference: reference.trim() }),
        },
      });
      onClose();
    } catch (cause) {
      setError(apiErrorMessage(cause));
    }
  }

  return (
    <div>
      <Field
        label={t("debts.repay.amount")}
        htmlFor="repay-amount"
        required
        hint={t("debts.repay.amountHint", { amount: formatMoney(debt.outstanding) })}
        error={tooMuch ? t("debts.repay.tooMuch") : undefined}
      >
        <Input
          id="repay-amount"
          inputMode="decimal"
          autoComplete="off"
          value={amount}
          onChange={(event) => setAmount(sanitizeAmountInput(event.target.value))}
        />
      </Field>
      <Field label={t("payments.method")} htmlFor="repay-method">
        <Select value={method} onValueChange={(next) => setMethod(next as PaymentMethod)}>
          <SelectTrigger id="repay-method" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MANUAL_PAYMENT_METHODS.map((option) => (
              <SelectItem key={option} value={option}>
                {t(`payments.methods.${option}`, option)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      {isCash ? (
        <TillNotice till={till} loading={tillQuery.isPending} />
      ) : (
        <Field label={t("payments.reference")} htmlFor="repay-reference">
          <Input
            id="repay-reference"
            maxLength={80}
            value={reference}
            onChange={(event) => setReference(event.target.value)}
          />
        </Field>
      )}
      {error && (
        <p role="alert" className="mb-3 text-sm text-destructive-text">
          {error}
        </p>
      )}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={repay.isPending}>
          {t("common.cancel")}
        </Button>
        <SubmitButton pending={repay.isPending} disabled={!valid} onClick={submit}>
          {t("debts.repay.submit")}
        </SubmitButton>
      </DialogFooter>
    </div>
  );
}
