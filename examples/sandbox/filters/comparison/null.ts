/**
 * `fl.null` filter (group: comparison).
 * Returns whether or not the value is null (is_null). Does not produce a null: use c.null() for that.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterNull = defineFunction({
  name: "ex_filter_null",
  stack: [s.set_var("out", withFilters(c.null(), fl["null"]()))],
  response: ref("out"),
});
