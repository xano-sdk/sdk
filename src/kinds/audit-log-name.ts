/** What an audited table's log adds to the table's name. */
const AUDIT_LOG_SUFFIX = "_audit";

/** The name of the audit log Xano keeps for the table named `tableName`. */
export function auditLogName(tableName: string): string {
  return tableName + AUDIT_LOG_SUFFIX;
}

/**
 * The guid of the table a stored `dbo` row is the audit log of, or `undefined`
 * when the row is an ordinary table. Xano marks a log with a positive
 * `audit_log.table_id`, and links it to its table by `table_guid`.
 */
export function auditLogSourceGuid(row: unknown): string | undefined {
  const link = (row as { audit_log?: { table_id?: unknown; table_guid?: unknown } } | null)?.audit_log;
  if (link === null || typeof link !== "object") return undefined;
  const id = Number(link.table_id);
  if (!(id > 0)) return undefined;
  return typeof link.table_guid === "string" ? link.table_guid : "";
}
