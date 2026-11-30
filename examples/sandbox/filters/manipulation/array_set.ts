/**
 * `fl.array_set` filter (group: manipulation).
 * Sets a dotted path on the piped value and returns it, creating intermediate levels. A piped value that is not an array/object is replaced by an empty one rather than erroring.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterArraySet = defineFunction({
  name: "ex_filter_array_set",
  stack: [s.set_var("out", withFilters(c.obj({ profile: { name: "Ada" } }), fl["array_set"](c.text("profile.address.city"), c.text("London"))))],
  response: ref("out"),
});
