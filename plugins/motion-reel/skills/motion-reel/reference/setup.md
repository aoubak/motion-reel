# Step 0: Setup check

Check each item. If one is missing, help the user fix it, one step at a time,
and wait for them to say it worked before the next step. If they send a
screenshot or an error, explain it in simple words.

## 1. Node.js 18 or newer

Run `node -v`.

- Prints `v18` or higher: fine.
- Not found or older: the user must install Node.js (the LTS version) from
  https://nodejs.org. You cannot install it for them.
  - Windows: download the "LTS" Windows installer, run it, keep the defaults.
    Or in a terminal: `winget install OpenJS.NodeJS.LTS`.
  - Mac: download the "LTS" macOS installer and run it.
  - Afterwards they must close and reopen Claude Code (or the terminal) so the
    new `node` is found. Then run `node -v` again.

## 2. A Remotion project

Look for a `package.json` that lists `remotion` in the current folder.

- Found: fine. Use it.
- Not found: ask where to create it (default: a new folder `my-video`), then
  run, as documented at https://www.remotion.dev/docs/ai/claude-code :

  ```bash
  npx create-video@latest --yes --blank my-video
  cd my-video
  npx remotion skills add
  ```

  `npx remotion skills add` installs Remotion's own skills; use them alongside
  this one.

- Remotion Studio lets the user watch the video while you build it. Start it
  with `npm run dev` (in the background if you can) and tell the user to open
  the address it prints and keep it open.

## 3. A way to measure audio

`scripts/detect-pauses.mjs` needs ffmpeg. It uses `ffmpeg` if it is installed,
otherwise the ffmpeg that comes with the Remotion project, so inside a Remotion
project nothing extra is needed. Check with:

```bash
node <skill folder>/scripts/detect-pauses.mjs <some audio file>
```

If it prints "ffmpeg was not found", run it from inside the Remotion project
folder. If it still fails, tell the user, and do not continue to timing.

## 4. The user's files

Ask the user to put these in the project's `public/` folder:

- the voice-over (WAV or MP3; a quiet room, little background noise),
- the script as a text file, exactly as spoken,
- the logo and any pictures or clips they have the right to use,
- optional: their own sound effects.
