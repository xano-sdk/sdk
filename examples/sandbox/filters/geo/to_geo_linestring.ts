/**
 * `fl.to_geo_linestring` filter (group: geo).
 * Coerces the piped value to a geo LINESTRING, returned as WKT text.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterToGeoLinestring = defineFunction({
  name: "ex_filter_to_geo_linestring",
  stack: [s.set_var("out", withFilters(c.text("LINESTRING(-122.42 37.77, -122.27 37.80)"), fl["to_geo_linestring"]()))],
  response: ref("out"),
});
