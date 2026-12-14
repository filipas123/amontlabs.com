// The site's projects, in order: wording, links and films. One source for every page and script that lists them.
// Only these appear on the site; scripts/update-projects-data.mjs and scripts/update-activity-data.mjs read the
// same repositories (their REPOS lists) and nothing else.
import data from "./projects.json";

export type Film = { id: string; ratio: string; dur: number; audio: boolean; full: string };
// the ladder, earliest first
export const STAGES = ["Prototype", "Preview", "Beta", "Released"] as const;
export type Stage = (typeof STAGES)[number];
// What a project is, for someone who has never heard of it: one sentence, then what it does. Hand-written and
// settled with the lab: the activity sync never rewrites it.
export type Pitch = { lead: string; points: string[] };
export type Item = {
  id: string;
  name: string;
  line: string;
  sub?: string;
  links: { kind: "site" | "github"; label: string; href: string }[];
  kind: "app" | "cli" | "web";
  platforms: ("macos" | "linux" | "windows")[];
  film?: Film;
  watch?: { label: string; dur: number; href: string }[]; // longer films on the project's own site
  stage: Stage; // how far along it is, one ladder for every project
  pitch: Pitch;
};

export const items: Item[] = [
  {
    id: "ravine",
    name: "Ravine",
    line: "Computers for agents, built on deterministic primitives.",
    sub: "Run your usual agents and tools with full access inside isolated macOS and Linux computers on your machines, with deterministic rules, an untamperable record, secrets and rewind outside.",
    links: [
      { kind: "site", label: "ravine.sh", href: "https://ravine.sh" },
      { kind: "github", label: "GitHub", href: "https://github.com/amontlabs/ravine" },
    ],
    kind: "app",
    platforms: ["macos", "linux"],
    film: { id: "ravine", ratio: "16 / 9", dur: 66, audio: true, full: "/media/ravine-full.mp4" },
    watch: [
      { label: "Product overview", dur: 160, href: "https://ravine.sh/?watch=overview#watch" },
      { label: "Technical overview", dur: 259, href: "https://ravine.sh/?watch=architecture#watch" },
    ],
    stage: "Preview",
    pitch: {
      lead: "Ravine runs your usual agents in isolated macOS and Linux computers, sitting outside their reach as a composable base.",
      points: [
        "Give agents full access and real desktops on your machines, keeping secrets off the computer",
        "Verify runs from an untamperable outside record, with exact rules on facts and precautions on guesses",
        "Rewind in one click, fork from checkpoints, share recipes and build isolated extensions",
      ],
    },
  },
  {
    id: "lcu",
    name: "LCU",
    line: "Codex computer use, outside Codex.",
    sub: "LCU brings the computer-use runtime of the Codex app to your own harness, without Codex authentication: desktop apps, and Chrome when enabled.",
    links: [
      { kind: "site", label: "lcu.amontlabs.com", href: "https://lcu.amontlabs.com" },
      { kind: "github", label: "GitHub", href: "https://github.com/amontlabs/lcu" },
    ],
    kind: "cli",
    platforms: ["macos", "linux", "windows"],
    film: { id: "lcu", ratio: "16 / 9", dur: 30, audio: true, full: "/media/lcu-full.mp4" },
    stage: "Released",
    pitch: {
      lead: "LCU gives any AI agent the computer use built into Codex, without the Codex app or its sign-in.",
      points: [
        "Read windows, click, type and take screenshots in desktop apps",
        "Approve or deny each app the first time an agent tries to use it",
        "Read and control Chrome tabs through the official extension",
      ],
    },
  },
];

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

// release, stars and forks, synced every two hours from GitHub (scripts/update-projects-data.mjs)
export type Stats = { version: string | null; releasedAt: string | null; stars: number; forks: number };
export const stats = (id: string) => (data as unknown as Record<string, Stats>)[id];
const year = new Date().getFullYear();
export const day = (iso: string) => {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    ...(d.getFullYear() !== year && { year: "numeric" }),
    timeZone: "Europe/Paris",
  }).format(d);
};
export const count = (n: number) =>
  n >= 1000 ? `${(Math.round(n / 100) / 10).toFixed(1).replace(/\.0$/, "")}k` : String(n);
export const KIND = { app: "App", cli: "CLI", web: "Website" } as const;
export const OS = { macos: "macOS", linux: "Linux", windows: "Windows" } as const;
