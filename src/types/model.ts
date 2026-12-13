export type Hospital = {
  id: number;
  name: string;
  lat: number;
  lng: number;
  time: number;
  beds: number;
  icu: number;
  items: string[];
  age: number | null;
};
export type State = {
  from?: [number, number];
  refresh?: number[];
  declined: number[];
  sites: Hospital[];
  category: string;
  needs: string[];
  target: number | null;
  status: "Pending" | "Acknowledged" | "Accepted" | "Declined";
  progress: number;
  done: boolean;
  scenario: number;
  affected: number;
  events: string[];
  ref: string;
};
export const resources = [
  "General bed",
  "ICU bed",
  "Cardiologist",
  "Trauma team",
  "Neurosurgeon",
  "Obstetrician",
  "Ventilator",
  "Blood bank",
];
