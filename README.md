# Motion Reel

A Claude Code plugin by [AOUBAK](https://aoubak.com) for making vertical motion
reels (TikTok, Reels, Shorts) from your own voice-over.

Claude works in a fixed order and stops for you at the important points:

1. **Setup check**: Node.js, a Remotion project, a way to measure audio.
2. **Your rules**: colours, fonts, logo, audience, saved as `CLAUDE.md`.
3. **Timing**: measured from your voice-over (pauses found with ffmpeg), never guessed.
4. **Storyboard**: one frame per phrase: VOICE, KEYWORD, HERO, MOTION. Claude stops until you approve.
5. **Fix one frame**: only the frame you name changes.
6. **Animation** in [Remotion](https://www.remotion.dev): each movement starts on the spoken word. Claude shows stills first.
7. **Render**: MP4 1080x1920, 30 fps, with and without audio.

The full method is explained in the article
[Sidee baan muuqaallada motion-ka ugu sameeyaa Claude?](https://aoubak.com/blog/motion-video-claude)
(Somali).

## Install (Claude Code)

```text
/plugin marketplace add aoubak/motion-reel
/plugin install motion-reel@aoubak
```

Then ask Claude: "I want to make a motion reel from my voice-over." or run
`/motion-reel:motion-reel`.

Update later with:

```bash
claude plugin marketplace update aoubak
claude plugin update motion-reel@aoubak
```

## Claude chat

Download `motion-reel-claude-chat.zip` from the
[Releases](https://github.com/aoubak/motion-reel/releases) page and upload it as
a skill in Claude. In chat, Claude does the rules, timing (if it can open your
audio) and storyboard with you; the animation and render need Claude Code.

## Requirements

- Claude Code (the Claude desktop app has it, no terminal needed).
- Node.js 18 or newer: https://nodejs.org (LTS).
- Remotion: the skill creates the project for you.

## Rules the skill always follows

- 1080x1920, 30 fps; text inside x 120-880, y 240-1300; right side clear below
  y 840 (TikTok buttons).
- Motion built with code, never AI video generators. No background music.
- Never invents reviews, prices, numbers or promises.
- Subtitles match your script exactly. Timing is measured, or marked as an
  estimate.

## Af-Soomaali

Plugin-kan wuxuu Claude Code ka caawiyaa inaad codkaaga ka samayso muuqaal
motion ah oo toosan (TikTok, Reels, Shorts). Claude wuxuu raacaa isla habka
maqaalka: xeerarka, waqtiga laga cabbiro codka, storyboard aad ansixiso,
animation Remotion ah, iyo MP4.

Ku rakib Claude Code adiga oo qoraya labadan amar:

```text
/plugin marketplace add aoubak/motion-reel
/plugin install motion-reel@aoubak
```

Haddii aad bilow tahay, akhri qaybta "Haddii aad bilow tahay" ee maqaalka.

## Develop

```bash
npm test                      # pause detector tests (needs ffmpeg)
claude plugin validate . --strict
```

MIT licence. Example storyboard © AOUBAK; clips from third parties are not
included.
