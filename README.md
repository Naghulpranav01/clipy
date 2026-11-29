<p align="center">
	<img width="150" height="150" src=".github/assets/clipy-logo.png" alt="Clipy logo">
</p>

<h1 align="center">Clipy</h1>

<p align="center">
	The open-source, AI-native screen recorder. Let your AI agents watch any video and see your screen.
</p>

<p align="center">
	<a href="#give-your-ai-agent-eyes-in-30-seconds">Quick start</a>
	 |
	<a href="https://clipy.online/docs/clipy-local">Clipy Local docs</a>
	 |
	<a href="https://arecformat.org/spec">AREC format</a>
	 |
	<a href="https://github.com/clipy-recorder/clipy/discussions">Discussions</a>
	 |
	<a href="CONTRIBUTING.md">Contribute</a>
	 |
	<a href="https://clipy.online">Website</a>
</p>

<p align="center">
	<a href="https://www.npmjs.com/package/@clipy/cli"><img src="https://img.shields.io/npm/v/@clipy/cli?label=%40clipy%2Fcli" alt="npm"></a>
	<a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="License: Apache-2.0"></a>
	<a href="https://github.com/clipy-recorder/clipy/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22"><img src="https://img.shields.io/github/issues/clipy-recorder/clipy/good%20first%20issue?label=good%20first%20issues&color=7057ff" alt="Good first issues"></a>
	<a href="https://github.com/clipy-recorder/clipy/discussions"><img src="https://img.shields.io/github/discussions/clipy-recorder/clipy?label=discussions" alt="Discussions"></a>
</p>

<p align="center">
	<a href="https://x.com/clipysupport">X</a>
	 |
	<a href="https://www.linkedin.com/company/clipyonline/">LinkedIn</a>
	 |
	<a href="https://www.producthunt.com/products/clipy-2">Product Hunt</a>
	 |
	<a href="https://www.facebook.com/people/Clipy/61571411081419/">Facebook</a>
</p>

<p align="center">
	<a href="https://chromewebstore.google.com/detail/clipy-screen-recorder-for/kpoeghpnpjdaglohmnemgkljahinendl"><img src=".github/assets/add-to-chrome.svg" width="400" alt="Add Clipy to Chrome, free to start"></a>
</p>

<p align="center">
	<b>Highly recommended: start with the Chrome extension.</b><br>
	It is the quickest way to get a feel for Clipy. Record a bug, share the link, and see how your team and your AI agent act on it. Free to start.
</p>

## Give your AI agent eyes in 30 seconds

In Claude Code:

```text
/plugin marketplace add clipy-recorder/clipy
/plugin install watch@clipy
```

Then hand it any video and ask:

```text
/watch https://www.youtube.com/watch?v=<id> what are the setup steps?
/watch https://www.loom.com/share/<id> list every bug the speaker points out
/watch ./demo.mov summarize this
```

No account and no login. YouTube captions and Loom transcripts are fetched on
your machine, and a video file is transcribed on your machine. Claude answers
with the timestamps behind each claim, so you can check them in seconds.
Details in [plugins/watch](plugins/watch/README.md).

### Show Claude your screen

```text
/plugin install clipy-record@clipy   # a Record with Clipy button above the prompt
/plugin install record@clipy         # the /record command
```

Press **Record with Clipy**, show Claude the bug, the design or the flow while
you talk it through, then press **Stop and send**. Claude gets what you said,
what you clicked and a screenshot of each moment that matters, and gets to
work. No prompt to write, no screenshots to paste.

The button records through **Clipy Local**, the desktop app in this
repository ([build it](#build-the-desktop-app), no account needed), or
through the [Clipy app](https://clipy.online/download) for Mac and Windows,
where `npx @clipy/cli@latest setup claude` sets everything up in one line.
Details in [plugins/clipy-record](plugins/clipy-record/README.md) and
[plugins/record](plugins/record/README.md).

<a href="https://clipy.online/video/jq4rktjwisp4"><img src=".github/assets/claude-setup-video.jpg" alt="Play the 90-second film: set up Clipy for Claude Code, then show Claude your screen with /record or the Record with Clipy button"></a>

### Codex, Cursor and any other agent

```bash
npm i -g @clipy/cli
clipy agents install codex        # or: cursor, claude
clipy context import "https://www.youtube.com/watch?v=<id>"
```

The last line writes a folder with `recording.arec`. Hand that file to any
agent that reads files, or attach it in ChatGPT, Claude or Gemini.

## How it works

```text
 video file, YouTube or Loom link, or your screen
        |
        v
 transcript      on your machine: Apple speech on macOS, Parakeet or Whisper
        |        elsewhere, or YouTube and Loom captions
        v
 key moments     rules on your machine: highlights, drawings, clicks, pointer
        |        rests; add a model (Ollama, LM Studio or your own key) for
        |        spoken cues like "this button" or "it breaks here"
        v
 frames          one screenshot per moment, extracted with ffmpeg
        |
        v
 recording.arec  plain Markdown your agent reads: transcript, moments,
                 screenshots and timestamps
```

[AREC](https://arecformat.org/spec) is an open format, version 1.4, with a
public-domain (CC0) spec and an MIT validator, so any tool can write it and
any agent can read it.

## What Clipy is

<img src=".github/assets/bug-recording.png" alt="Clipy recording a checkout bug in Chrome, with the camera bubble and drawing tools">

Clipy is the AI-native screen recorder. Record your screen, camera and voice,
and Clipy turns the take into something both people and AI agents can use: a
share link anyone can watch with no signup, plus the transcript, summary, key
moments and a screenshot of each moment, ready for Claude, ChatGPT, Codex,
Cursor or any other agent to read.

Use Clipy for bug reports, product reviews, sales demos, support and
onboarding walkthroughs, design feedback, async standups and any moment where
showing is faster than writing it down.

## Watch: Clipy open source in 90 seconds

<a href="https://clipy.online/video/f8lshuommnk5"><img src=".github/assets/oss-guide-video.jpg" alt="Play the 90-second guide to open-source Clipy: install the CLI, record locally, AREC, hand it to your AI agent, /watch any video"></a>

Install the CLI, record on your own machine, turn every take into an AREC,
hand it to Claude Code, Codex or Cursor, and let any AI agent watch a YouTube
link, a Loom link or a video file.
[Watch it on Clipy](https://clipy.online/video/f8lshuommnk5), or give your
agent the [agent-readable version](https://clipy.online/video/f8lshuommnk5.arec).

## Why Clipy

- **Show, don't type.** Record a tab, a window or the whole screen, talk it
  through, and draw on the page while you do.
- **Your agent watches too.** Every recording becomes an
  [AREC](https://arecformat.org/spec), an open plain-text format with the
  transcript, clicks, key moments and screenshots. Paste the link or the file
  path into Claude Code, Codex or Cursor and it knows what you showed it.
- **Share in seconds.** Clipy uploads while you record, so the link is ready
  when you stop. Viewers watch without an account.
- **Runs on your machine.** The desktop app and the CLI in this repository
  build the AREC locally, with on-device transcription. Pick a model running
  on your own computer and nothing leaves it.
- **Everywhere you record.** macOS, Windows, Linux (CLI), Chrome, iPhone and
  Android.
- **Bring any video.** Hand your agent a YouTube link, a Loom link or a video
  file and it gets the same agent-readable context.

## Screenshots

| Hand off to your AI agent | Share the link instantly |
| --- | --- |
| <img src=".github/assets/agent-handoff.png" alt="A Clipy recording with the hand off to your AI agent panel"> | <img src=".github/assets/share-link.png" alt="The Clipy extension with the share link copied after stopping"> |
| **Draw on the page while you talk** | **Start from any tab in one click** |
| <img src=".github/assets/draw-on-page.png" alt="Drawing on a web page during a Clipy recording"> | <img src=".github/assets/start-recording.png" alt="Starting a Clipy recording from the current tab with camera and mic"> |

## Get Clipy

| App | Get it |
| --- | --- |
| Desktop app for macOS and Windows | [clipy.online/download](https://clipy.online/download), or build it from this repository (below) |
| Chrome extension | [Chrome Web Store](https://chromewebstore.google.com/detail/clipy-screen-recorder-for/kpoeghpnpjdaglohmnemgkljahinendl) |
| iPhone, iPad and Android | [clipy.online/download](https://clipy.online/download) |
| Command line (macOS, Windows, Linux) | `npm i -g @clipy/cli` |
| In the browser, nothing to install | [clipy.online](https://clipy.online) |

The full product docs live at [clipy.online/docs](https://clipy.online/docs).

## Record with the Clipy app

1. Download Clipy from [clipy.online/download](https://clipy.online/download)
   or add the [Chrome extension](https://chromewebstore.google.com/detail/clipy-screen-recorder-for/kpoeghpnpjdaglohmnemgkljahinendl).
2. Pick a tab, window or screen, and turn the camera and mic on or off.
3. Record and talk. Draw on the page, or hold Control in the desktop app to
   highlight what you mean.
4. Stop. The link is already copied.
5. Send it to a person, or paste it into your AI agent.

## Try Clipy and help shape it

We build Clipy with the people who use it. Tell us how the Chrome extension,
the iPhone and Android apps, the web app and the desktop app work for you.

1. Get the [Chrome extension](https://chromewebstore.google.com/detail/clipy-screen-recorder-for/kpoeghpnpjdaglohmnemgkljahinendl), or the apps from
   [clipy.online/download](https://clipy.online/download).
2. Use it for something real: a bug report, a demo, a walkthrough for a
   teammate.
3. When something does not work the way you expected, record it with Clipy
   and [send an app report](https://github.com/clipy-recorder/clipy/issues/new?template=app_bug_report.yml) with the share link. Ideas go in a
   [feature request](https://github.com/clipy-recorder/clipy/issues/new?template=feature_request.yml)
   or in [Discussions](https://github.com/clipy-recorder/clipy/discussions).

We read every report. Reports we reproduce get the `confirmed` label, and we
credit the person who sent it when the change ships.

## Self-hosting

Everything in this repository runs on hardware you own. There is no server to
stand up: recordings, transcripts, screenshots and the AREC stay in a folder
on your machine, and your agent reads them from disk.

The fastest way to run it is the CLI with `--local`:

```bash
npm i -g @clipy/cli
clipy models download english-fast          # on-device speech, one-time download
clipy speech install                        # the engine that runs it (about 35 MB)
clipy record --local --max 120              # press Enter or Ctrl-C to stop
```

The last line prints the path of `recording.arec`. Give that path to your
agent. `clipy context import demo.mov --local` does the same for a video file,
and `clipy local status` shows your settings.

To let a model pick spoken moments too ("this button", "it breaks here"), point
Clipy at a model you run yourself:

```bash
export CLIPY_MODEL_PROVIDER=ollama          # or: lmstudio, custom
export CLIPY_MODEL=<model you pulled>
clipy record --local
```

Hosted providers work the same way (`openrouter`, `openai`, `gemini`, `groq`)
with `CLIPY_MODEL_API_KEY`, or save the choice with
`clipy local setup --model-provider ...`.

### Deployment options

| Method | Best for |
| --- | --- |
| Desktop app built from `desktop/` | A menu-bar app on macOS or a tray app on Windows that records your screen, camera and voice |
| CLI with `--local` | macOS, Windows and Linux, scripts and agents |
| `clipy record --local --url <page>` | CI and servers: record a web page headlessly and keep the AREC as a build artifact |

### Build the desktop app

`desktop/` is the Clipy desktop app for macOS and Windows, built with Tauri 2
(Rust) and React. You need Rust 1.88 or newer, Node.js 20.19 or newer and
pnpm.

```bash
cd desktop
pnpm install --frozen-lockfile
pnpm tauri:icon         # once: generates the app icons
pnpm setup:native-deps  # macOS, once: downloads the FFmpeg framework
pnpm tauri:dev          # run it
pnpm tauri:build        # build the app bundle or installer
```

Windows needs FFmpeg 7 shared libraries; the full steps are in
[desktop/README.md](desktop/README.md).

## Drive it from an agent

On macOS, an agent can record through the desktop app with the CLI. Keep the
app running, then:

```bash
clipy sources --local --source mac-screen                  # displays and windows the app can see
clipy record --local --source mac-screen --for 60          # one take, up to 60 seconds
clipy record --local --source mac-screen --window "Safari" --for 30
```

For a take the agent starts, drives and stops itself:

```bash
clipy session start --local --source mac-screen
clipy mark "Opened the settings page"
clipy session stop --local                                 # waits for the app to finish
```

Each command ends by printing the path of the take's `recording.arec`, which
the agent then reads. `--json` prints the result as JSON instead. The first
take an agent starts asks for your consent in the app.

## What is in this repository

| Path | What it does |
| --- | --- |
| `desktop/` | The Clipy desktop app for macOS and Windows. |
| `packages/moments` | Picks the moments worth a screenshot. Rules on your machine find highlights, drawings, clicks and pauses; with a model it also finds what you pointed at while talking. |
| `packages/config` | Settings: which model picks spoken moments and how recordings are transcribed, from a config file and env vars. |
| `packages/capture` | Records the screen with ffmpeg on macOS, Windows and Linux, with a pointer and click sidecar where the OS allows it. |
| `packages/transcribe` | Turns speech into timestamped segments: downloadable on-device models, or your own key for OpenAI, Groq, Deepgram, AssemblyAI, ElevenLabs or Gemini. |
| `plugins/watch` | The Claude Code plugin that lets an agent watch any video. |
| `plugins/record` | The Claude Code plugin that records your Mac or Windows screen so you can show an agent what you mean. |
| `plugins/clipy-record` | The Record with Clipy button above the prompt in Claude Code. |

## Where your data goes

Moment selection works with no key at all. To add spoken cues, point it at any
OpenAI-compatible endpoint: OpenRouter, OpenAI, Google Gemini, Groq, or a model
running on your machine with Ollama or LM Studio.

| Choice | What leaves your machine |
|---|---|
| No model provider and on-device transcription | Nothing. |
| Ollama or LM Studio | Nothing: the model runs on your machine. |
| A model provider (OpenRouter, OpenAI, Gemini, Groq or a custom URL) | The transcript text, the labels of what you clicked, and a bounded sample of pointer and key events go to that provider, under its terms. Video and screenshots do not. With OpenRouter, requests also name the app (`HTTP-Referer: https://clipy.online`, `X-Title: Clipy`), as OpenRouter asks apps to. |
| On-device transcription | Nothing: the audio stays on your machine. |
| A transcription key (OpenAI, Groq, Deepgram, AssemblyAI, ElevenLabs or Gemini) | The audio goes to that provider, under its terms. |

## Contribute

<p align="center">
	<a href="https://chromewebstore.google.com/detail/clipy-screen-recorder-for/kpoeghpnpjdaglohmnemgkljahinendl"><img src=".github/assets/add-to-chrome.svg" width="400" alt="Add Clipy to Chrome, free to start"></a>
</p>

<p align="center">
	<b>Before you pick an issue, install the Chrome extension.</b><br>
	Record a few things with it and share a link. Ten minutes of using Clipy is the fastest way to understand what you are about to change.
</p>

Clipy grows with the people who use it. Every issue and pull request gets a
first response within a working day. [CONTRIBUTING.md](CONTRIBUTING.md) gets you
from clone to a passing test run in about five minutes.

```bash
pnpm install
pnpm test
```

Where help makes the biggest difference right now:

| Area | Good for | Start here |
|---|---|---|
| Clipy Local on Linux (Tauri, Rust, ffmpeg x11grab) | Rust and desktop developers | [`platform: Linux`](https://github.com/clipy-recorder/clipy/issues?q=is%3Aissue+is%3Aopen+label%3A%22platform%3A+Linux%22) |
| The agent bridge on Windows (named pipes) | Rust developers on Windows | [`platform: Windows`](https://github.com/clipy-recorder/clipy/issues?q=is%3Aissue+is%3Aopen+label%3A%22platform%3A+Windows%22) |
| Moment rules: what deserves a screenshot | TypeScript, video and UX tinkerers | [`area: packages`](https://github.com/clipy-recorder/clipy/issues?q=is%3Aissue+is%3Aopen+label%3A%22area%3A+packages%22) |
| Claude Code plugins and skills | Anyone who uses an AI agent daily | [`area: plugins`](https://github.com/clipy-recorder/clipy/issues?q=is%3Aissue+is%3Aopen+label%3A%22area%3A+plugins%22) |
| Docs, examples and translations | First-time contributors | [`good first issue`](https://github.com/clipy-recorder/clipy/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) |

Every merged pull request is credited in the release notes. Show what your
agent watched, or ask anything, in
[Discussions](https://github.com/clipy-recorder/clipy/discussions). Feedback
on one of the apps rather than the code here? Use the
[app report form](https://github.com/clipy-recorder/clipy/issues/new?template=app_bug_report.yml).
Report security problems privately, as [SECURITY.md](SECURITY.md) describes.

<a href="https://github.com/clipy-recorder/clipy/graphs/contributors"><img src="https://contrib.rocks/image?repo=clipy-recorder/clipy" alt="Contributors to clipy-recorder/clipy"></a>

## Recent fixes and improvements

The following open issues and cross-platform bugs were reproduced, fixed, and verified with automated tests:

| Issue / Area | What was wrong | Fix |
|---|---|---|
| `#283` (`packages/moments`) | `boundInteractions()` / `thinEdges()` kept chord `key_down` events during a Control hold without tracking them for their matching `key_up`, allowing the release event to be dropped when thinning. | Track open chord key presses in `keptChords` so matching `key_up` events are kept alongside their `key_down`, with a regression test in `packages/moments/test/planMoments.test.ts`. |
| `#279` (`packages/transcribe`) | `DURATION_RE` in `probeMedia()` matched `Duration:` inside media title metadata before ffmpeg's stream duration line, producing wrong gap lengths. | Anchored `DURATION_RE` to the indented ffmpeg `Duration: ...,` header line (`packages/transcribe/src/audio.ts`) and added a metadata-title test in `packages/transcribe/test/audio.test.ts`. |
| `#298` (`packages/transcribe`) | `joinUrl()` in `packages/transcribe/src/providers/http.ts` had no unit tests covering slash normalization or proxy base paths. | Added unit tests for `joinUrl` in `packages/transcribe/test/providers.test.ts`. |
| `#293` (`packages/moments`) | `packages/moments/test/generated.test.ts` split files on `\n`, failing on Windows checkouts with CRLF (`\r\n`) line endings. | Split on `/\r?\n/` so license header checks pass on both LF and CRLF checkouts. |
| Windows test portability (`packages/capture`, `packages/transcribe`) | `findExecutable()` only checked `\` when `platform === "win32"`, breaking cross-platform tests on Windows; `audio.test.ts` only set `TMPDIR`, which `os.tmpdir()` ignores on Windows. | Updated `findExecutable()` (`packages/capture/src/proc.ts`) to recognize `\` in paths on any target platform, and saved/restored `TEMP`/`TMP`/`TMPDIR` in `packages/transcribe/test/audio.test.ts`. |
| `#244` (`desktop`) | `LocalModePanel` never cleared `error` after a subsequent `list_local_recordings` poll succeeded, leaving stale `"Read failed"` banners visible. | Clear `error` (`setError(null)`) when `list_local_recordings` resolves in `desktop/src/components/LocalModePanel.tsx`. |
| `#207` (`desktop`) | The Notes window (`desktop/src/routes/Notes.tsx`) reset its font size to the default whenever reopened. | Persisted the selected font size index in `LazyStore("settings.json")` under `recording_notes_font_index`. |
| `#224` & `#225` (`plugins`, `scripts`) | `scripts/plugin-pins.test.mjs` did not validate `.claude-plugin/marketplace.json` against `plugins/` or verify minimum CLI version consistency and fallback notes. | Extended `scripts/plugin-pins.test.mjs` to check marketplace entries, `README.md`/icon/name consistency, and `MIN_VERSION` sync, and clarified the `0.21.0` `npx` fallback note in `plugins/watch/skills/watch/SKILL.md`. |
| `#164` (`packages/transcribe`) | `parseSilencedetectOutput()` did not match scientific notation timestamps (e.g. `6.25e-05`), misreading them as `6.25 s`. | Updated `START_RE` and `END_RE` in `packages/transcribe/src/chunking.ts` to parse scientific notation exponents and added a test in `packages/transcribe/test/chunking.test.ts`. |
| `#146` (`packages/transcribe`) | In `send()` (`packages/transcribe/src/providers/http.ts`), a late `ReadableStream` `pull()` after an HTTP 401/error could re-arm the 20-minute timeout timer after `done()`. | Guarded `arm()` with a `finished` flag set by `done()` so settled requests never leave dangling timers. |
| `#127` (`packages/transcribe`) | `readWavInfo()` ignored the WAV `fmt ` `audioFormat` field, accepting non-PCM encodings (such as IEEE float) as PCM. | Validated `audioFormat === 1` (and chunk length) in `packages/transcribe/src/audio.ts` and added a regression test in `packages/transcribe/test/audio.test.ts`. |
| `#69` (`packages/capture`) | `parseDshowAudioDevices()` missed Windows microphones that also expose video (`(audio, video)`). | Matched comma-separated device capability tags in `packages/capture/src/sources.ts` and added a test in `packages/capture/test/sources.test.ts`. |
| `#68` (`packages/config`) | `CLIPY_TRANSCRIBE_API_KEY` was silently ignored when `CLIPY_TRANSCRIBE` was unset and transcription defaulted to `local` or `none`. | Raised an actionable `ConfigError` in `packages/config/src/index.ts` when `CLIPY_TRANSCRIBE_API_KEY` is set without a compatible provider, with a test in `packages/config/test/config.test.ts`. |
| `#66` (`packages/config`) | Malformed `config.json` files with unquoted values omitted `line, column` on newer Node/V8 versions. | Added a non-quoting JSON syntax locator (`findJsonErrorOffset`) in `packages/config/src/index.ts` so `ConfigError` always includes `line` and `column` without leaking secrets. |
| `#65` (`packages/transcribe`) | Gemini timestamp strings with empty colon-separated parts (`"1:"`, `":05"`, `""`) coerced empty parts to `0`. | Rejected empty colon-separated parts in `Seconds` (`packages/transcribe/src/providers/gemini.ts`) and added unit tests in `packages/transcribe/test/providers.test.ts`. |
| `#70` (`packages/transcribe`) | `extractAudio()` omitted ffmpeg's failure reason from `"ffmpeg could not read the audio in ... (exit N)"`. | Included the last non-empty stderr line (capped at 200 chars) in `packages/transcribe/src/audio.ts`. |
| `#147` (`packages/moments`) | Truncating click element labels with `.slice(0, 80)` could split a UTF-16 surrogate pair in half. | Truncated by Unicode code points (`[...rawLabel].slice(0, 80).join('')`) in `packages/moments/src/generated/keyMomentsCursorContext.ts`. |
| `#190` (`packages/transcribe`) | `defaultModelDir()` accepted a relative `XDG_CACHE_HOME` path. | Ignored non-absolute `XDG_CACHE_HOME` values in `packages/transcribe/src/models.ts`. |
| `#195` (`packages/capture`) | `samplesToEvents()` left mouse buttons open without an `up` event if still held when capture ended. | Emitted closing `up` events for any still-held buttons at capture end in `packages/capture/src/sidecar.ts` with a test in `packages/capture/test/sidecar.test.ts`. |
| `#181`, `#182`, `#191`, `#192` (`packages/capture`, `packages/moments`) | Core helper modules (`xauth.ts`, `proc.ts`, `children.ts`, `llm.ts`) lacked dedicated unit tests. | Added unit test suites `xauth.test.ts`, `proc.test.ts`, `children.test.ts`, and `llm.test.ts`. |
| `#202`, `#203`, `#204`, `#206` (`desktop`) | Local recording viewer lacked a loading state, used Mac-only wording on Windows, did not auto-scroll the active transcript line, and had no copy or search controls for the transcript. | Added loading spinner & OS-aware wording (`#202`), active line auto-scroll (`#203`), copy transcript button (`#204`), and case/accent-insensitive transcript search with `Enter`/`Shift+Enter` navigation (`#206`) in `desktop/src/routes/Viewer.tsx` and `desktop/src/lib/transcriptLines.ts`. |
| `#215` (`desktop`) | Local recordings list only showed all recordings newest-first without filter or sort controls. | Added All/Kept/Needs attention filter and Newest/Oldest/Largest sort controls with dedicated empty-filter messaging in `desktop/src/components/LocalModePanel.tsx`. |
| `#194` & `#199` (`packages/transcribe`) | `runInPieces()` always picked the first piece's language; `openai-compatible` sent `verbose_json` to `gpt-4o-*-transcribe` models that only accept `json`. | Selected the most frequent language across pieces in `common.ts` and used `response_format=json` for `gpt-4o*transcribe` models in `openai.ts`. |
| `#260` & `#268` (`packages/capture`) | `startVirtualDisplay()` omitted `-noreset` on `Xvfb`, allowing server reset to drop `localuser` grants; `_NET_WM_NAME` fallback lacked explicit test coverage. | Added `-noreset` to `Xvfb` args in `virtualDisplay.ts` and added `parseWindowProps` empty `_NET_WM_NAME` test in `sources.test.ts`. |
| `#72` (`packages/transcribe`) | `readWavInfo()` lacked dedicated tests for valid, non-RIFF, and missing-`data` WAV headers. | Added WAV header validation tests in `packages/transcribe/test/audio.test.ts`. |
| `#205` & `#212` (`desktop`) | Local recording viewer lacked keyboard shortcuts and used a hardcoded light-only highlight color. | Added `Space`/`k`, `ArrowLeft`/`ArrowRight`, and `/` shortcuts plus theme-aware active line highlighting in `desktop/src/routes/Viewer.tsx`. |
| `#221`–`#223`, `#226`–`#234`, `#71`, `#73` (`CI`, `docs`) | CI lacked package build, OS/Node matrix, Dependabot, action SHA checks, Markdown link checks, area auto-labeling, docs issue template, devcontainer, and architecture/AREC guides. | Added `.github/dependabot.yml`, `scripts/action-pins.test.mjs`, `scripts/check-links.mjs`, `.github/ISSUE_TEMPLATE/docs.yml`, `.devcontainer/devcontainer.json`, `docs/architecture.md`, `docs/arec-walkthrough.md`, and updated `ci.yml`, `issue-labels.yml`, `bug_report.yml`, and `CONTRIBUTING.md`. |
| `#18`, `#88`, `#235` (`CI`) | CI ran 60-minute desktop jobs on packages-only PRs, skipped Rust unit tests on Windows, and lacked `rustfmt`/`clippy` checks. | Added path filtering (`changes` job), `rust-lint` (`cargo fmt --check` + `cargo clippy`), and Windows `cargo test` steps in `.github/workflows/ci.yml`; formatted `clipy-local-moments`. |
| `#210`, `#214`, `#216` (`desktop`) | Local edition lacked model removal/cancel UI, recording rename, configurable retention, open-folder action, full i18n, and accessibility polish. | Added `remove_model` (`clipy-local-stt`), `remove_local_model`/`rename_local_recording`/`set_local_retention_days`/`open_local_recordings_folder` Tauri commands, i18n keys across all 6 locales, focus-visible rings & keyboard nav, and shortcut conflict indicators. |
| `#237`, `#357` (`plugins`) | `/watch` was only packaged for Claude Code, and `clipy-record` counted status poll timeouts toward the dead-reply threshold. | Added `plugins/gemini-watch/` Gemini CLI extension (synced with `plugins/watch/SKILL.md`) and separated `statusFails` from `deadReplies` in `plugins/clipy-record/hooks/register.tsx`. |
| `#13`, `#15`, `#24`, `#27`, `#89`, `#94` (`docs`, `packages`) | Missing package READMEs, transcribe example, offline/hosted-vs-local docs, AREC validator, and mobile/web links. | Added `packages/moments/README.md`, `packages/transcribe/README.md`, `examples/transcribe-file.mjs`, `docs/offline.md`, `docs/hosted-vs-local.md`, `desktop/scripts/validate-arec.mjs`, and updated `desktop/README.md` and `plugins/watch/README.md`. |

## License

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

The speech models are downloaded separately, only when you ask for them, and
keep their own licenses: "english-fast" is NVIDIA Parakeet TDT-CTC 110M
(CC-BY-4.0) and "multilingual" is OpenAI Whisper base (MIT), both as ONNX
exports from the sherpa-onnx project (Apache-2.0). The sherpa-onnx engine is
downloaded the same way, the first time on-device transcription needs it.


## Contributors
Both are me (the developer and Naghulpranav01) and i have solved the issues from a Windows native os and from a linux od too i use windows 11 and zorin os.
