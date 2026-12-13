import { origin, schematic, type Point } from "../services/routes";
import type { State, Hospital } from "../types/model";
export function point(h: Hospital): Point {
  return [h.lat, h.lng];
}
export function distance(a: Point, b: Point) {
  return 111 * Math.hypot(a[0] - b[0], (a[1] - b[1]) * 0.946);
}
export function position(s: State): Point {
  const from = s.from ?? origin;
  if (s.target === null) return from;
  const line = schematic(point(s.sites[s.target]), from);
  const t = (s.progress * (line.length - 1)) / 100,
    i = Math.floor(t),
    a = line[i],
    b = line[i + 1] ?? a;
  return [a[0] + (b[0] - a[0]) * (t - i), a[1] + (b[1] - a[1]) * (t - i)];
}
export function minutes(from: Point, h: Hospital) {
  const base = distance(origin, point(h));
  return Math.max(
    1,
    Math.round(h.time + (distance(from, point(h)) - base) * 2.5),
  );
}
export function travel(s: State, h: Hospital) {
  const extra = s.affected === h.id && s.scenario === 4 ? 22 : 0;
  return s.target === h.id
    ? Math.ceil(
        ((minutes(s.from ?? origin, h) + extra) * (100 - s.progress)) / 100,
      )
    : minutes(position(s), h) + extra;
}
export function redirect(s: State, id: number): Partial<State> {
  return { from: position(s), target: id, status: "Pending", progress: 0 };
}
export function comparison(first: Hospital, ready: Hospital, delay: number) {
  const transfer = minutes(point(first), ready);
  const via = first.time + delay + transfer;
  return { via, transfer, difference: via - ready.time };
}
