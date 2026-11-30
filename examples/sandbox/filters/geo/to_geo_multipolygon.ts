/**
 * `fl.to_geo_multipolygon` filter (group: geo).
 * Coerces the piped value to a geo MULTIPOLYGON, returned as WKT text.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterToGeoMultipolygon = defineFunction({
  name: "ex_filter_to_geo_multipolygon",
  stack: [s.set_var("out", withFilters(c.text("MULTIPOLYGON(((0 0, 4 0, 4 4, 0 4, 0 0)), ((5 5, 6 5, 6 6, 5 6, 5 5)))"), fl["to_geo_multipolygon"]()))],
  response: ref("out"),
});
