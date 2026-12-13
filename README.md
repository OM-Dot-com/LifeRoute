# LifeRoute
Beyond the Nearest. Towards the Ready.

Singularity 2.0 · PS-01 · Mumbai Metropolitan Region

Local simulation for demonstration only. No clinical validation, live feeds, operator connections or real patient records. Never use this application to direct care.

## Run locally
Use Node 22.12+ or Node 24 and npm. From this directory run

```sh
npm ci
npm run dev
```

Open the localhost address printed by Vite. Windows PowerShell users can substitute npm.cmd for npm. No account, credentials or external API keys required.

## Walkthrough
1. Launch Demo → Ambulance Crew. Reset demo if returning. Keep the cardiac example with ICU bed, cardiologist and ventilator. Start emergency case.
2. Compare Dadar Community (4 minutes, no ICU) and Parel Medical (9 minutes, meets requirements). Select Parel and alert.
3. Switch to Hospital Administrator. Acknowledge and accept. The alert includes the case reference, requested resources and remaining minutes. Crew can travel before acknowledgement.
4. Return to crew. Open Simulator → Capacity loss. Review the warning and choose Sion Central manually. Hospital edits also rerank matches immediately.
5. Respond at Sion, advance navigation in quarter steps and inspect dispatch and family views. Complete handover as crew at 100%.
6. Reset between independent examples. The first two scenarios start fresh cases. Other scenarios affect the selected hospital or current best candidate. Scenario changes replace simulated road and network conditions. Resource changes and declines can persist within the case.

## Architecture and assumptions
- React, TypeScript and Vite. Tailwind, Inter, Lucide and Framer Motion provide layout, typography, icons and transitions. Recharts displays capacity.
- src/data/hospitals.json contains fictional rows in the order name, latitude, longitude, base minutes, available general beds, available ICU beds, staffed specialties and equipment list, simulated minutes since update. Each site has a synthetic capacity of 60 general and 12 ICU beds. Null age means no feed. Index identifies the hospital. Dadar is the fixed origin.
- src/algorithms/match.ts excludes unmet crew selections, declined requests, closures, absent feeds and ages above 15 simulated minutes. Score starts at 90, adds up to five points each for free general and ICU beds and five for acceptance, subtracts feed age and caps at 100. Lowest ETA plus (100 − score) / 4 wins among eligible sites. Peak traffic adds 22 minutes to the affected trip. Ties resolve by fixture order. These are illustrative rules.
- src/store and src/simulation manage one synthetic journey via Zustand, localStorage and same-origin storage events. Last writer wins. Roles are views, with no authentication or security boundary. Family hides clinical fields. Reset replaces demo state. No free-text patient input.
- src/dashboards contains the role views. src/components/Map.tsx renders Leaflet with local illustrative lines and approximate geography. OpenStreetMap is optional and requests public tiles for the viewport only when clicked. Attribution appears on the map. No case fields are sent. To use a separately provisioned local OSRM Mumbai server set VITE_OSRM=http://127.0.0.1:5000 in .env.local before starting Vite. Only use a trusted local endpoint. Routes use fixed synthetic coordinates, with schematic fallback. ETA always comes from fixtures.
- Offline mode works in an already loaded workspace. A cold start requires the local server. The network scenario leaves local role switching available. Simulated ages are fixed until edited. Journey steps are manual. Rerouting starts a new leg from the simulated schematic position. Alternative times adjust base minutes by 2.5 minutes per kilometre of change in straight-line distance, with a one-minute minimum. Optional OSRM geometry may differ from that schematic estimate. This is not turn-by-turn navigation.

## Verification
```sh
npm test
npm run check
node smoke.mjs
```

Check runs ESLint, TypeScript and the Vite production build into dist. The smoke script uses installed Chrome and port 4286 after building. On Windows it saves landing screenshots in TEMP. It tests desktop and mobile, role transitions, acceptance, capacity loss, rerouting, handover, family privacy, persistence and offline indication. External routing and public tiles are optional and outside these checks.


## Guided demo and backup coverage
Select Guided demo on the landing page for an isolated walkthrough with a downloadable local text review. Change the assumed delay to compare direct travel against a hypothetical transfer through the nearest site. The comparison excludes subsequent disruptions. See [PITCH.md](PITCH.md) for the presentation script.

Crew can request refreshes from sites with no data or feeds projected to exceed the 15-minute threshold by arrival. Hospital edits or Refresh readiness clear the request. Age is simulated and does not advance with wall time. Dispatcher backup coverage runs five independent what-if scenarios against current resources without sending alerts.
