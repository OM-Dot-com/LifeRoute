import Resilience from "../components/Resilience";
import { redirect } from "../algorithms/journey";
const presets: Record<string, string[]> = {
  Cardiac: ["ICU bed", "Cardiologist", "Ventilator"],
  Stroke: ["ICU bed", "Neurosurgeon"],
  Trauma: ["Trauma team", "Blood bank"],
  Obstetric: ["Obstetrician", "General bed"],
  Other: [],
};
import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { rank } from "../algorithms/match";
import { resources, type State, type Hospital } from "../types/model";
import { initial, simulate, scenarios, start } from "../simulation/demo";
import { useDemo, update } from "../store/demo";
import { remaining } from "../utils/time";
import { useOnline } from "../hooks/network";
import Map from "../components/Map";
import { roles } from "../layouts/roles";
import { RotateCcw, Radio, SlidersHorizontal } from "lucide-react";
function toggle(a: string[], x: string) {
  return a.includes(x) ? a.filter((y) => y !== x) : [...a, x];
}
function Choices({
  items,
  on,
  options = resources,
}: {
  items: string[];
  on: (v: string[]) => void;
  options?: string[];
}) {
  return (
    <div className="actions">
      {options.map((x) => (
        <button
          key={x}
          aria-pressed={items.includes(x)}
          onClick={() => on(toggle(items, x))}
        >
          {items.includes(x) ? "✓ " : ""}
          {x}
        </button>
      ))}
    </div>
  );
}
function CaseForm() {
  const [category, set] = useState("Cardiac"),
    [needs, choose] = useState(initial().needs);
  return (
    <section>
      <h3>New synthetic emergency</h3>
      <label>
        Emergency category
        <select
          value={category}
          onChange={(e) => {
            const v = e.target.value;
            set(v);
            choose(presets[v]);
          }}
        >
          {["Cardiac", "Stroke", "Trauma", "Obstetric", "Other"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <p>Example resources · Edit to match your scenario</p>
      <Choices items={needs} on={choose} />
      <button
        disabled={!needs.length}
        className="primary"
        onClick={() => update(start(category, needs), "Emergency started")}
      >
        Start emergency case
      </button>
    </section>
  );
}
function fresh(h: Hospital) {
  return h.age === null
    ? "No feed"
    : h.age + " min ago · " + (h.age > 15 ? "Outdated" : "Verified in demo");
}
function Admin({ s }: { s: State }) {
  const [id, set] = useState(s.target ?? 1),
    h = s.sites[id];
  function edit(p: Partial<Hospital>) {
    update(
      {
        refresh: s.refresh?.filter((n) => n !== id),
        sites: s.sites.map((x) => (x.id === id ? { ...x, ...p, age: 0 } : x)),
      },
      h.name + " resources updated",
    );
  }
  return (
    <>
      <section>
        <h3>Receiving hospital</h3>
        {s.refresh?.map((n) => (
          <button key={n} onClick={() => set(n)}>
            Refresh requested · {s.sites[n].name}
          </button>
        ))}
        <select
          aria-label="Hospital"
          value={id}
          onChange={(e) => set(+e.target.value)}
        >
          {s.sites.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
        {s.target === id && !s.done ? (
          <>
            <h3>Incoming · {s.ref}</h3>
            <p>
              {s.category} · {s.needs.join(", ")}
            </p>
            <Journey s={s} />
            {rank(s).find((x) => x.id === id)?.reason && (
              <p className="danger">
                Check before acceptance ·{" "}
                {rank(s).find((x) => x.id === id)?.reason}
              </p>
            )}
            <div className="actions">
              {(["Acknowledged", "Accepted", "Declined"] as const).map(
                (v, i) => (
                  <button
                    key={v}
                    disabled={
                      s.status === "Declined" ||
                      v === s.status ||
                      (i === 1 && !!rank(s).find((x) => x.id === id)?.reason) ||
                      (!i && s.status !== "Pending")
                    }
                    className={i === 1 ? "primary" : ""}
                    onClick={() =>
                      update(
                        {
                          status: v,
                          declined:
                            v === "Declined" ? [...s.declined, id] : s.declined,
                        },
                        h.name + " · " + v,
                      )
                    }
                  >
                    {["Acknowledge", "Accept", "Decline"][i]}
                  </button>
                ),
              )}
            </div>
          </>
        ) : (
          <p>
            {s.target !== null && !s.done ? (
              <button onClick={() => set(s.target!)}>
                View alert at {s.sites[s.target].name}
              </button>
            ) : (
              "No incoming alerts. Select a destination as crew."
            )}
          </p>
        )}
      </section>
      <section>
        <h3>Availability · {h.beds + h.icu}/72 beds</h3>
        <small>{fresh(h)}</small>
        {(["beds", "icu"] as const).map((k) => (
          <label key={k}>
            {k === "icu" ? "ICU beds / 12" : "General beds / 60"}
            <input
              type="number"
              min="0"
              max={k === "icu" ? 12 : 60}
              value={h[k]}
              onChange={(e) =>
                edit({
                  [k]: Math.max(
                    0,
                    Math.min(
                      k === "icu" ? 12 : 60,
                      Math.floor(+e.target.value),
                    ),
                  ),
                })
              }
            />
          </label>
        ))}
        <Choices
          items={h.items}
          options={resources.slice(2)}
          on={(items) => edit({ items })}
        />
        <button onClick={() => edit({})}>Refresh readiness</button>
      </section>
    </>
  );
}
function Journey({ s, crew = false }: { s: State; crew?: boolean }) {
  const h = rank(s).find((x) => x.id === s.target);
  if (!h) return <p>Awaiting crew selection</p>;
  return (
    <div>
      <h3>
        {h.name} · {s.status}
      </h3>
      <p>
        {s.done
          ? "Handover complete"
          : s.progress === 100
            ? "Arrived"
            : "ETA " + remaining(s, h.eta)}{" "}
        · {s.progress}%
      </p>
      <progress max={100} value={s.progress} />
      {crew && !s.done && (
        <>
          {h.reason && (
            <p className="danger">
              {h.reason} · Review alternatives below. Destination unchanged.
            </p>
          )}
          <p>Do not wait for confirmation to travel.</p>
          {s.progress < 100 ? (
            <button
              disabled={s.scenario === 5 && s.affected === h.id}
              className="primary"
              onClick={() =>
                update(
                  { progress: s.progress + 25 },
                  "Journey " + (s.progress + 25) + "%",
                )
              }
            >
              {s.progress ? "Advance journey" : "Start navigation"} +25%
            </button>
          ) : (
            <button
              className="primary"
              onClick={() => update({ done: true }, "Handover complete")}
            >
              Complete handover
            </button>
          )}
        </>
      )}
    </div>
  );
}
function Matches({ s, crew }: { s: State; crew: boolean }) {
  const list = rank(s),
    best = list.find((h) => !h.reason);
  return (
    <section>
      <h3>{s.category ? "Hospital matches" : "Network readiness"}</h3>
      <p>
        {s.category
          ? s.needs.join(" · ")
          : "Start a case to check required resources."}
      </p>
      {!best && (
        <p className="danger">No verified match. Review hospital feeds.</p>
      )}
      {list.map((h) => (
        <article key={h.id}>
          <div className="row">
            <strong>
              {h.name}
              {h.id === 0 ? " · Nearest to base" : ""}
            </strong>
            <b>
              {s.scenario === 5 && h.id === s.affected
                ? "Blocked"
                : h.eta + " min"}
            </b>
          </div>
          <b className={h.reason ? "danger" : "accent"}>
            {h.reason ||
              (best === h && s.category
                ? "Recommended · All requirements met"
                : s.category
                  ? "Alternative"
                  : "Available")}{" "}
            · {h.score}/100
          </b>
          <p>
            {h.beds} beds · {h.icu} ICU · {h.items.join(", ")}
          </p>
          <small>{fresh(h)}</small>
          {crew && s.category && !s.done && (h.expires || h.age === null) && (
            <div>
              <button
                disabled={s.refresh?.includes(h.id)}
                onClick={() =>
                  update(
                    { refresh: [...(s.refresh ?? []), h.id] },
                    "Requested readiness refresh at " + h.name,
                  )
                }
              >
                {s.refresh?.includes(h.id)
                  ? "Refresh pending"
                  : "Request refresh at " + h.name}
              </button>
            </div>
          )}
          {!h.reason && h.expires && (
            <p className="expiry">
              Feed may expire before arrival · Request a refresh
            </p>
          )}
          {crew && s.category && !s.done && !h.reason && h.id !== s.target && (
            <div>
              <button
                className={h === best ? "primary" : ""}
                onClick={() =>
                  update(redirect(s, h.id), "Pre-alert sent to " + h.name)
                }
              >
                {s.target === null ? "Select" : "Switch to"} {h.name} & alert
              </button>
            </div>
          )}
        </article>
      ))}
      <small>
        Eligible sites ranked by ETA plus ¼ minute per missing readiness point.
        Spare beds, feed age and acceptance affect readiness.
      </small>
    </section>
  );
}
export default function Workspace({
  role,
  go,
}: {
  role: number;
  go: (i: number) => void;
}) {
  const { s } = useDemo(),
    offline = !useOnline() || s.scenario === 6;
  const [panel, show] = useState(false);
  const crew = role === 0,
    family = role === 3,
    active = !!s.category && !s.done;
  return (
    <div className="workspace">
      <aside>
        {roles.map(([title, Icon], i) => (
          <button key={title} aria-pressed={role === i} onClick={() => go(i)}>
            <Icon size={18} />
            {title}
          </button>
        ))}
        {!family && (
          <>
            <button onClick={() => show(!panel)}>
              <SlidersHorizontal size={17} />
              Simulator
            </button>
            <button
              onClick={() => {
                update(initial(), "Demo reset");
                show(false);
              }}
            >
              <RotateCcw size={16} />
              Reset demo
            </button>
          </>
        )}
      </aside>
      <main>
        <div className="row">
          <h2>{roles[role][0]}</h2>
          <b className={offline ? "danger" : "accent"}>
            <Radio size={16} />{" "}
            {offline ? "Offline · cached" : "Connected · local"}
          </b>
        </div>
        <small>
          Simulation only · Synthetic data · No real emergency use or clinical
          validation
        </small>
        {panel && !family && (
          <section>
            <h3>Scenario simulator</h3>
            <div className="actions">
              {scenarios.map((x, i) => (
                <button
                  key={x}
                  aria-pressed={i === s.scenario}
                  onClick={() => {
                    update(simulate(s, i), x);
                    show(false);
                  }}
                >
                  {x}
                </button>
              ))}
            </div>
          </section>
        )}
        {!family && s.scenario >= 0 && (
          <p className="notice">
            {scenarios[s.scenario]}{" "}
            {s.scenario !== 6 && s.scenario > 1
              ? " · " + s.sites[s.affected]?.name
              : ""}{" "}
            {offline ? " · Local changes only" : ""}
          </p>
        )}
        {family ? (
          <section>
            <h3>{s.ref || "No journey yet"}</h3>
            <Journey s={s} />
          </section>
        ) : (
          <div className="grid2">
            <div>
              {role === 1 ? (
                <Admin key={s.ref + String(s.target)} s={s} />
              ) : (
                <>
                  {crew && !active && <CaseForm />}
                  {role === 2 && (
                    <section>
                      <h3>
                        {+active} active ambulance · {+active} active case
                      </h3>
                      <p>Available capacity by facility</p>
                      <ResponsiveContainer width="100%" height={210}>
                        <BarChart
                          data={s.sites.map((h) => ({
                            ...h,
                            name: h.name.split(" ")[0],
                          }))}
                        >
                          <XAxis dataKey="name" fontSize={10} />
                          <YAxis width={25} />
                          <Legend />
                          <Bar dataKey="beds" fill="#14b8a6" />
                          <Bar dataKey="icu" fill="#6095ea" />
                        </BarChart>
                      </ResponsiveContainer>
                    </section>
                  )}
                  {s.category && (
                    <section>
                      <small>
                        AMB 108 · {s.ref} · {s.category}
                      </small>
                      <Journey s={s} crew={crew} />
                    </section>
                  )}
                  <Map s={s} offline={offline} />
                  {role === 2 && <Resilience s={s} />}
                </>
              )}
              <section>
                <h3>Activity timeline</h3>
                {s.events.length ? (
                  s.events.map((x, i) => <p key={i}>{x}</p>)
                ) : (
                  <p>Case events will appear here.</p>
                )}
              </section>
            </div>
            <Matches s={s} crew={crew} />
          </div>
        )}
        {!family && s.events.length > 0 && (
          <div
            key={s.events.length + s.events[0]}
            role="status"
            className="toast"
          >
            {s.events[0]}
          </div>
        )}
      </main>
    </div>
  );
}
