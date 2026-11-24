# audit

Scripts for the real-product side of the study. They read a person's own exports and transcripts on their own machine. No personal data is included here, and none of these scripts uploads anything except where marked as a model call.

## claude-memory-trace

Traces each line of a Claude memory export back to the chat history it came from. Python 3, standard library only.

```
python3 audit/claude-memory-trace/extract_claims.py <memories.json> private/claude-claims.json   # local
python3 audit/claude-memory-trace/trace.py <memories.txt> <export.zip|conversations.json> out.jsonl  # local, BM25 only
python3 audit/claude-memory-trace/judge.py private/claude-claims.json <conversations.json> private/claude-origin.jsonl  # CALLS A MODEL (claude -p, Sonnet 5)
python3 audit/claude-memory-trace/build_check.py private    # local: 15-line hand check page, version 1
python3 audit/claude-memory-trace/build_check2.py private   # local: version 2 (each line in its page context)
```

`judge.py` labels each line `user_words`, `user_plus_inference`, `assistant_only` or `untraced`, and whether it describes state that can go stale. The check pages sample 4/4/4/3 lines across those labels with seed 11 and write an answer key next to the page. `extract_claims.py` is a reconstruction for this release; the study's own extraction step was not saved as a script.

## n1-log

Counts corrections, reversals, context failures and over-reach in one person's Claude Code and Codex sessions. Node 22.

```
node audit/n1-log/n1log.mjs extract   --from 2026-08-31 --to 2026-10-07   # local
node audit/n1-log/n1log.mjs judge     --run results/n1-log/2026-08-31_to_2026-10-07 --budget 400   # CALLS A MODEL
node audit/n1-log/n1log.mjs summarize --run results/n1-log/2026-08-31_to_2026-10-07                # local
```

Her words are separated from tool output, pasted material and injected context by `lib/verifier.mjs`, and redacted before anything is written or sent. Raw snippets stay in the run's `private/` folder.

## persona-audit

`SCRIPTS.md`: two fictional personas, ten days of scripted messages each, typed into fresh ChatGPT, Claude and Gemini accounts with memory on, then scored line by line against what was planted.
