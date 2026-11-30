/**
 * `fl.rsort` filter (group: array).
 * Sorts the piped array in DESCENDING order. A non-array is returned unchanged.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterRsort = defineFunction({
  name: "ex_filter_rsort",
  stack: [s.set_var("out", withFilters(c.array([3, 1, 2]), fl["rsort"]()))],
  response: ref("out"),
});
