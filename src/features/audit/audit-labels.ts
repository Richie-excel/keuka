import type { TFunction } from "i18next";
import { formatDate, formatMoney, formatWeight } from "@/lib/utils";

/** "PURCHASE_DELIVERY_ADDED" → "Purchase delivery added": a readable last resort for a code no translation knows yet. */
export function humanizeCode(code: string): string {
  const words = code
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase();
  return words ? words[0].toUpperCase() + words.slice(1) : code;
}

/** What happened, as people say it: "AUTH_LOGIN" → "Signed in". */
export function eventTypeLabel(code: string, t: TFunction): string {
  return t(`audit.eventTypes.${code}`, { defaultValue: humanizeCode(code) });
}

/** "UPDATE" → "Changed", "LOGIN" → "Signed in". */
export function actionLabel(code: string, t: TFunction): string {
  return t(`audit.actions.${code}`, { defaultValue: humanizeCode(code) });
}

/** "CocoaPurchase" → "Cocoa purchase". */
export function recordLabel(code: string, t: TFunction): string {
  return t(`audit.records.${code}`, { defaultValue: humanizeCode(code) });
}

const MONEY = new Set([
  "amount", "dayAmount", "price", "pricePerKg", "unitPrice", "historicalUnitPrice", "prefinanceSettled",
  "debtRepaid", "advanceBalance", "advanceRepaid", "outstanding", "remaining", "salaryDue", "carriedOver",
  "declared", "expected", "variance", "added", "provisions", "value",
]);
const WEIGHT = new Set(["netWeight", "declaredNet", "deltaKg", "onHand", "quantity"]);
const DATE = new Set(["effectiveFrom", "purgeAt", "throughDate"]);

export interface AuditDetailRow {
  label: string;
  value: string;
}

/**
 * The event's stored details as label/value rows. Internal ids are left out:
 * they mean nothing to a reader (the event's own reference is shown apart).
 */
export function auditDetailRows(details: string | undefined, t: TFunction): AuditDetailRow[] {
  if (!details) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(details);
  } catch {
    return [];
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];

  return Object.entries(parsed as Record<string, unknown>)
    .filter(([key, value]) => !/Id$/.test(key) && value !== null && value !== undefined && value !== "")
    .map(([key, value]) => ({
      label: t(`audit.fields.${key}`, { defaultValue: humanizeCode(key) }),
      value: formatValue(key, value, t),
    }));
}

function formatValue(key: string, value: unknown, t: TFunction): string {
  if (typeof value === "boolean") return t(value ? "audit.yes" : "audit.no");
  if (Array.isArray(value)) return value.map((item) => formatValue(key, item, t)).join(", ") || "—";
  if (typeof value === "object") return JSON.stringify(value);
  const number = typeof value === "number" ? value : Number(value);
  if (MONEY.has(key) && Number.isFinite(number)) return formatMoney(number);
  if (WEIGHT.has(key) && Number.isFinite(number)) return formatWeight(number);
  if (DATE.has(key)) return formatDate(String(value));
  const text = String(value);
  // Codes (FARMER, MOBILE_MONEY, YEARLY…) read as words.
  return /^[A-Z][A-Z0-9_]+$/.test(text) ? humanizeCode(text) : text;
}
