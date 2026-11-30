/**
 * `fl.clamp_max` filter (group: math).
 * Lowers the piped number to `max` when it is above it; otherwise returns it unchanged.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterClampMax = defineFunction({
  name: "ex_filter_clamp_max",
  stack: [s.set_var("out", withFilters(c.decimal(6.5), fl["clamp_max"](c.decimal(5))))],
  response: ref("out"),
});
