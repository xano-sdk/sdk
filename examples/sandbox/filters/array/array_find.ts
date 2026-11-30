/**
 * `fl.array_find` filter (group: array).
 * The FIRST element matching every key of the match object, comparing loosely. ⚠ A miss THROWS (`Unable to find element.`) rather than yielding null, so guard the array before calling it or wrap the step in s.try_catch — unlike `array_has`, which answers false.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterArrayFind = defineFunction({
  name: "ex_filter_array_find",
  stack: [s.set_var("out", withFilters(c.array([{ sku: "A-1", qty: 2 }, { sku: "B-2", qty: 5 }]), fl["array_find"](c.obj({ sku: "B-2" }))))],
  response: ref("out"),
});
