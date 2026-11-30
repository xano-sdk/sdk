/**
 * `fl.array_filter` filter (group: array).
 * Keeps the elements matching EVERY key of the match object. Comparison is LOOSE, so a match of {k:"1"} keeps an element whose k is the number 1. `path` drills into the piped value first; a non-array piped value throws. Not the lambda `filter` — this matches by example, with no code.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterArrayFilter = defineFunction({
  name: "ex_filter_array_filter",
  stack: [s.set_var("out", withFilters(c.array([{ status: "open", id: 1 }, { status: "done", id: 2 }, { status: "open", id: 3 }]), fl["array_filter"](c.obj({ status: "open" }))))],
  response: ref("out"),
});
