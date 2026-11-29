# Clipy Watch (Gemini CLI Extension)

Watch a YouTube video, a Loom share link, or a local video file inside Gemini CLI using the Clipy CLI (`@clipy/cli`) and AREC (`recording.arec`).

## Install

```bash
gemini extensions install https://github.com/Naghulpranav01/clipy --path plugins/gemini-watch
```

Or from a local clone:

```bash
gemini extensions install ./plugins/gemini-watch
```

## Usage

```text
/watch https://www.youtube.com/watch?v=... what changed in the demo?
/watch ./demo.mp4 summarize the steps
```

If `clipy` is not installed globally, the extension falls back to `npx -y @clipy/cli@0.21.0` (matching the pinned version across all plugins).
