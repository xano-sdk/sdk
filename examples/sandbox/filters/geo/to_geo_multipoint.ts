/**
 * `fl.to_geo_multipoint` filter (group: geo).
 * Coerces the piped value to a geo MULTIPOINT, returned as WKT text.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterToGeoMultipoint = defineFunction({
  name: "ex_filter_to_geo_multipoint",
  stack: [s.set_var("out", withFilters(c.text("MULTIPOINT((-122.42 37.77), (-122.27 37.80))"), fl["to_geo_multipoint"]()))],
  response: ref("out"),
});
