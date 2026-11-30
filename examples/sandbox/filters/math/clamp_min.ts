/**
 * `fl.clamp_min` filter (group: math).
 * Raises the piped number to `min` when it is below it; otherwise returns it unchanged.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterClampMin = defineFunction({
  name: "ex_filter_clamp_min",
  stack: [s.set_var("out", withFilters(c.decimal(-2), fl["clamp_min"](c.decimal(0))))],
  response: ref("out"),
});
