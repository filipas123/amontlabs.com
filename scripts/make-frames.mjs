#!/usr/bin/env node
// Stills for the storyboard prototype: frames cut from the projects' own films (`public/media/*-full.mp4`) at the
// moments listed in `src/data/frames.json`, written as WebP 720w to `public/media/frames/<id>-<seconds>.webp`.
// ffmpeg decodes, sharp encodes (this ffmpeg has no libwebp).   node scripts/make-frames.mjs
// A film's poster (what its card shows before the film plays) is cut the same way, at one chosen moment, to
// `public/media/<id>-1280.webp` and `<id>-640.webp`:   node scripts/make-frames.mjs --poster ravine 26
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import sharp from "sharp";

const frame = (id, t) =>
  execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-ss",
      String(t),
      "-i",
      `public/media/${id}-full.mp4`,
      "-frames:v",
      "1",
      "-f",
      "image2pipe",
      "-vcodec",
      "png",
      "-",
    ],
    { maxBuffer: 64 << 20 },
  );
const write = async (png, width, quality, out) => {
  const info = await sharp(png).resize({ width }).webp({ quality }).toFile(out);
  console.log(out, `${info.width}x${info.height}`, `${(info.size / 1024).toFixed(1)} kB`);
};

const poster = process.argv.indexOf("--poster");
if (poster > 0) {
  const [id, t] = process.argv.slice(poster + 1);
  const png = frame(id, t);
  for (const width of [1280, 640]) await write(png, width, 74, `public/media/${id}-${width}.webp`);
} else {
  const frames = JSON.parse(readFileSync("src/data/frames.json", "utf8"));
  mkdirSync("public/media/frames", { recursive: true });
  for (const [id, times] of Object.entries(frames))
    for (const t of times) await write(frame(id, t), 720, 72, `public/media/frames/${id}-${t}.webp`);
}
