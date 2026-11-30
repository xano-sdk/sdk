/**
 * `fl.ms_to_secs` filter (group: timestamp).
 * Milliseconds to whole seconds, truncated toward zero. The inverse of `secs_to_ms`, and the conversion between an epochms value and the SECOND counts every ttl/expiry knob takes.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterMsToSecs = defineFunction({
  name: "ex_filter_ms_to_secs",
  stack: [s.set_var("out", withFilters(c.int(1700000000000), fl["ms_to_secs"]()))],
  response: ref("out"),
});
