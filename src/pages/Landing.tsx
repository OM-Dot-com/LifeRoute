import {
  ArrowRight,
  Ambulance,
  Hospital,
  RadioTower,
  Route,
  Play,
  MapPin,
  Check,
  ShieldCheck,
  Activity,
  Plus,
  Clock3,
} from "lucide-react";
import { useState } from "react";
function City() {
  return (
    <div className="city" aria-label="Illustrative Mumbai route">
      <svg
        viewBox="0 0 560 458"
        preserveAspectRatio="xMidYMid slice"
        width="100%"
        height="100%"
      >
        <defs>
          <pattern
            id="blocks"
            width="128"
            height="104"
            patternTransform="rotate(-22)"
            patternUnits="userSpaceOnUse"
          >
            <rect width="128" height="104" fill="#e8efed" />
            <path fill="#d0e8d9" d="M7 5H38V23H7ZM86 54H106V89H86Z" />
            <path
              stroke="white"
              strokeWidth="3"
              fill="none"
              d="M0 0H128V104H0ZM0 27H69V0M42 0V67H0M0 48H128M81 48V104M110 0V104M81 22H128M18 27V104M55 48V104M18 88H81"
            />
          </pattern>
        </defs>
        <rect width="560" height="458" fill="#b6dfe9" />
        <path
          d="M52 -10 L70 62 105 80 102 118 76 150 98 179 129 166 154 211 112 273 72 255 51 283 68 341 109 393 119 470H580V-10Z"
          fill="url(#blocks)"
        />
        <g stroke="white" strokeWidth="8" fill="none">
          <path d="M88 -5L155 122 237 197 318 458M157 470L181 325 252 246 306 141 280 -5M455 -5L369 151 400 267 561 347M560 199L377 175 285 213 177 238 80 322M133 402L281 341 390 325 567 247M172 -5L222 83 404 22 570 43M118 120L225 85 314 178 558 99" />
        </g>
        <path
          stroke="#f9dca1"
          strokeWidth="4"
          fill="none"
          d="M88 -5L155 122 237 197 318 458M560 199L377 175 285 213 177 238 80 322"
        />
        <g fontSize="12" letterSpacing="2" fill="#708285" fontWeight="600">
          <text x="136" y="69">
            MAHIM
          </text>
          <text x="181" y="184">
            DADAR
          </text>
          <text x="424" y="247">
            WADALA
          </text>
          <text x="320" y="391">
            PAREL
          </text>
          <text x="78" y="409">
            WORLI
          </text>
        </g>
        <path
          d="M151 314L181 325 248 253Q255 246 264 246L305 242Q316 241 320 231L339 185 391 149"
          stroke="white"
          strokeWidth="12"
          fill="none"
        />
        <path
          d="M151 314L181 325 248 253Q255 246 264 246L305 242Q316 241 320 231L339 185 391 149"
          stroke="#009e90"
          strokeWidth="7"
          strokeLinejoin="round"
          fill="none"
        />
        <g fill="white" stroke="#009e90" strokeWidth="4">
          <circle cx="254" cy="248" r="6" />
          <circle cx="339" cy="185" r="6" />
        </g>
      </svg>
      <span className="node amb">
        <Ambulance />
      </span>
      <span className="node hos">
        <Plus strokeWidth={4} />
      </span>
      <div className="bubble hospital">
        <Hospital />
        <div>
          Ready hospital
          <small>
            <Check size={14} /> Resources available
          </small>
        </div>
      </div>
      <div className="bubble unit">AMB-108</div>
      <div className="bubble eta">
        <Clock3 size={15} /> 9 min
      </div>
      <div className="maptag">
        <i /> Route simulation
      </div>
    </div>
  );
}
const stats = [
  [
    "06",
    "Hospitals",
    "Six fictional Mumbai facilities with editable resource feeds.",
    Hospital,
  ],
  [
    "04",
    "Connected roles",
    "Crew, hospital, dispatch and family share one synthetic journey.",
    RadioTower,
  ],
  [
    "08",
    "Demo scenarios",
    "Test capacity loss, traffic, feed reliability and more in the simulator.",
    Route,
  ],
  ["01", "Ambulance", "Follow AMB-108 from Dadar to handover.", Ambulance],
] as const;
export default function Landing({
  launch,
  guide,
}: {
  launch: () => void;
  guide: () => void;
}) {
  const [info, set] = useState(-1);
  return (
    <div className="landing">
      <div className="wrap">
        <div className="hero">
          <div>
            <span className="tag">
              <MapPin size={15} /> Mumbai Metropolitan Region
            </span>
            <h1>
              Beyond the Nearest.
              <br />
              <span>Towards the Ready.</span>
            </h1>
            <p>
              LifeRoute matches ambulances with hospitals ready to treat the
              patient, combining resource availability, traffic-aware routing
              and hospital pre-alerts.
            </p>
            <div className="actions">
              <button className="primary" onClick={launch}>
                Launch Demo <ArrowRight size={19} />
              </button>
              <button onClick={guide}>
                <Play size={16} /> Guided demo
              </button>
            </div>
            <small>
              <ShieldCheck size={16} /> Simulation prototype · Synthetic data
              only
            </small>
          </div>
          <City />
        </div>
        <div className="stats">
          {stats.map(([n, label, , Icon], i) => (
            <button key={label} onClick={() => set(info === i ? -1 : i)}>
              <span>
                <Icon />
              </span>
              <div>
                <strong>{n}</strong>
                {label}
              </div>
            </button>
          ))}
        </div>
        <div className="text-center">
          <small>
            {info < 0
              ? "Simulated network statistics · Select a metric to explore"
              : stats[info][2]}
          </small>
        </div>
        <div id="features" className="block">
          <b className="cap">SYSTEM FEATURES</b>
          <h2>Readiness beyond distance</h2>
          <p>
            The closest facility may have no ICU bed. LifeRoute shows which
            hospitals meet the crew’s requirements and why.
          </p>
          <div className="cards">
            {(
              [
                [
                  Activity,
                  "Readiness matching",
                  "Check specialists, beds, equipment and feed freshness before ranking.",
                ],
                [
                  Route,
                  "Adaptive routing",
                  "Compare estimated journeys through simulated congestion and monsoon closures.",
                ],
                [
                  RadioTower,
                  "Hospital pre-alerts",
                  "Share the case reference and ETA with the receiving team before arrival.",
                ],
              ] as const
            ).map(([Icon, name, desc]) => (
              <section key={String(name)}>
                <Icon />
                <h3>{String(name)}</h3>
                <p>{String(desc)}</p>
              </section>
            ))}
          </div>
        </div>
        <div id="how" className="block">
          <b className="cap">HOW IT WORKS</b>
          <h2>From first call to handover</h2>
          <p>
            1. Start a case as crew and choose resources.　 2. Review matches
            and alert a hospital.　 3. Switch roles to respond, track travel and
            complete handover.
          </p>
          <button className="primary" onClick={launch}>
            Launch Demo <ArrowRight />
          </button>
        </div>
        <div id="impact" className="block">
          <b className="cap">SDG ALIGNMENT</b>
          <h2>Connected care for Mumbai</h2>
          <p>
            LifeRoute explores emergency access (SDG 3), digital infrastructure
            (SDG 9), resilient urban mobility (SDG 11) and coordination across
            providers (SDG 17).
          </p>
          <small>
            Singularity 2.0 · PS-01 · Healthcare & Smart Mobility · No real
            hospital integrations. Never use for emergency care.
          </small>
        </div>
      </div>
    </div>
  );
}
