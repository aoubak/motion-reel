# Step 3: Storyboard format

A storyboard is the plan of the video as a list of frames. One frame for each
voice-over phrase, cut on a natural pause. It is cheaper to fix one still frame
than a whole video, so the user approves the storyboard before any animation.

## Each frame has

| Field | Meaning |
|---|---|
| Time | start and end, from the timing table (seconds) |
| VOICE | the exact words spoken in this frame |
| KEYWORD | the big text: 2 to 4 words, at most 2 short lines |
| HERO | the main picture or card: what it shows and where it comes from (the user's file, a clip they own, or something drawn in code) |
| MOTION | what moves, and on which spoken word it starts |

## Rules for every frame

- Text and important pictures inside x 120-880, y 240-1300; right side clear
  below y 840 (TikTok buttons).
- One HERO per frame. The KEYWORD supports it, it does not repeat the whole
  sentence.
- The MOTION word must be a word in VOICE.
- If HERO needs a picture or clip the user has not given, say so in the frame
  ("missing: ..."). Do not invent one and do not use material they have no
  right to use.
- Numbers, prices and claims only if they are in the script; if a claim is
  someone else's, label it ("X says").
- The last frame is the logo, about 1.5 seconds.

## Write it like this

Save as `storyboard.md` in the project:

```text
FRAME 09 | 27.6 - 29.6 s
VOICE:   hawlo kala duwanna wuu kuu qaban karaa.
KEYWORD: Hawlo kala duwan.
HERO:    Four task tiles: email, calendar, drawing, game.
MOTION:  Tiles pop with ticks, one after another, starting on "hawlo".
```

Then **STOP** and ask: "Check every frame. Tell me the number of any frame to
change, or say the storyboard is approved."

If the user wants to see frames, render simple still mock-ups (see
`reference/remotion.md`, "Stills") instead of describing them again.
