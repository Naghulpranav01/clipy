# `@clipy/moments`

Picks the moments of a screen recording worth a screenshot (`LocalMomentPlan`).

## Rules vs. model

- **Rules alone** (`provider` omitted or `null`, offline, nothing leaves the machine):
  - Hold-to-highlight flares
  - Pen drawings / annotations
  - Click clusters and pointer rests from the interaction sidecar
- **With a model provider** (`provider` set):
  - Everything from rules, plus spoken cues from the transcript (such as `"this button"` or `"it breaks here"`) via an OpenAI-compatible chat completions endpoint.

## API

- `planMoments(input, options?)` — plans moments from `{ durationMs, transcript, interactions }`.
  - `options.provider`: `{ baseUrl, apiKey?, model }` (see `PROVIDER_BASE_URLS` and `DEFAULT_OPENROUTER_MODEL`).
  - `options.onModelFailure`: `"throw"` (default) or `"rules"` (falls back to rules alone and sets `modelFallback` using `describePlannerError`).
  - `options.signal`: optional `AbortSignal`.
- `boundInteractions(events)` — thins button/key/annotation events to `MAX_PLANNER_INTERACTIONS` (`8000`) while keeping every Control hold, annotation, and Control chord intact.
- `localMomentInput(...)`, `isTransientPlannerError(...)`, `LLMError`, `MODEL_ERROR`.
- `PROVIDER_BASE_URLS`: preset base URLs for `openrouter`, `openai`, `gemini`, `groq`, `deepseek`, `ollama`, and `lmstudio`.

## Generated files

Files under `src/generated/` are synced from upstream Clipy's shared planner and should be changed at their source rather than hand-edited here (`pnpm sync` updates them).

## Where your data goes

- **No provider (`rules`)**: everything stays on your machine; nothing is sent anywhere.
- **Configured provider (`rules+model`)**: sends the transcript text, click labels, and a bounded sample of pointer and key events to your configured `baseUrl`. No video frames or audio are ever sent.
