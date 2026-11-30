/**
 * `fl.to_geo_multilinestring` filter (group: geo).
 * Coerces the piped value to a geo MULTILINESTRING, returned as WKT text.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterToGeoMultilinestring = defineFunction({
  name: "ex_filter_to_geo_multilinestring",
  stack: [s.set_var("out", withFilters(c.text("MULTILINESTRING((-122.42 37.77, -122.27 37.80), (-122.27 37.80, -122.08 37.39))"), fl["to_geo_multilinestring"]()))],
  response: ref("out"),
});
