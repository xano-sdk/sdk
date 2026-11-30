/**
 * `fl.array_push_conditional` filter (group: array).
 * Appends `value` only when `conditional` is truthy, and returns the array either way — so an optional item needs no surrounding branch.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterArrayPushConditional = defineFunction({
  name: "ex_filter_array_push_conditional",
  stack: [s.set_var("out", withFilters(c.array(["base"]), fl["array_push_conditional"](c.text("premium"), c.bool(true))))],
  response: ref("out"),
});
