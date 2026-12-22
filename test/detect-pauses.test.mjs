import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSilencedetect, parseDuration } from '../plugins/motion-reel/skills/motion-reel/scripts/detect-pauses.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const script = join(here, '../plugins/motion-reel/skills/motion-reel/scripts/detect-pauses.mjs');

const sample = `
Input #0, wav, from 'voice.wav':
  Duration: 00:00:03.00, bitrate: 705 kb/s
[silencedetect @ 0000020] silence_start: 1.00002
[silencedetect @ 0000020] silence_end: 1.5 | silence_duration: 0.49998
size=N/A time=00:00:03.00 bitrate=N/A speed= 500x
`;

test('parseDuration reads the Duration line', () => {
  assert.equal(parseDuration(sample), 3);
});

test('two speech segments around one pause', () => {
  assert.deepEqual(parseSilencedetect(sample, 3), [
    { start: 0, end: 1 },
    { start: 1.5, end: 3 },
  ]);
});

test('no silence lines -> one segment for the whole file', () => {
  assert.deepEqual(parseSilencedetect('Duration: 00:00:04.20, bitrate', 4.2), [{ start: 0, end: 4.2 }]);
});

test('leading and trailing silence are not speech', () => {
  const stderr = [
    '[silencedetect @ 1] silence_start: 0',
    '[silencedetect @ 1] silence_end: 0.8 | silence_duration: 0.8',
    '[silencedetect @ 1] silence_start: 2.4',
    '[silencedetect @ 1] silence_end: 3 | silence_duration: 0.6',
  ].join('\n');
  assert.deepEqual(parseSilencedetect(stderr, 3), [{ start: 0.8, end: 2.4 }]);
});

test('silence that runs to the end without silence_end', () => {
  const stderr = '[silencedetect @ 1] silence_start: 2.5\n';
  assert.deepEqual(parseSilencedetect(stderr, 3), [{ start: 0, end: 2.5 }]);
});

function makeAudio(dir, name, filter) {
  const out = join(dir, name);
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', filter, '-ar', '44100', '-ac', '1', out]);
  return out;
}

test('CLI measures real audio in a folder with a space', () => {
  const dir = mkdtempSync(join(tmpdir(), 'motion reel '));
  try {
    const file = makeAudio(
      dir,
      'my voice.wav',
      'sine=frequency=440:duration=1[a];anullsrc=r=44100:cl=mono,atrim=duration=0.6[b];sine=frequency=440:duration=1[c];[a][b][c]concat=n=3:v=0:a=1',
    );
    const res = spawnSync(process.execPath, [script, file], { encoding: 'utf8' });
    assert.equal(res.status, 0, res.stderr);
    const out = JSON.parse(res.stdout);
    assert.equal(out.segments.length, 2);
    assert.ok(Math.abs(out.segments[0].start - 0) <= 0.1);
    assert.ok(Math.abs(out.segments[0].end - 1) <= 0.1);
    assert.ok(Math.abs(out.segments[1].start - 1.6) <= 0.1);
    assert.ok(Math.abs(out.segments[1].end - 2.6) <= 0.1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI exits 1 with a clear message on pure silence', () => {
  const dir = mkdtempSync(join(tmpdir(), 'motion reel '));
  try {
    const file = makeAudio(dir, 'silent.wav', 'anullsrc=r=44100:cl=mono,atrim=duration=2');
    const res = spawnSync(process.execPath, [script, file], { encoding: 'utf8' });
    assert.equal(res.status, 1);
    assert.match(res.stderr, /no speech/i);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI falls back to the Remotion CLI ffmpeg when ffmpeg is not on PATH', () => {
  const dir = mkdtempSync(join(tmpdir(), 'remotion project '));
  try {
    const cli = join(dir, 'node_modules', '@remotion', 'cli');
    mkdirSync(cli, { recursive: true });
    writeFileSync(join(cli, 'package.json'), JSON.stringify({ name: '@remotion/cli', bin: { remotion: 'remotion-cli.js' } }));
    writeFileSync(
      join(cli, 'remotion-cli.js'),
      "if (process.argv[2] !== 'ffmpeg') process.exit(2);\n" +
        "process.stderr.write('  Duration: 00:00:03.00, bitrate: 1 kb/s\\n[silencedetect @ 1] silence_start: 1\\n[silencedetect @ 1] silence_end: 1.5 | silence_duration: 0.5\\n');\n",
    );
    const audio = join(dir, 'voice.wav');
    writeFileSync(audio, 'not really audio; the fake ffmpeg ignores it');
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => k.toUpperCase() !== 'PATH'));
    env.PATH = dirname(process.execPath);
    const res = spawnSync(process.execPath, [script, audio], { encoding: 'utf8', cwd: dir, env });
    assert.equal(res.status, 0, res.stderr);
    assert.deepEqual(JSON.parse(res.stdout).segments, [
      { start: 0, end: 1 },
      { start: 1.5, end: 3 },
    ]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI exits 1 when the file does not exist', () => {
  const res = spawnSync(process.execPath, [script, join(tmpdir(), 'nope', 'missing.wav')], { encoding: 'utf8' });
  assert.equal(res.status, 1);
  assert.match(res.stderr, /cannot open/i);
});
