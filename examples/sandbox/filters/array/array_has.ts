/**
 * `fl.array_has` filter (group: array).
 * Whether any element matches every key of the match object, comparing loosely. The safe counterpart to `array_find`: a miss returns false instead of throwing.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterArrayHas = defineFunction({
  name: "ex_filter_array_has",
  stack: [s.set_var("out", withFilters(c.array([{ sku: "A-1", qty: 2 }, { sku: "B-2", qty: 5 }]), fl["array_has"](c.obj({ sku: "C-3" }))))],
  response: ref("out"),
});
