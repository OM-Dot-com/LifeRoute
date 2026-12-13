import { useState } from "react";
import { ArrowRight, RotateCcw, Download, CheckCircle2 } from "lucide-react";
import { rank, available } from "../algorithms/match";
import { comparison, redirect } from "../algorithms/journey";
import { initial, simulate, scenarios } from "../simulation/demo";
import Map from "../components/Map";
import { useOnline } from "../hooks/network";
import type { State } from "../types/model";

const titles = [
  "Which hospital is ready?",
  "Alert the receiving team",
  "Test a disruption",
  "Review the new route",
  "Close the loop",
  "Journey complete",
];
const stages = [
  "Compare",
  "Pre-alert",
  "Disrupt",
  "Reroute",
  "Handover",
  "Review",
];
const demo = () => simulate(initial(), 0);
export default function Guide({ exit }: { exit: () => void }) {
  const [s, set] = useState(demo),
    [step, next] = useState(0),
    [delay, change] = useState(10);
  const online = useOnline();
  const list = rank(s),
    best = list.find((h) => !h.reason)!,
    first = s.sites[0],
    original = s.sites[1],
    current = list.find((h) => h.id === s.target);
  const { via, transfer, difference } = comparison(first, original, delay);
  function advance(patch: Partial<State>, event: string) {
    set({ ...s, ...patch, events: [...s.events, event] });
    next(step + 1);
  }
  function reset() {
    next(0);
    set(demo());
    change(10);
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob(
        [
          [
            "LifeRoute | Synthetic simulation only",
            s.ref,
            "Initial comparison in minutes: " +
              first.time +
              " + " +
              delay +
              " + " +
              transfer +
              " = " +
              via +
              " via Dadar vs " +
              original.time +
              " direct to Parel. Excludes later disruption.",
            "No measured clinical outcomes.",
            ...s.events,
          ].join("\n"),
        ],
        { type: "text/plain" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = s.ref + "-review.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <main className="guide wrap">
      <div className="row">
        <div>
          <b className="cap">GUIDED DEMO · MUMBAI</b>
          <h2>{titles[step]}</h2>
        </div>
        <div className="actions">
          <button onClick={reset}>
            <RotateCcw size={16} />
            Replay
          </button>
          <button onClick={exit}>Exit guide</button>
        </div>
      </div>
      <div className="steps">
        {stages.map((x, i) => (
          <span key={x} className={i <= step ? "passed" : ""}>
            {i + 1} · {x}
          </span>
        ))}
      </div>
      <div className="grid2">
        <section className="story">
          <small>AMB 108　/　{s.ref}　/　Synthetic case</small>
          {step === 0 && (
            <>
              <h3>Nearest stop vs direct arrival</h3>
              <p>
                Dadar Community is {first.time} min away. It lacks{" "}
                {s.needs
                  .filter((x) => !available(first).includes(x))
                  .join(", ")}
                .
              </p>
              <div className="row">
                <strong>Via Dadar Community</strong>
                <b>{via} min</b>
              </div>
              <div className="track">
                <div style={{ width: "100%", background: "#e7a039" }} />
              </div>
              <small>
                {first.time} min drive + {delay} min delay + {transfer} min
                onward to Parel
              </small>
              <div className="row mt-5">
                <strong>Direct to {original.name}</strong>
                <b>{original.time} min</b>
              </div>
              <div className="track">
                <div style={{ width: (100 * original.time) / via + "%" }} />
              </div>
              <label>
                Assumed transfer delay · {delay} min
                <input
                  type="range"
                  min="0"
                  max="30"
                  value={delay}
                  onChange={(e) => change(+e.target.value)}
                />
              </label>
              <p className="notice">
                {difference} min earlier at Parel in this example. Assumes a
                second transfer from Dadar and no disruption. No measured
                outcome.
              </p>
              <button
                className="primary"
                onClick={() =>
                  advance(redirect(s, best.id), "Crew alerted " + best.name)
                }
              >
                Alert {best.name} <ArrowRight size={16} />
              </button>
            </>
          )}
          {step === 1 && (
            <>
              <h3>Incoming at {current?.name}</h3>
              <p>
                Hospital view · {s.category} · ETA {current?.eta} min
              </p>
              {s.needs.map((x) => (
                <p key={x} className="accent flex gap-2">
                  <CheckCircle2 size={18} />
                  {x} available
                </p>
              ))}
              <p>The ambulance can move while the alert is pending.</p>
              <button
                className="primary"
                onClick={() =>
                  advance(
                    { status: "Accepted", progress: 50 },
                    "Parel accepted · journey advanced to 50%",
                  )
                }
              >
                Accept & simulate half the trip
              </button>
            </>
          )}
          {step === 2 && (
            <>
              <h3>Halfway to Parel</h3>
              <p>
                The team accepted. Now change one condition and see whether the
                destination still qualifies.
              </p>
              {[2, 5, 4, 7, 3].map((i) => (
                <button
                  className="challenge"
                  key={i}
                  onClick={() =>
                    advance(simulate(s, i), scenarios[i] + " at Parel Medical")
                  }
                >
                  {scenarios[i]}
                  <ArrowRight size={16} />
                </button>
              ))}
            </>
          )}
          {step === 3 && (
            <>
              <h3>{scenarios[s.scenario]}</h3>
              <p className="danger">
                {current?.name} ·{" "}
                {current?.reason || current?.eta + " min remaining"}
              </p>
              <p>
                The original destination stays selected until the crew approves
                a change. The dashed line starts at the current ambulance
                position.
              </p>
              <h3>
                {best.name} · {best.eta} min
              </h3>
              <p>
                {best.score}/100 readiness · All requested resources available ·
                Feed age {best.age} min
              </p>
              {best.expires && (
                <p className="expiry">
                  Readiness may expire before arrival. The receiving team can
                  refresh it.
                </p>
              )}
              <button
                className="primary"
                onClick={() =>
                  advance(
                    redirect(s, best.id),
                    "Crew switched to " +
                      best.name +
                      " · " +
                      best.eta +
                      " min remaining · new alert sent",
                  )
                }
              >
                Approve reroute to {best.name}
              </button>
            </>
          )}
          {step === 4 && (
            <>
              <h3>
                {current?.name} · {s.status}
              </h3>
              <p>New alert · {s.needs.join(" · ")}</p>
              <p>
                Simulate the receiving team checking resources again, confirming
                the request and recording handover on arrival.
              </p>
              <button
                className="primary"
                onClick={() =>
                  advance(
                    {
                      sites: s.sites.map((h) =>
                        h.id === s.target ? { ...h, age: 0 } : h,
                      ),
                      progress: 100,
                      status: "Accepted",
                      done: true,
                    },
                    current?.name +
                      " refreshed, accepted and received the case",
                  )
                }
              >
                Simulate confirmation & handover
              </button>
            </>
          )}
          {step === 5 && (
            <>
              <h3>Decision history</h3>
              {s.events.map((x, i) => (
                <p key={x}>
                  {i + 1}. {x}
                </p>
              ))}
              <button className="primary" onClick={download}>
                <Download size={16} />
                Download case review
              </button>
            </>
          )}
        </section>
        <div>
          <Map s={s} offline={!online} />
          <div className="row">
            <b>
              {s.done ? "Handed over" : (current?.name ?? "Awaiting selection")}
            </b>
            <small>
              {list.filter((h) => !h.reason).length} of {list.length} eligible
            </small>
          </div>
        </div>
      </div>
      <small>
        Isolated simulation · No live integrations or clinical use · Your
        workspace is unchanged.
      </small>
    </main>
  );
}
