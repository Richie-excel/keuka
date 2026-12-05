import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Detail } from "@/features/enterprises/detail-list";
import type { AuditEvent } from "@/interfaces";
import { formatDateTime } from "@/lib/utils";
import { actionLabel, auditDetailRows, eventTypeLabel, recordLabel } from "./audit-labels";

/** A short, readable summary of one audit event. */
export function AuditEventDialog({
  event,
  onOpenChange,
}: {
  event: AuditEvent | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const rows = event ? auditDetailRows(event.details, t) : [];
  const who = event?.actorUsername ?? t("audit.system");

  return (
    <Dialog open={event !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
        {event && (
          <>
            <DialogHeader>
              <DialogTitle>{eventTypeLabel(event.eventType, t)}</DialogTitle>
              <DialogDescription>
                {t("audit.detailsDescription", { who, when: formatDateTime(event.createdAt) })}
              </DialogDescription>
            </DialogHeader>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <Detail label={t("audit.fieldAction")} value={actionLabel(event.action, t)} />
              <Detail label={t("audit.fieldRecord")} value={recordLabel(event.aggregateType, t)} />
              <Detail label={t("audit.fieldWho")} value={who} />
              <Detail label={t("audit.fieldWhen")} value={formatDateTime(event.createdAt)} />
              {event.reason && (
                <div className="col-span-2">
                  <Detail label={t("audit.fieldReason")} value={event.reason} />
                </div>
              )}
              {event.aggregateId && (
                <div className="col-span-2">
                  <Detail
                    label={t("audit.fieldReference")}
                    value={<span className="font-mono text-xs break-all">{event.aggregateId}</span>}
                  />
                </div>
              )}
            </dl>

            <section className="border-t pt-3">
              <h3 className="mb-2 text-sm font-semibold">{t("audit.detailsHeading")}</h3>
              {rows.length > 0 ? (
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  {rows.map((row) => (
                    <Detail key={row.label} label={row.label} value={row.value} />
                  ))}
                </dl>
              ) : (
                <p className="text-sm text-muted-foreground">{t("audit.noDetails")}</p>
              )}
            </section>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
