# Dream Machine

A phone app for sleep, meditation and lucid dreaming, inspired by the reactive-music phone apps of the early 2010s.
It runs in the browser, installs to the home screen and works with no internet after the first visit.

## What it does

- **Meditate**: a breathing orb (slow and even, box, or 4-7-8), with bells at the start and end.
- **Sleep**: the sound slows and fades out over 30, 60 or 90 minutes, or plays all night.
- **Lucid**: wake-back-to-bed support. After a delay, soft chimes play every few minutes as a cue that you are dreaming.
- **Dreams**: five sound scenes. Some open only at certain hours or after you finish 3 sessions.
- **Mixer**: rain, ocean, wind, low hum, deep horn, pad, chimes and binaural beats, plus two slots for your own audio files, with slow-down and haze.
- **Room (microphone)**: eight live effects that turn the sounds around you into the dream (Echoes, Slow motion, Deep time, Choir, Shimmer, Rewind, Freeze, Pulse), built on a granular AudioWorklet (`room-worklet.js`); each dream picks its own effect. Sudden sounds ring chimes, the room's loudness swells the music, Meditate can follow your breathing, Lucid cues wait for stillness, and a quiet room or a steady hum unlocks hidden dreams. Nothing is recorded or stored.
- **Sections and moods**: a long track with a known section map gets a list of sections, each labelled with a mood (Still, Weightless, Deep current, Drifting, Letting go, Rising, Soaring, Restless) worked out from its loudness, brightness, bass and movement. Tap one to jump there, or let each mode start at a section that suits it. Maps hold only times and mood words.
- **Your own tracks**: files you load are saved only on your device (in the browser's IndexedDB storage), never uploaded, so they work offline. Long tracks play straight through and resume where you left off; short ones can loop into the mix.

Rain, ocean waves, crickets and campfire are real recordings under free licenses (see [CREDITS.md](CREDITS.md)). Everything else (thunder, wind, hum, horn, pads, chimes, binaural beats) is synthesized in code. No AI.

## Lock-screen mode

Phones stop sounds that a web page generates live once the screen locks, but they keep playing a normal audio track.
With **Keep playing when the screen locks** on, the app renders the whole session (fades, bells and lucid cues included) with an `OfflineAudioContext`, encodes it to MP3 with lamejs, and plays it through an `<audio>` element with lock-screen controls. A straight-through track of your own plays beside it in a second `<audio>` element, slowed but without haze, because effects need live Web Audio, which phones pause when locked.

## Install on iPhone

1. Open the site in Safari.
2. Tap Share, then **Add to Home Screen**.
3. Open it once while online. After that it works offline.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The whole app: markup, styles and script |
| `sw.js` | Service worker that caches the app for offline use. Bump `VERSION` when you change any file |
| `manifest.webmanifest` | Home-screen app settings |
| `vendor/lame.min.js` | [lamejs](https://github.com/zhuker/lamejs) MP3 encoder (LGPL, see `vendor/LICENSE-lamejs`) |
| `fonts/` | Cormorant Garamond and Inter, Latin subsets (SIL Open Font License) |
| `icons/` | App icons |

## Run locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. The service worker needs `http://localhost` or `https://`; it does not run from `file://`.

## Privacy and safety

- The only audio in this repo is the four freely licensed ambient recordings in `sounds/` (see CREDITS.md). `.gitignore` blocks every other audio, video and archive file so nothing else can be committed by accident.
- Files you load stay on your device and are never uploaded.
- The app makes no requests to other sites: fonts and the encoder are bundled, and a Content-Security-Policy limits it to its own files.
