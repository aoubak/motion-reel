# Steps 5 and 6: Animation and render in Remotion

Use Remotion's own skills (installed with `npx remotion skills add`) for API
details. This file says how to build the user's approved storyboard.

## Composition

- One composition, id `Reel`, 1080x1920, 30 fps.
- `durationInFrames` = the voice-over length in seconds x 30, rounded up, plus
  the logo end card (about 45 frames, 1.5 s).
- Seconds to frames: `Math.round(seconds * 30)`.
- Voice: `<Audio src={staticFile('voice.wav')} />` (the user's file in
  `public/`). It is the timeline: never cut, speed up or move it.

## Frames

- One `<Sequence>` per storyboard frame, `from` = start frame,
  `durationInFrames` = end frame - start frame, taken from `timing.md`.
- Keep a shared layout: background full-bleed; progress bar and a small chapter
  label at the top; the HERO card; the KEYWORD; the subtitle box. Everything
  inside x 120-880, y 240-1300, nothing on the right below y 840.
- Draw HERO in code (shapes, icons, text) unless the user gave a picture or
  clip for it. Use the user's files unchanged (`<Img>`, `<OffthreadVideo>`).

## Motion on the spoken word

- Each MOTION starts on the frame of its word (word times from `timing.md`).
- Use `spring()` or `interpolate()` from that frame; keep moves short
  (6 to 15 frames) so they land with the word.
- Subtitles: the exact script words of the line, the current word highlighted
  from its start frame to the next word's start frame.

## Sound effects

- Only on key moments (a card appears, a tick, a cut). Never over important
  words.
- `<Audio src={staticFile('sfx/whoosh.wav')} volume={0.25} />` inside a
  `<Sequence>` at the moment. Always quieter than the voice.
- Use the user's own sound files from `public/sfx/` if there are any. If not,
  make simple ones (for example generate a short whoosh or click with ffmpeg)
  and tell the user which ones you made.
- No background music.

## Stills (check before the full render)

Render key frames as pictures and show them to the user:

```bash
npx remotion still Reel out/frame-09.png --frame=<frame number>
```

Fix what the user asks, one frame at a time, then continue.

## Render

```bash
npx remotion render Reel out/reel.mp4 --codec=h264
npx remotion render Reel out/reel-no-audio.mp4 --codec=h264 --muted
```

Then check both files (for example `npx remotion ffprobe out/reel.mp4`, or
`ffprobe`) and report: size 1080x1920, 30 fps, length in seconds, file size,
whether the audio is there. Say plainly anything you could not check. Remind
the user to watch it on their phone before posting.
