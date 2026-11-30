/**
 * `fl.array_upmerge` filter (group: array).
 * Merges `node` into the FIRST element matching `match` (loose comparison) and returns the array; on a MISS it APPENDS `node` as a new element — an UPSERT, not an update-all. To update every match use `fl.map`/`s.array.map`. `array_replace` is also first-match-only but swaps the whole element and THROWS on a miss.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterArrayUpmerge = defineFunction({
  name: "ex_filter_array_upmerge",
  stack: [s.set_var("out", withFilters(c.array([{ sku: "A-1", qty: 2 }]), fl["array_upmerge"](c.obj({ sku: "B-2" }), c.obj({ sku: "B-2", qty: 1 }))))],
  response: ref("out"),
});
