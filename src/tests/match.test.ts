import { test, expect } from "vitest";
import { initial, simulate, scenarios } from "../simulation/demo";
import { rank } from "../algorithms/match";
import { schematic, origin } from "../services/routes";
test("closer site lacks resources", () => {
  const list = rank(initial());
  expect(list[0].id).toBe(1);
  expect(list.find((h) => !h.id)?.reason).toContain("ICU");
});
test.each(["Cardiologist", "Ventilator"])("essential %s", (item) => {
  const s = initial();
  s.sites[1].items = s.sites[1].items.filter((i) => i !== item);
  expect(rank(s)[0].id).toBe(2);
});
test("missing feed", () =>
  expect(rank(initial()).find((h) => h.id === 5)?.reason).toContain(
    "Unverified",
  ));
test("acceptance and decline", () => {
  const s = initial();
  s.target = 1;
  s.status = "Accepted";
  expect(rank(s)[0].score).toBe(100);
  s.status = "Declined";
  expect(rank(s)[0].id).toBe(2);
});
test.each(scenarios.map((x, i) => [x, i] as const))("%s", (_, i) => {
  const s = simulate(initial(), i);
  expect(rank(s)[0].id).toBe([1, 2, 2, 2, 2, 2, 1, 2][i]);
  expect(s.scenario).toBe(i);
});
test("offline route", () => expect(schematic([19, 73])[0]).toEqual(origin));
test("declined facility remains excluded after reroute", () => {
  const s = simulate(initial(), 3);
  s.target = 2;
  s.status = "Pending";
  expect(rank(s).find((x) => x.id === 1)?.reason).toBe("Request declined");
});
import { position, redirect, comparison, travel } from "../algorithms/journey";
test.each([2, 3, 4, 5, 7])("reroute from current position %i", (i) => {
  const s = simulate(
    { ...simulate(initial(), 0), target: 1, progress: 50, status: "Accepted" },
    i,
  );
  const best = rank(s)[0];
  expect(best.id).toBe(2);
  const d = { ...s, ...redirect(s, best.id) };
  expect(position(d)).toEqual(position(s));
  expect(d.status).toBe("Pending");
  expect(travel(d, best)).toBe(best.eta);
  expect(travel(d, best)).toBeGreaterThan(best.time);
});
test("transfer assumptions change comparison only", () => {
  const [a, b] = initial().sites;
  expect(comparison(a, b, 20).difference - comparison(a, b, 5).difference).toBe(
    15,
  );
});
