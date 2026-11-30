/**
 * `fl.splice` filter (group: array).
 * ⚠ Returns the REMOVED slice, not the remainder: splicing [1,2,3,4] at offset 1 for length 2 yields [2,3]. `length` defaults to 1. With a `path` it instead removes in place inside that path and returns the whole piped value — the two forms return different things.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterSplice = defineFunction({
  name: "ex_filter_splice",
  stack: [s.set_var("out", withFilters(c.array([1, 2, 3, 4]), fl["splice"](c.int(1), c.int(2))))],
  response: ref("out"),
});
