# Annotated AREC Walkthrough

An AREC (`recording.arec`) is a plain Markdown document paired with a `frames/` directory of PNG/JPEG screenshots so both humans and AI agents can inspect a recording without watching the raw video.

## Sample `recording.arec`

```markdown
---
arec: "1.4"
duration_ms: 27400
source: screen
transcript_engine: local:english-fast
planner: rules
---

# Checkout button does not submit

## Key Moments

### [00:08] Clicks "Pay now" (button)
- **Timestamp:** `00:08.120`
- **Source:** `click`
- **Frame:** `frames/moment-001.jpg`

### [00:20] Highlights this spot with Flare for 2.4s
- **Timestamp:** `00:20.223`
- **Source:** `flare`
- **Frame:** `frames/moment-002.jpg`

## Transcript

- **[00:06]** When I click Pay now nothing happens.
- **[00:19]** Look at the console error right here.
```

## Field Reference

- **Frontmatter (`arec`, `duration_ms`, `transcript_engine`, `planner`):** Records the AREC spec version, total duration, which speech engine produced the transcript, and whether moments came from `rules` alone or `rules+model`.
- **Key Moments:** Each moment links a timestamped event (`click`, `flare`, `annotation`, `hover`, or `spoken`) to an extracted screenshot in `frames/`.
- **Transcript:** Timestamped speech segments aligned to the same recording clock. Any un-transcribed stretches (for example, silence or skipped pieces) are listed as gaps.
