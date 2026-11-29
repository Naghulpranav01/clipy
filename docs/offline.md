# Fully Offline Setup Guide

You can run Clipy Local completely offline — screen capture, on-device speech transcription, and local moment selection — without any data leaving your machine.

## 1. On-device transcription

Download the on-device speech model and speech engine once (requires internet only during this initial download):

```bash
clipy models download english-fast
clipy speech install
```

For non-English recordings, use the multilingual Whisper base model instead:

```bash
clipy models download multilingual
```

## 2. Offline moment selection (Rules or Ollama / LM Studio)

- **Rules only (zero LLM)**: uses click clusters, Flare highlights, pen annotations, and pointer rests. Leave `model` unset or `preset: "none"`.
- **Local LLM via Ollama or LM Studio**:
  - `ollama` preset (`http://127.0.0.1:11434/v1` from `PROVIDER_BASE_URLS.ollama`)
  - `lmstudio` preset (`http://127.0.0.1:1234/v1` from `PROVIDER_BASE_URLS.lmstudio`)
  - A `model` name is required for both presets (for example `"qwen2.5:7b"`).

## 3. Example `config.json` (`StoredConfig`)

Save to `~/.config/clipy-local/config.json` (macOS/Linux) or `%APPDATA%\clipy-local\config.json` (Windows):

```json
{
  "version": 1,
  "model": {
    "preset": "ollama",
    "model": "qwen2.5:7b"
  },
  "transcription": {
    "kind": "local",
    "localModel": "english-fast"
  }
}
```

Or for pure rules-only moment selection with zero LLM:

```json
{
  "version": 1,
  "model": {
    "preset": "none"
  },
  "transcription": {
    "kind": "local",
    "localModel": "english-fast"
  }
}
```

## 4. Confirm nothing leaves the machine

1. Run `clipy local status` to verify transcription is `local` and model preset is `none`, `ollama`, or `lmstudio` (`127.0.0.1`).
2. Disconnect Wi-Fi / disable network access.
3. Record or import a video with `clipy context import ./demo.mp4 --local --json` — it produces `recording.arec` and `frames/` with zero external network calls.
