# Step 2: Timing from the voice-over

The voice decides when each frame starts and ends. Times come from measuring
the audio, never from guessing.

## 1. Measure the speaking parts

Run the pause detector from the Remotion project folder:

```bash
node <skill folder>/scripts/detect-pauses.mjs public/voice.wav
```

It prints JSON:

```json
{ "duration": 51.8, "noise": "-30dB", "min": 0.25,
  "segments": [ { "start": 0.12, "end": 2.15 }, { "start": 2.41, "end": 5.2 } ] }
```

Each segment is a stretch of speech between two pauses (seconds).

- Exit code 1 means it could not measure ("Cannot open", "ffmpeg was not
  found", "No speech found"). Tell the user what it said. Do not continue and do
  not make up times.
- Background noise hides pauses (too few segments): try `--noise -25dB`.
- A very quiet voice is cut into pieces (too many segments): try
  `--noise -40dB`.
- Short breaths split sentences: raise `--min` to `0.35`. Missed real pauses:
  lower it to `0.2`.

## 2. Match script lines to segments

Split the script into lines at sentence or phrase ends (. , ? ! and natural
breaks). Then walk through lines and segments in order:

- One line per segment: the line takes the segment's start and end.
- More segments than lines: a line spoken with a pause inside covers several
  segments in a row; join them. Use the length of the words to decide where
  the next line starts.
- Fewer segments than lines: two lines were spoken without a pause; split that
  segment between them in proportion to their number of characters, and mark
  both rows "estimate".
- The total must cover the speech: first line starts at the first segment,
  last line ends at the last segment.

Never stretch or move measured times to make the table look neat.

## 3. Word times (for MOTION and subtitles)

Inside a measured line, the time of each word is set in proportion to its
characters. This is close but not exact, so it is an estimate: say so once, and
ask the user to watch the motion words in Remotion Studio and tell you any that
are early or late. Fix those by hand from what they report.

## 4. Show the timing table

```text
| # | Start | End   | Words (exact script)                     | Note     |
|---|-------|-------|------------------------------------------|----------|
| 1 | 0.12  | 2.15  | Bal qiyaas adigoo kombiyuutarkaaga ...   |          |
| 2 | 2.41  | 5.20  | una sheegaya waxa aad rabto, ...         |          |
| 3 | 5.20  | 7.50  | ayaa soo bandhigtay Skydive,             | estimate |
```

Save it as `timing.md` in the project. The storyboard (step 3) uses these
lines; the animation (step 5) uses these times.
