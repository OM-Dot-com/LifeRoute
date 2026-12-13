export type Point = [number, number];
export const origin: Point = [19.018, 72.843];
export function schematic([a, b]: Point, from: Point = origin): Point[] {
  return [
    from,
    [from[0], (from[1] + b) / 2],
    [(from[0] + a) / 2, (from[1] + b) / 2],
    [a, b],
  ];
}
export async function route(
  end: Point,
  signal: AbortSignal,
  from: Point = origin,
): Promise<Point[]> {
  const base = import.meta.env.VITE_OSRM;
  if (!base) return schematic(end, from);
  const r = await fetch(
    base +
      "/route/v1/driving/" +
      from[1] +
      "," +
      from[0] +
      ";" +
      end[1] +
      "," +
      end[0] +
      "?geometries=geojson",
    { signal },
  );
  return (await r.json()).routes[0].geometry.coordinates.map(
    ([x, y]: Point) => [y, x],
  );
}
