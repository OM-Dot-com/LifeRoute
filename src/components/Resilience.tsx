import { rank } from "../algorithms/match";
import { simulate, scenarios } from "../simulation/demo";
import type { State } from "../types/model";
export default function Resilience({ s }: { s: State }) {
  const id = s.target ?? rank(s).find((h) => !h.reason)?.id;
  if (id === undefined || s.done || !s.category) return null;
  return (
    <section>
      <h3>Backup coverage · {s.sites[id].name}</h3>
      <p>
        What if conditions change now? Each row tests one disruption
        independently using current resources and position. No alerts are sent.
      </p>
      {[2, 3, 4, 5, 7].map((i) => {
        const test = simulate({ ...s, target: id }, i);
        const best = rank(test).find((h) => !h.reason);
        return (
          <article className="row" key={i}>
            <span>{scenarios[i]}</span>
            <b className={best ? "accent" : "danger"}>
              {best
                ? best.name + " · " + best.eta + " min"
                : "No verified option"}
            </b>
          </article>
        );
      })}
    </section>
  );
}
