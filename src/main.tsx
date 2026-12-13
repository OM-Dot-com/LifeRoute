import { createRoot } from "react-dom/client";
import { useState, lazy, Suspense } from "react";
import { Activity, ArrowRight, Moon, Sun, X } from "lucide-react";
import { motion } from "framer-motion";
import { roles } from "./layouts/roles";
import Landing from "./pages/Landing";
import "@fontsource-variable/inter";
import "leaflet/dist/leaflet.css";
import "./style.css";
const Guide = lazy(() => import("./pages/Guide"));
const Workspace = lazy(() => import("./dashboards/Workspace"));
function App() {
  const [role, go] = useState(-1),
    [open, set] = useState(false),
    [dark, theme] = useState(localStorage.theme === "dark");
  return (
    <div className={dark ? "dark app" : "app"}>
      <header>
        <div className="wrap row">
          <button
            className="logo"
            onClick={() => {
              go(-1);
              set(false);
              scrollTo(0, 0);
            }}
          >
            <span>
              <Activity strokeWidth={2.6} />
            </span>
            Life<span>Route</span>
          </button>
          {role === -1 && (
            <nav>
              <a href="#features">Features</a>
              <a href="#how">How it works</a>
              <a href="#impact">SDG alignment</a>
            </nav>
          )}
          <div className="flex items-center gap-3">
            <button
              aria-label="Change theme"
              onClick={() => {
                theme(!dark);
                localStorage.theme = dark ? "light" : "dark";
              }}
            >
              <Sun className={dark ? "" : "hidden"} size={18} />
              {!dark && <Moon size={18} />}
            </button>
            <button className="primary" onClick={() => set(true)}>
              {role === -1 ? "Launch Demo" : "Switch role"}
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </header>
      <motion.div key={role} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Suspense fallback={<p>Loading simulation…</p>}>
          {role === -1 ? (
            <Landing
              guide={() => {
                go(-2);
                scrollTo(0, 0);
              }}
              launch={() => set(true)}
            />
          ) : role === -2 ? (
            <Guide exit={() => go(-1)} />
          ) : (
            <Workspace role={role} go={go} />
          )}
        </Suspense>
      </motion.div>
      {open && (
        <dialog ref={(el) => el?.showModal()} onCancel={() => set(false)}>
          <div className="row">
            <h2>Choose your role</h2>
            <button aria-label="Close" onClick={() => set(false)}>
              <X />
            </button>
          </div>
          <p>One shared simulation · No login required</p>
          {roles.map(([name, Icon], i) => (
            <button
              key={name}
              onClick={() => {
                go(i);
                set(false);
                scrollTo(0, 0);
              }}
            >
              <Icon />
              {name}
              <ArrowRight />
            </button>
          ))}
        </dialog>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
