import { db } from "@/lib/db";

export interface AuditLogParams {
  actorId: string | null;
  orgId: string;
  entityType: string;
  entityId: string;
  action: string;
  metadata?: Record<string, unknown>;
}

export const AuditService = {
  /**
   * Log an audit event. Fire-and-forget — does not block the caller.
   * Falls back to stdout if the DB write fails.
   */
  log(params: AuditLogParams): void {
    db.auditLog
      .create({
        data: {
          actorId: params.actorId,
          orgId: params.orgId,
          entityType: params.entityType,
          entityId: params.entityId,
          action: params.action,
          metadata: params.metadata ?? undefined,
        },
      })
      .catch((err) => {
        console.error("Audit log write failed, falling back to stdout:", err);
        console.log("AUDIT_LOG:", JSON.stringify(params));
      });
  },
};
