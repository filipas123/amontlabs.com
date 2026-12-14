// What the site derives from the films themselves: the colour at each film's edge (the ground a film sits on until
// its first frame, and around it if it is ever letterboxed) and the stills cut by scripts/make-frames.mjs.
import frames from "./frames.json";

export const ground: Record<string, string> = {
  ravine: "#0a0c0e",
  lcu: "#04060a",
};
export const stills = (id: string) =>
  ((frames as Record<string, number[]>)[id] ?? []).map((t) => ({ t, src: `/media/frames/${id}-${t}.webp` }));
