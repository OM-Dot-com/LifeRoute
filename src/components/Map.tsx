import { point, position } from "../algorithms/journey";
import {
  MapContainer,
  Marker,
  TileLayer,
  Popup,
  Polyline,
  Polygon,
  Circle,
  Tooltip,
} from "react-leaflet";
import L from "leaflet";
import { useEffect, useState } from "react";
import { origin, route, schematic, type Point } from "../services/routes";
import { rank } from "../algorithms/match";
import type { State } from "../types/model";
function pin(label: string, color: string) {
  return L.divIcon({
    html: '<b style="background:' + color + '">' + label + "</b>",
    className: "pin",
    iconSize: [30, 30],
  });
}
export default function Map({ s, offline }: { s: State; offline: boolean }) {
  const list = rank(s),
    best = list.find((h) => !h.reason),
    dest = s.sites[s.target ?? best?.id ?? -1];
  const [roads, set] = useState(false),
    [error, fail] = useState(false);
  const [path, save] = useState<{ id: number; line: Point[] }>();
  useEffect(() => {
    save(undefined);
    if (!dest || offline) return;
    const c = new AbortController();
    route([dest.lat, dest.lng], c.signal, s.from)
      .then((line) => {
        if (!c.signal.aborted) save({ id: dest.id, line });
      })
      .catch(() => {});
    return () => c.abort();
  }, [dest, offline, s.from]);
  const line = dest
    ? path?.id === dest.id
      ? path.line
      : schematic([dest.lat, dest.lng], s.from)
    : [origin];
  const t = (s.progress * (line.length - 1)) / 100,
    i = Math.floor(t),
    a = line[i],
    b = line[i + 1] ?? a;
  const pos: Point = [
    a[0] + (b[0] - a[0]) * (t - i),
    a[1] + (b[1] - a[1]) * (t - i),
  ];
  const tiles = roads && !offline && !error;
  return (
    <section>
      <div className="row">
        <h3>Mumbai · AMB 108</h3>
        <button
          disabled={offline}
          onClick={() => {
            set(!tiles);
            fail(false);
          }}
        >
          {tiles ? "Schematic" : "OpenStreetMap"}
        </button>
      </div>
      <MapContainer
        center={[19.01, 72.842]}
        zoom={12}
        zoomControl={true}
        style={{ height: 340 }}
        scrollWheelZoom={false}
      >
        {!tiles && (
          <>
            <Polygon
              interactive={false}
              positions={[
                [19.08, 72.7],
                [19.08, 72.82],
                [19.04, 72.834],
                [19.028, 72.834],
                [19.021, 72.826],
                [19.015, 72.813],
                [18.995, 72.811],
                [18.98, 72.815],
                [18.93, 72.79],
                [18.93, 72.7],
              ]}
              color="#73b9db"
              fillOpacity={0.3}
              weight={1}
            />
            <Polyline
              interactive={false}
              positions={[
                [
                  [19.06, 72.83],
                  [19.037, 72.839],
                  [19.018, 72.843],
                  [19.002, 72.842],
                  [18.978, 72.834],
                  [18.95, 72.835],
                ],
                [
                  [19.055, 72.873],
                  [19.039, 72.861],
                  [19.019, 72.846],
                  [19.011, 72.819],
                  [18.985, 72.817],
                ],
                [
                  [19.02, 72.825],
                  [19.002, 72.842],
                  [18.99, 72.85],
                ],
              ]}
              color="#91a5ad"
              opacity={0.45}
              weight={5}
            />
          </>
        )}
        {tiles && (
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="© <a href='https://openstreetmap.org/copyright'>OpenStreetMap</a> contributors"
            eventHandlers={{ tileerror: () => fail(true) }}
          />
        )}
        {[4, 5].includes(s.scenario) && (
          <Circle
            center={[s.sites[s.affected].lat, s.sites[s.affected].lng]}
            radius={650}
            color={s.scenario === 4 ? "orange" : "blue"}
          />
        )}
        {dest && (
          <Polyline
            positions={line}
            color={
              dest.id === s.affected && s.scenario === 5 ? "red" : "#009a89"
            }
            weight={5}
          />
        )}
        {best && dest && best.id !== dest.id && (
          <Polyline
            positions={schematic(point(best), position(s))}
            color="#00877c"
            dashArray="6 7"
            weight={4}
          >
            <Tooltip>Alternative · {best.name}</Tooltip>
          </Polyline>
        )}
        {list.map((h) => (
          <Marker
            key={h.id}
            position={[h.lat, h.lng]}
            icon={pin(
              "+",
              h.reason ? "#64748b" : best === h ? "#00897b" : "#3973d1",
            )}
          >
            <Popup>
              {h.name} · {h.reason || h.eta + " min"}
            </Popup>
            {(best === h || h.id === s.target) && (
              <Tooltip permanent direction="top" offset={[0, -14]}>
                {h.name}
              </Tooltip>
            )}
          </Marker>
        ))}
        <Marker position={pos} icon={pin("A", "#ef4444")} zIndexOffset={900}>
          <Popup>AMB 108 · {pos.map((n) => n.toFixed(3)).join(", ")}</Popup>
        </Marker>
      </MapContainer>
      <small>
        {error ? "Tiles unavailable · " : ""}
        {tiles ? "OSM geography" : "Local schematic"} · Simulated route to{" "}
        {dest?.name ?? "no destination"}
        <br />
        🔴 Ambulance　🟢 Best match　🔵 Alternative　⚪ Excluded{" "}
        {s.scenario === 4
          ? "🟠 Traffic"
          : s.scenario === 5
            ? "🔵 Flood zone"
            : ""}
      </small>
    </section>
  );
}
