# 26:03:26 — Noura & Night

A mobile-first interactive story hosted on GitHub Pages.

## Upload
Upload every file in this folder to the **root** of the `n-n` repository:
- `index.html`
- `styles.css`
- `app.js`
- `memory-01.webp` through `memory-05.webp`
- `memory-video-01.mp4` through `memory-video-03.mp4`

Keep the media filenames exactly as shown. They are intentionally in the repository root to match the current GitHub repository layout.

## Features
- Three collectible clues unlock the story world.
- Story-style chapter navigation and local progress resume (`localStorage`).
- Photo gallery and three videos.
- Open When letters, constellation messages, surprise reveal.
- Two mini-games, anniversary countdown, responsive motion design.
- Manual music control placeholder.

## Music
The manual music button is wired, but no audio asset was supplied. To add music, put a legally usable audio file in the repository root and set `audio.src = 'your-file.mp3'` in `app.js`.

## Notes
- Progress is saved on the same browser/device only.
- The secret ending unlocks after the three clues are found.
- GitHub Pages is static hosting; shared cross-device progress requires a backend.
