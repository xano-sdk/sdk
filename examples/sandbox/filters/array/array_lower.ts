/**
 * `fl.array_lower` filter (group: array).
 * Lowercases every STRING element of the piped array, leaving other elements alone. Element-wise, unlike `lower`, which expects one string.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterArrayLower = defineFunction({
  name: "ex_filter_array_lower",
  stack: [s.set_var("out", withFilters(c.array(["Red", "GREEN", 3]), fl["array_lower"]()))],
  response: ref("out"),
});
