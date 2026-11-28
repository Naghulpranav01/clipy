# Architecture: How a Recording Becomes an AREC

Clipy Local turns a screen recording (or video file) into an agent-readable `recording.arec` bundle entirely on your machine.

## Pipeline Overview

```text
  Screen + Mic + Pointer Sidecar (@clipy/capture)
         │
         ▼
  Audio Extraction & Silence Chunking (@clipy/transcribe)
         │  16 kHz mono PCM WAV -> on-device (Parakeet / Whisper) or configured API
         ▼
  Timestamped Transcript + Gaps
         │
         ▼
  Moment Selection (@clipy/moments)
         │  1. Rules (offline): Control-hold flares, pen strokes, clicks, pointer rests
         │  2. Spoken cues (optional LLM): matches phrases like "this button"
         ▼
  Frame Extraction (ffmpeg)
         │
         ▼
  recording.arec + frames/
```

## How Moment Selection Works

1. **Interaction bounding (`boundInteractions`):** Long captures are thinned to `MAX_PLANNER_INTERACTIONS` (8,000) while preserving every Control-hold flare, chord (`key_down`/`key_up` pair), annotation, and evenly sampled clicks/scrolls/pointer moves.
2. **Rule detectors (`packages/moments/src/generated/`):**
   - **Flare:** Holding `Control` highlights an area; the frame is taken just before release where the pointer rests.
   - **Annotations:** Pen/drawing strokes active on screen.
   - **Clicks & pointer rests:** Clustered clicks and dwell points weighted by UI element labels when available.
3. **Optional model fusion:** When a model provider is configured via `@clipy/local-config`, `chatJSON` finds spoken cues in the transcript and merges them with rule moments without overlapping timestamps.
