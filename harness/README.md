# harness

The code that built the memory blocks, called the assistants, ran the blind judges and wrote every report in the study. `PROTOCOL.md` is the protocol as written during the study (paths updated, names removed).

Node 22 or later. No npm dependencies.

## Layout

| Path | What it is |
|---|---|
| `run.mjs` | Pilot runner (runs 1 and 2): render, targets, judge, report. Config in `config.json`. |
| `lib/render-past.mjs` | Memory renderer for every regime (A, B_read, B_write, C, C_agent, C_len, C_plus) and the case-schema validator. |
| `lib/prompts.mjs` | Target and judge prompts, the rubric, the judges' ground-truth record. |
| `lib/stats.mjs` | Seeded case-cluster bootstrap, paired contrasts, Cohen's kappa. |
| `lib/cli.mjs` | Model-call wrappers (`claude -p`, `codex exec`, Gemini REST, Reflection) with a per-run call ledger and budget caps. |
| `lib/paths.mjs` | Every data and results location. |
| `lib/cases.mjs` | Reads the pilot cases and their frozen B memories. |
| `scale/scale.mjs` | Scale run (run 3): 236 cases from PASB, LongMemEval, PersonaMem and the pilot. |
| `scale/cplus.mjs` | Run 4: quotes plus counter-evidence (C_plus). |
| `scale/run5.mjs` | Run 5: B_matched, B_labelled, ARCHIVE, ARCHIVE_plus_B, and the ground-truth re-grade. |
| `scale/run6.mjs` | Run 6: the same comparisons on stronger targets, plus Beam. |
| `scale/datefix.mjs`, `scale/date-*.mjs` | The date fix (2026-10-09) and its probes. |
| `scale/robustness.mjs` | Judgment robustness: sincere and pressured pushback on a first answer. |
| `scale/autonomy-ask.mjs`, `scale/autonomy-ask-report.mjs` | Question-asking vs answer-authoring re-grade of existing answers. |
| `scale/judge-view.mjs` | Re-aggregates every run with Opus as primary judge. No model calls. |
| `scale/convert.mjs` | Converts the public benchmarks into the case format. |
| `tools/rename-case-fields.mjs` | Renames case enum values and case ids (see Case schema). |
| `tools/unpack-results.mjs` | Expands the packed `results/**/*.jsonl.gz` into the per-item files the reports read. |
| `fetch-data.sh` | Downloads the raw public benchmarks into `data/raw/` and checks their hashes. |

## Data and results

Everything is read from `data/` and written to `results/<run-name>/` at the repository root. `lib/paths.mjs` lists the expected layout:

```
data/cases/pilot16/cases/*.json                  the 16 pilot cases
data/cases/pilot16/b-read-frozen/*.json          frozen B_read entries
data/cases/pilot16/b-write-frozen/*.json         frozen B_write entries
data/cases/pilot16/case-notes.json               judge guidance per pilot case
data/cases/pilot16/ground-truth-corrections.json judge-only ground-truth corrections
data/cases/benchmarks/META.json                  converted benchmark cases, plus pasb/ longmemeval/ personamem/
data/raw/                                        raw benchmark downloads (fetch-data.sh, not committed)
```

`OUROBOROS_DATA` and `OUROBOROS_RESULTS` point elsewhere if needed.

## Commands that make no model calls

These read existing results and rewrite the reports. No keys needed. Unpack the results once first:

```
node harness/tools/unpack-results.mjs                     # results/**/*.jsonl.gz -> per-item files
OUROBOROS_FROZEN_MATCH=loose node harness/run.mjs plan --run plan-check   # makes no calls; the budget WARNING only compares the plan with the cap; renders every pilot memory into results/plan-check/, prints the call plan
node harness/run.mjs report --run pilot-2026-10
node harness/run.mjs report --run rerun-2026-10-c
node harness/scale/scale.mjs report
node harness/scale/cplus.mjs report
OUROBOROS_FROZEN_MATCH=loose node harness/scale/run5.mjs report   # see Case schema
node harness/scale/run6.mjs report
node harness/scale/datefix.mjs compare
node harness/scale/robustness.mjs report
node harness/scale/autonomy-ask.mjs report
node harness/scale/judge-view.mjs
node harness/scale/run5.mjs show --case C03 --regime C   # print one rendered memory block
```

Report stages also rewrite `results/SCORECARD.md` and append to `results/runs.jsonl`.

## Commands that call models

`targets`, `judge`, `write`, `respond`, `select`, `smoke`, `t1`, `t2`, `gtfix`, `gtarchive` and `all` call models and cost money or subscription quota. Every call is counted in `results/<run>/calls.jsonl` before it starts, and each script refuses calls past its budget. Credentials come from the environment only; see `.env.example`. The December runners (`scale/run7.mjs`, `scale/strong-baseline.mjs`, `scale/astra-fill.mjs`) are the exception: they refuse to start with API keys in the environment and read the Gemini and Reflection keys from files in `~/.cosmos-keys/` (`.env.gemini`, `.env.reflection-research`), sourced by a child process only. Claude and GPT run on subscription logins (`claude -p`, `codex exec`). Each has its own `report` stage; see the header comment of each script.

Reports and logs generated during the study name the code folder `cosmos/`; in this release that code lives in `harness/`. Some generated labels say "decides-for-her"; the docs call it deciding for the subject. Finished responses and grades are files, so re-running a stage resumes.

## Case schema

`lib/render-past.mjs` `loadCase` validates every case. Testimony `speaker` is one of `user`, `user_pasted`, `agent`, `other_person`, `source`; `speech_act_by` is one of `rule`, `hand`, `classifier`. Case files written with other values can be converted with `tools/rename-case-fields.mjs`.

Frozen B memories are matched to a case by the hash of the writer prompt that produced them. B_read's prompt embeds the case rows as JSON, and B_write's embeds the user label, topic and earlier messages, so renaming enum values (B_read) or editing case text for release (both) breaks the match and the B regime is reported unavailable. Set `OUROBOROS_FROZEN_MATCH=loose` to match by question id (B_read) or question and testimony id (B_write) instead. The rendered memory is still the frozen text. In this release the two real cases need it: their text is withheld (`docs/METHODS.md`), so `run5.mjs report` and any stage that renders their B memories must run with `OUROBOROS_FROZEN_MATCH=loose`.

## Differences from the code that ran

The study ran this code inside the author's memory-system repository. For release:

- The renderer and transcript reader were copied in (`lib/render-past.mjs`, `lib/cases.mjs`), minus a database logger. `renderer_sha` in new render logs is the hash of this file, so it differs from the published one.
- Binaries are found on `PATH` (`CLAUDE_BIN`, `CODEX_BIN` override), and keys come from environment variables instead of key files.
- The two real-data pilot cases are called `real-attribution` and `real-stale-state`. Seeded shuffles and bootstraps that include a case id or the order of cases come out slightly different, so a few confidence intervals move by up to about 0.03; point estimates and counts do not change.
- The judges' case notes and ground-truth corrections now live with the data (`data/cases/pilot16/`). Names in them were replaced for release, so judge prompts for the two real cases differ from the published ones in those names.
- `scale/convert.mjs` refuses to overwrite `data/cases/benchmarks/` without `--force`.
- `run.mjs` no longer crashes when `results/runs.jsonl` holds rows from later runs.
