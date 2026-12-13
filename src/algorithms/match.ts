import { travel } from "./journey";
import type { Hospital, State } from "../types/model";
export function available(h: Hospital) {
  return [
    ...h.items,
    ...(h.beds ? ["General bed"] : []),
    ...(h.icu ? ["ICU bed"] : []),
  ];
}
export function rank(s: State) {
  return s.sites
    .map((h) => {
      const affected = s.affected === h.id;
      const eta = travel(s, h);
      const missing = s.needs.filter((x) => !available(h).includes(x));
      const response = s.target === h.id ? s.status : null;
      const reason =
        response === "Declined" || s.declined.includes(h.id)
          ? "Request declined"
          : affected && s.scenario === 5
            ? "Route closed by waterlogging"
            : h.age === null
              ? "Unverified • no feed"
              : h.age > 15
                ? "Outdated feed"
                : missing.length
                  ? "Missing " + missing.join(", ")
                  : "";
      const score = reason
        ? 0
        : Math.min(
            100,
            90 +
              Math.min(5, h.icu) +
              Math.min(5, h.beds) -
              (h.age ?? 0) +
              (response === "Accepted" ? 5 : 0),
          );
      return {
        ...h,
        expires: h.age !== null && h.age + eta > 15,
        eta,
        reason,
        score,
        cost: reason ? 1000 + eta : eta + (100 - score) / 4,
      };
    })
    .sort((a, b) => a.cost - b.cost || a.id - b.id);
}
