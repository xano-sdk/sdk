/**
 * An audited table's log: the read-only `<table>_audit` table Xano keeps the
 * table's recorded changes in.
 *
 * Nobody authors it. An audited table ({@link TableDef.audit}) brings its log
 * into the deploy, built here in exactly the shape Xano gives it, so its guid
 * is one this project computes and every reference to it resolves. Its fields
 * are fixed: they are the columns of the audit trail the log reads.
 */
import { encodeColumn, table, type ColumnDef, type TableDef } from "./table.js";
import { f } from "../fields/catalog.js";
import type { FieldXdo } from "../types/xdo.js";
import { auditLogName } from "./audit-log-name.js";


/** What an event's `op` can be. `system` is a change to the table's audit setting. */
export const AUDIT_LOG_OPS = ["insert", "update", "delete", "truncate", "system"] as const;

/** The log's fields, in Xano's order. Every one reads null when the event has no value for it. */
const AUDIT_LOG_FIELDS: readonly ColumnDef[] = [
  { name: "id", type: "int", description: "The event id. Events of one table are numbered in the order they happened.", nullable: false, required: true },
  { name: "created_at", type: "epochms", description: "When the change was committed to the database.", nullable: false },
  {
    name: "op",
    type: "enum",
    description: "insert, update, delete, truncate, or system for a change to the table's audit settings.",
    nullable: false,
    values: [...AUDIT_LOG_OPS],
  },
  { name: "record_id", type: "text", description: "The id of the record that changed. Empty for truncate and system events." },
  { name: "changed", type: "text", description: "The fields an update changed.", array: true },
  { name: "old", type: "json", description: "The record before the change (update, delete)." },
  { name: "new", type: "json", description: "The record after the change (insert, update), or the settings of a system event." },
  { name: "source", type: "text", description: "Where the change came from: editor, meta_api, api or background. Empty for a write from outside Xano." },
  { name: "user", type: "json", description: "Who made the change: a builder (id, name, email) or an end user (id, table)." },
  { name: "endpoint", type: "text", description: "The API endpoint that made the change, for source api." },
  { name: "tx_id", type: "int", description: "The database transaction. Events with the same tx_id were committed together." },
  { name: "db_user", type: "text", description: "The database role that made the change.", nullable: false },
  { name: "app_name", type: "text", description: "The database client's application name." },
  { name: "client_addr", type: "text", description: "The database client's address." },
];

function encodeLogField(col: ColumnDef): FieldXdo {
  return { ...encodeColumn({ nullable: true, ...col }), default: null } as unknown as FieldXdo;
}

/**
 * The log row an audited table brings into the bundle.
 *
 * `audit_log.table_id` is a placeholder: Xano reads a positive id as "this is a
 * log" and replaces it on import with the id of the table `table_guid` names.
 * With `0` the row would import as an ordinary table.
 */
export function encodeAuditLog(source: { name: string; guid: string }): Record<string, unknown> {
  return {
    name: auditLogName(source.name),
    description: `Every change to ${source.name}, recorded by the database. Read-only.`,
    docs: "",
    auth: false,
    install: false,
    schema: AUDIT_LOG_FIELDS.map(encodeLogField),
    index: [],
    autocomplete: [],
    external: { source: "", id: "" },
    views: [],
    tag: [],
    sql_name: "",
    use_xdo: false,
    market_item: { id: 0, version: 0, guid: "" },
    audit_log: { table_id: 1, table_guid: source.guid },
  };
}

/** Whether `def` brings an audit log: `audit` is set, on or off. */
export function hasAuditLog(def: Pick<TableDef, "audit">): boolean {
  return def.audit !== undefined;
}

/** The log's fields as an authored schema, so a read of the log types its rows. */
const LOG_SCHEMA = {
  op: f.enum(AUDIT_LOG_OPS),
  record_id: f.text(),
  changed: f.text({ array: true }),
  old: f.json(),
  new: f.json(),
  source: f.text(),
  user: f.json(),
  endpoint: f.text(),
  tx_id: f.int(),
  db_user: f.text(),
  app_name: f.text(),
  client_addr: f.text(),
};

function logTable(name: string) {
  return table({ name, schema: LOG_SCHEMA });
}

/**
 * The read-only audit log of an audited table, as a table to read in a stack.
 * `__auditLogOf` exists only in the type: it names the audited table, and the db
 * write statements refuse a table that carries it.
 */
export type AuditLogTable<Source extends string = string> = ReturnType<typeof logTable> & {
  readonly __auditLogOf: Source;
};

/**
 * The audit log of an audited table, to read in a stack. Rows carry `op`
 * (`insert`, `update`, `delete`, `truncate`, or `system` for a change to the
 * audit setting), `record_id`, `changed` (the fields an update changed), `old`
 * and `new` (the record before and after), and who and where the change came
 * from (`source`, `user`, `endpoint`).
 *
 * The log is read-only: every db write to it fails the export. Xano adds it to
 * the deploy for you; never register it.
 *
 * @example
 * const book = table({ name: "book", schema: { title: f.text() }, audit: {} });
 * s.db.query({ table: auditLog(book), where: [...], as: "changes" })
 */
export function auditLog<const Name extends string>(source: TableDef & { name: Name }): AuditLogTable<Name> {
  if (source === null || typeof source !== "object" || typeof source.name !== "string") {
    throw new Error("auditLog: pass the audited table's def, e.g. `auditLog(book)`.");
  }
  if (!hasAuditLog(source)) {
    throw new Error(
      `auditLog: table "${source.name}" is not audited, so it has no audit log. ` +
        `Add \`audit: {}\` to its \`table()\` to record its changes.`,
    );
  }
  return logTable(auditLogName(source.name)) as AuditLogTable<Name>;
}
