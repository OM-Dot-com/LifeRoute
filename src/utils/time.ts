import type { State } from "../types/model";
export function remaining(s: State, eta: number) {
  return s.scenario === 5 && s.target === s.affected
    ? "Route blocked"
    : eta + " min";
}
