import { create } from "zustand";
import { persist } from "zustand/middleware";
import { initial } from "../simulation/demo";
import type { State } from "../types/model";
export const useDemo = create(
  persist(() => ({ s: initial() }), { name: "lr-demo-v2" }),
);
if (typeof window !== "undefined")
  window.addEventListener("storage", (e) => {
    if (e.key === "lr-demo-v2") void useDemo.persist.rehydrate();
  });
export function update(patch: Partial<State>, message: string) {
  const s = { ...useDemo.getState().s, ...patch };
  s.events = [
    new Date().toLocaleTimeString("en-GB") + " · " + message,
    ...s.events,
  ].slice(0, 25);
  useDemo.setState({ s });
}
