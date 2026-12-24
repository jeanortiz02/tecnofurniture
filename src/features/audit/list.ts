import "server-only";
import { requireUser } from "@/server/auth";
import { getPool } from "@/server/db";

export type AuditChange = { table: string; key: string; before?: Record<string, unknown>; after?: Record<string, unknown> };
export type AuditEntry = { id: string; at: Date; who: string; action: string; detail: AuditChange[] | null };

export const PAGE_SIZE = 30;

export async function listAudit(page: number): Promise<{ entries: AuditEntry[]; hasMore: boolean }> {
  await requireUser("audit.view");
  const { rows } = await getPool().query<AuditEntry>(
    `SELECT a.id, a.at, coalesce(a.user_name, u.name, a.user_id) AS who, a.action, a.detail
     FROM audit_log a LEFT JOIN "user" u ON u.id = a.user_id
     ORDER BY a.id DESC LIMIT $1 OFFSET $2`,
    [PAGE_SIZE + 1, (page - 1) * PAGE_SIZE],
  );
  return { entries: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE };
}
