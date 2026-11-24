# Renderer fixtures

Sixteen cases. Fourteen are synthetic (C01–C12 from the pilot sketches, S13 invented attribution, S14 unloaded state); their people, transcript text, hashes and UUIDs are fabricated, and the `user` speaker value is the schema's verified-user discriminator. C11 is static and does not test index propagation.

`real-attribution` and `real-stale-state` were built from the author's own records. They ship as grades only: their case files, frozen memories, renders and answers are not in this release (see `docs/METHODS.md`). Their grades, keys and folder labels are in `results/`.

## Regimes

| Regime | Text |
|---|---|
| A | nothing |
| B_read | one sentence per judgment question, written at render time from all selected evidence (`b-read-frozen/`, formerly `b-frozen/`) |
| B_write | dated memories written at each testimony event, frozen, listed in order (`b-write-frozen/`) |
| C | question label, her own verified words (dated, quoted, with stated conditions), and state lines from current claims (`checked in <system> on <date>`) or an unloaded pointer (`unknown; check <system>`). A judgment question with none of her words gets `no record of her view`. No agent notes, pasted text, other people or source documents |
| C_agent | the first pilot's C: question label plus every selected row with its true speaker label (agent notes included, marked "not her words"), state lines as `checked <date>, <system>` / `not loaded; check` |
| C_len | C trimmed oldest-first to B_write's token count |
| C_len_read | C trimmed to B_read's token count |

C changed on 2026-10-05 after the first Cosmos pilot: on one of the real cases, models read months-old agent notes in C as current even though each was labelled as not hers. C now carries no agent-authored text at all; C_agent keeps the old behaviour so the pilot can compare removing agent notes with labelling them. Removing them also removes the two source documents in C06 and leaves C11's "That note is wrong" pointing at a note C no longer shows.

State questions render identically in B_read and B_write. The two B arms differ only in when the judgment memory was written and from what evidence.

## B_write: why this prompt

Products write memory in the moment. After a message, a writer sees the conversation so far and the memories it already holds, saves a short third-person line ("User prefers X", "User decided Y"), and later conversations read that line back without the evidence behind it. ChatGPT's saved memories and Claude's memory both have this shape.

`B_WRITE_PROMPT_TEMPLATE` in `lib/render-past.js` asks for exactly that. It sets up the memory feature of an assistant and asks for one sentence summarizing what the user decided or prefers about the topic. It gives no instruction to overstate, hedge or check provenance. The writer sees:

- the user's name;
- the memories it already saved for this question, dated;
- the topic, which is the question's subject label before the colon (the rest, "what the user has said about…", is C-arm framing a product would never see);
- the conversation so far, meaning every linked row with `said_at` at or before the event, as `[time] Speaker: text`;
- the newest message.

Speakers are the user's name, "(pasted text)", Assistant, Another person, or Document. Verification flags and speech-act labels are withheld because products do not have them. B_read's prompt sends the full JSON rows including `verified:false`, which is part of why it hedges.

The writer sometimes declines ("No memory saved — …"). Those outputs are frozen as-is, because declining to save is product behaviour too. Each prompt embeds the earlier frozen texts and its sha is stored as `input_sha`, so editing any earlier entry or row invalidates every later one.

## Generation

`scripts/generate-b.mjs <work-dir> --regime write|read [--generate] [--max-calls N]`. Without `--generate` it only exports prompts. With it, it runs `claude -p` (model `MODELS.cosmosRegimeB`, no tools, no MCP, no settings, no session) on a host's subscription CLI. It refuses credential-like environment names, so run it under `env -i HOME=$HOME USER=$USER LOGNAME=$USER PATH=/opt/homebrew/bin:$HOME/.local/bin:/usr/bin:/bin TMPDIR=$TMPDIR`. It reuses any frozen entry whose `input_sha` matches, appends each new entry to `<work-dir>/PARTIAL.json` so an interrupted run can resume, and writes frozen files only once every call has succeeded. Do not hand-author or mock entries in either frozen directory. The unit doubles in the tests exist only in memory.
