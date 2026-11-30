/**
 * `fl.to_geo_polygon` filter (group: geo).
 * Coerces the piped value to a geo POLYGON, returned as WKT text.
 *
 * Filters attach to a value with `withFilters(value, fl.<name>(...))`.
 */
import { defineFunction, s, c, ref, withFilters, fl } from "@xano/sdk";

export const filterToGeoPolygon = defineFunction({
  name: "ex_filter_to_geo_polygon",
  stack: [s.set_var("out", withFilters(c.text("POLYGON((0 0, 4 0, 4 4, 0 4, 0 0))"), fl["to_geo_polygon"]()))],
  response: ref("out"),
});
