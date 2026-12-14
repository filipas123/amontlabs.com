// The site's projects, in order: the flagship first, then the rest. Wording, links and films. One source for every
// page and script that lists them.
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
  links: { kind: "site" | "github"; label: string; href: string }[];
  kind: "app" | "cli" | "web";
  platforms: ("macos" | "linux" | "windows")[];
  film?: Film;
  stage: Stage; // how far along it is, one ladder for every project
  pitch: Pitch;
};

export const items: Item[] = [
  {
    id: "ravine",
    name: "Ravine",
    line: "Computers for agents, built on deterministic primitives.",
    links: [
      { kind: "site", label: "ravine.sh", href: "https://ravine.sh" },
      { kind: "github", label: "GitHub", href: "https://github.com/amontlabs/ravine" },
    ],
    kind: "app",
    platforms: ["macos", "linux"],
    film: { id: "ravine", ratio: "16 / 9", dur: 69, audio: true, full: "/media/ravine-full.mp4" },
    stage: "Preview",
    pitch: {
      // the lead and three of the primitives, as the README and ravine.sh put them
      lead: "Give your agents full autonomy in isolated macOS and Linux computers you can rewind and fork, while Ravine controls traffic and secrets, keeps untamperable logs and lets you build any workflow on top.",
      points: [
        "Isolated macOS and Linux computers where agents get sudo and their own display",
        "Disk writes and network calls logged outside the computer as untamperable facts",
        "Secrets kept outside, rewind at any checkpoint, and forks into parallel runs",
      ],
    },
  },
  {
    id: "lcu",
    name: "LCU",
    line: "Codex computer use, decoupled from the app, for usage inside any harness.",
    links: [
      { kind: "site", label: "lcu.amontlabs.com", href: "https://lcu.amontlabs.com" },
      { kind: "github", label: "GitHub", href: "https://github.com/amontlabs/lcu" },
    ],
    kind: "cli",
    platforms: ["macos", "linux"], // Apple Silicon Macs, Linux ARM64 and x86-64; Windows 11 is only a candidate
    stage: "Released",
    pitch: {
      // as the README puts it
      lead: "LCU exposes Codex's original computer-use runtime to your harness without requiring Codex authentication; the ChatGPT desktop app supplies the runtime.",
      points: [
        "Read windows, click, type and take screenshots in desktop apps",
        "Read and control Chrome tabs through the official extension, with site approval",
        "Adapters for Pi, Codex CLI and Claude Code, and any other MCP client",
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
