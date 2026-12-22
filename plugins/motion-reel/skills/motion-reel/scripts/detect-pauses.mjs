#!/usr/bin/env node
// Measure where the speaking parts of a voice-over are, using ffmpeg's
// silencedetect filter. Prints JSON: {"duration": n, "segments": [{start, end}]}.
//
// Usage: node detect-pauses.mjs <audio file> [--noise -30dB] [--min 0.25]
//   --noise  quieter than this counts as silence (default -30dB)
//   --min    shortest pause in seconds that counts (default 0.25)
//
// Uses `ffmpeg` on PATH; inside a Remotion project it falls back to
// the Remotion CLI's own ffmpeg (`remotion ffmpeg`). Never guesses: if it cannot measure, it exits 1.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const round = (n) => Math.round(n * 100) / 100;

/** Read the total length (seconds) from ffmpeg's "Duration: hh:mm:ss.xx" line. */
export function parseDuration(stderr) {
  const m = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(stderr);
  if (!m) return null;
  return round(Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]));
}

/** Turn silencedetect output into the speaking segments between the silences. */
export function parseSilencedetect(stderr, duration) {
  const silences = [];
  let open = null;
  for (const line of stderr.split(/\r?\n/)) {
    const s = /silence_start:\s*(-?[\d.]+)/.exec(line);
    if (s) open = Math.max(0, Number(s[1]));
    const e = /silence_end:\s*([\d.]+)/.exec(line);
    if (e) {
      silences.push([open ?? 0, Number(e[1])]);
      open = null;
    }
  }
  if (open !== null) silences.push([open, duration]);

  const segments = [];
  let cursor = 0;
  for (const [start, end] of silences) {
    if (start - cursor > 0.01) segments.push({ start: round(cursor), end: round(start) });
    cursor = Math.max(cursor, end);
  }
  if (duration - cursor > 0.01) segments.push({ start: round(cursor), end: round(duration) });
  return segments;
}

/** Path of the Remotion CLI script in the current project, or null. */
function findRemotionCli(cwd) {
  try {
    const require = createRequire(join(cwd, 'package.json'));
    const pkgPath = require.resolve('@remotion/cli/package.json');
    const { bin } = JSON.parse(readFileSync(pkgPath, 'utf8'));
    const rel = typeof bin === 'string' ? bin : bin?.remotion;
    return rel ? join(dirname(pkgPath), rel) : null;
  } catch {
    return null;
  }
}

function runFfmpeg(args) {
  const tries = [['ffmpeg', args]];
  // Remotion ships ffmpeg: `remotion ffmpeg ...`. Run its CLI file with node
  // directly (no shell), so it works on Windows and with spaces in paths.
  const cli = findRemotionCli(process.cwd());
  if (cli) tries.push([process.execPath, [cli, 'ffmpeg', ...args]]);
  for (const [cmd, a] of tries) {
    const res = spawnSync(cmd, a, { encoding: 'utf8', shell: false, windowsHide: true });
    if (!res.error) return res;
  }
  return null;
}

function main(argv) {
  const file = argv[0];
  const opt = (name, fallback) => {
    const i = argv.indexOf(name);
    return i > -1 && argv[i + 1] ? argv[i + 1] : fallback;
  };
  const noise = opt('--noise', '-30dB');
  const min = opt('--min', '0.25');

  if (!file || !existsSync(file)) {
    console.error(`Cannot open the audio file: ${file ?? '(none given)'}. Check the path. No timing was made.`);
    return 1;
  }
  const res = runFfmpeg(['-hide_banner', '-nostats', '-i', file, '-af', `silencedetect=noise=${noise}:d=${min}`, '-f', 'null', '-']);
  if (!res) {
    console.error('Cannot measure the audio: ffmpeg was not found. Install ffmpeg, or run this inside a Remotion project (it ships `npx remotion ffmpeg`). No timing was made.');
    return 1;
  }
  const duration = parseDuration(res.stderr);
  if (res.status !== 0 || duration === null) {
    console.error(`Cannot open the audio file with ffmpeg: ${file}. No timing was made.\n${res.stderr.split('\n').slice(-5).join('\n')}`);
    return 1;
  }
  const segments = parseSilencedetect(res.stderr, duration);
  if (segments.length === 0) {
    console.error('No speech found: the whole file is quieter than the silence level. Check the recording, or try --noise -40dB. No timing was made.');
    return 1;
  }
  console.log(JSON.stringify({ duration, noise, min: Number(min), segments }, null, 2));
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = main(process.argv.slice(2));
}
