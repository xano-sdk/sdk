/**
 * `fl.array_replace` filter (group: array).
 * Replaces an element and returns the array. `match` is either an integer INDEX or a match object compared loosely against each element. ⚠ An index that does not exist throws (`Unable to find element.`).
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterArrayReplace = defineFunction({
  name: "ex_filter_array_replace",
  stack: [s.set_var("out", withFilters(c.array([{ sku: "A-1", qty: 2 }, { sku: "B-2", qty: 5 }]), fl["array_replace"](c.obj({ sku: "A-1" }), c.obj({ sku: "A-1", qty: 9 }))))],
  response: ref("out"),
});
