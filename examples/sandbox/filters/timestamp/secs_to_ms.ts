/**
 * `fl.secs_to_ms` filter (group: timestamp).
 * Seconds to milliseconds. The inverse of `ms_to_secs`.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterSecsToMs = defineFunction({
  name: "ex_filter_secs_to_ms",
  stack: [s.set_var("out", withFilters(c.int(1700000000), fl["secs_to_ms"]()))],
  response: ref("out"),
});
