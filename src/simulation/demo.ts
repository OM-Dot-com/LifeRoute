import data from "../data/hospitals.json";
import type { State } from "../types/model";
import { rank } from "../algorithms/match";
export const scenarios = [
  "Nearest lacks ICU",
  "Farther specialist centre",
  "Capacity loss",
  "Hospital declines",
  "Peak traffic +22 min",
  "Monsoon closure",
  "Network interrupted",
  "Outdated readiness",
];
export function initial(): State {
  return {
    from: undefined,
    refresh: [],
    declined: [],
    sites: (
      data as [
        string,
        number,
        number,
        number,
        number,
        number,
        string[],
        number | null,
      ][]
    ).map(([name, lat, lng, time, beds, icu, items, age], id) => ({
      id,
      name,
      lat,
      lng,
      time,
      beds,
      icu,
      items,
      age,
    })),
    category: "",
    needs: ["ICU bed", "Cardiologist", "Ventilator"],
    target: null,
    status: "Pending",
    progress: 0,
    done: false,
    scenario: -1,
    affected: -1,
    events: [],
    ref: "",
  };
}
export function start(category: string, needs: string[]): Partial<State> {
  return {
    from: undefined,
    refresh: [],
    declined: [],
    category,
    needs,
    ref: "LR-" + Date.now().toString().slice(-6),
    target: null,
    status: "Pending",
    progress: 0,
    done: false,
    events: [],
    scenario: -1,
    affected: -1,
  };
}
export function simulate(s: State, i: number): State {
  const d = i < 2 || s.done ? initial() : structuredClone(s);
  if (!d.category)
    Object.assign(
      d,
      start(
        i === 1 ? "Stroke" : "Cardiac",
        i === 1 ? ["Neurosurgeon", "ICU bed"] : d.needs,
      ),
    );
  const id = d.target ?? rank(d).find((h) => !h.reason)?.id ?? 1;
  d.scenario = i;
  d.affected = id;
  if (i === 2 || i === 3) d.target = id;
  if (i === 2)
    Object.assign(d.sites[id], { icu: 0, beds: 0, items: [], age: 0 });
  if (i === 3) {
    d.status = "Declined";
    d.declined.push(id);
  }
  if (i === 7) d.sites[id].age = 42;
  return d;
}
