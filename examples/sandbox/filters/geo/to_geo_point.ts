/**
 * `fl.to_geo_point` filter (group: geo).
 * Coerces the piped value to a geo POINT, returned as WKT text. Accepts the {type, data} shape or a WKT string.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterToGeoPoint = defineFunction({
  name: "ex_filter_to_geo_point",
  stack: [s.set_var("out", withFilters(c.text("POINT(-122.42 37.77)"), fl["to_geo_point"]()))],
  response: ref("out"),
});
