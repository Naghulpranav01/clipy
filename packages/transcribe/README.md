# `@clipy/transcribe`

Turns a recording's speech into timestamped segments (`TranscribeResult`), with optional word timestamps, language detection, and SRT/VTT subtitle export.

## Usage

```ts
import { transcribe, downloadModel, modelStatus, toSrt, toVtt } from "@clipy/transcribe";

const result = await transcribe("recording.mp4", { kind: "local", model: "english-fast" });
console.log(result.segments, result.gaps);
console.log(toVtt(result.segments));
```

## `TranscriptionConfig` kinds

| Kind | Where audio goes | Notes |
|---|---|---|
| `none` | Nowhere (no extraction) | Returns one `TranscriptGap` over the whole file (`"transcription off"`). |
| `local` | Nowhere (on-device) | Runs a downloaded ONNX model (`"english-fast"` or `"multilingual"`) via sherpa-onnx. |
| `openai-compatible` | Configured `baseUrl` | OpenAI / Groq / self-hosted Whisper endpoints (chunks large audio automatically). |
| `deepgram` | Deepgram API | `/v1/listen` with utterances or word grouping. |
| `assemblyai` | AssemblyAI API | Uploads audio, submits transcript job, polls until completion. |
| `elevenlabs` | ElevenLabs API | Scribe `/v1/speech-to-text` with word timestamps. |
| `gemini` | Google Gemini API | `generateContent` with inline audio and timestamp validation. |
| `revai` | Rev AI API | Async job submission and polling. |

## Local models

- `LOCAL_MODELS`: `"english-fast"` (Parakeet TDT-CTC 110M, English, ~104 MB) and `"multilingual"` (Whisper base, ~161 MB).
- `modelStatus(model, modelDir?)`: checks whether the verified model is installed in `defaultModelDir()` (or `modelDir`).
- `downloadModel(model, options?)`: downloads and SHA-256 verifies the model into place.

## Gaps & ffmpeg

- `gaps` (`TranscriptGap[]`): stretches of the recording with no transcript and why (e.g. `"transcription off"`, `"no audio track"`, or a failed chunk).
- Requires `ffmpeg` (and `ffprobe`) on `PATH`, or pointed to by `CLIPY_FFMPEG`.
- Helpers exported from `@clipy/transcribe`: `extractAudio`, `NoAudioTrackError`, `ModelNotInstalledError`, `ProviderError`, `ChecksumError`, `DownloadTooLargeError`, `toSrt`, `toVtt`.
