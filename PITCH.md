# LifeRoute | Singularity 2.0 · PS-01

## 75-second walkthrough

Open Guided demo. Use the default example and keep the simulation label visible.

**0–15 seconds · The problem**

“Imagine an ambulance in Dadar. The nearest hospital is four minutes away. It has no ICU bed in our simulation. How quickly can the crew reach a hospital that has everything they requested?”

**15–30 seconds · Show your assumptions**

“Here’s the direct trip to Parel. Here’s the same destination after a stop at Dadar and a second transfer. You can change the assumed delay yourself.” Drag the slider to zero. “Even when we remove the waiting time, the second trip still matters. This is a scenario comparison, not a measured outcome.”

**30–45 seconds · Explain the selection**

“Crews specify requirements. We exclude missing resources, stale or absent feeds, refusals and closed routes. We rank the remaining sites using travel time and readiness. The team receives the case reference, requirements and ETA.” Click Alert Parel Medical, then accept.

**45–65 seconds · Show the hardest moment**

“Halfway there, the monsoon closes the approach.” Choose Monsoon closure. “The dashed line starts where the ambulance is now. The crew sees the reason and the next verified option. Only the crew can change the destination.” Approve the reroute and simulate handover.

**65–75 seconds · Close**

“Each decision is recorded. To test whether this works beyond simulation, we would compare time to first capable facility, secondary transfers and false readiness reports in a supervised pilot.” Download the review.

## If judges ask for proof

- **What if a hospital has no feed?** Launch Demo as crew. Start a case and request a refresh from Worli Health. Switch to hospital, select the request and refresh. Show the changed ranking.
- **What if the backup also fails?** Show dispatcher backup coverage. Remove resources at other sites to expose a lack of verified options. These are independent scenarios, not probabilities.
- **How is privacy handled?** Show the family view. Explain that local role switching provides no access control. A pilot needs authenticated roles, restricted case access, minimal retention and a documented review of data handling.
- **How would it scale?** Demonstrate the synthetic JSON schema. Propose timestamped hospital feeds with manual fallback, city-specific routing and local cache reconciliation. Replace the illustrative travel and scoring constants with evaluated city-specific models before any operational consideration.
- **What is real?** The software and interactions work locally. All hospital records, response states, closures, travel assumptions and cases are synthetic. The optional OpenStreetMap tiles provide geography only.

## Round submission

The PS-01 brief calls for a PowerPoint in the official template. Use these points in the supplied slide order. Include the comparison and reroute screenshots, the input assumptions, a data-flow diagram and the pilot evaluation plan. Separate existing functionality from future integrations. Map access to SDG 3, infrastructure to SDG 9, urban mobility to SDG 11 and provider coordination to SDG 17.
