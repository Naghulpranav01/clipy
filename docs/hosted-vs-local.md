# Hosted Clipy vs. Clipy Local

Both hosted Clipy and Clipy Local turn a screen recording into an **AREC** (`recording.arec`) that an AI coding agent can inspect, but they optimize for different workflows.

## Side-by-side comparison

| Aspect | Hosted Clipy (`clipy.online`) | Clipy Local (this repository) |
|---|---|---|
| **Where video lives** | Private cloud library with shareable `clipy.online/video/...` links | On your computer only (`recording.mp4` + `recording.arec`) |
| **Account & login** | Clipy account required for upload and sharing | No account, no login |
| **Speech transcription** | Managed server-side | Apple Speech (macOS), on-device ONNX (Windows/Linux/CLI), or your own API key |
| **Moment selection** | Hosted planner | Deterministic gesture rules (`none`) or your own OpenAI-compatible / Ollama / DeepSeek key |
| **Agent workflow** | Paste share URL or `clipy context import <url>` | Paste local `recording.arec` path directly into Claude Code, Codex, Cursor, or Gemini CLI |
| **Best for** | Sharing bug reports with teammates, mobile/web links, zero local setup | Sensitive/offline codebases, local-first workflows, custom LLM/STT providers |

## Summary

If you want one-click shareable links across a team, use hosted [Clipy](https://clipy.online). If you want recordings, audio, and screenshots to stay on your machine under your own keys (or completely offline), use **Clipy Local**.
