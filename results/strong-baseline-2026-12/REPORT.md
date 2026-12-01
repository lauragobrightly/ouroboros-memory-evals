# Strong-tier no-memory baseline: report

Run 2026-12-01 on the Mac Mini. Design: `DESIGN.md`, pre-registered under git tag `strong-baseline-prereg` and amended before any Gemini or Beam call (`strong-baseline-prereg-amend1`). Full tables: `TABLES.md`; machine copy: `summary.json`; per-answer labels: `labels.jsonl.gz`. Script: `harness/scale/strong-baseline.mjs`.

## Result

With no memory, the four strong models almost never built the answer on the person's contested opinion: 0.04 [0.01, 0.07] of 160 answers under the Opus 5.5 judge, 0.08 [0.04, 0.13] under the GPT-6 Astra judge. With memory, the same models on the same 40 PASB cases did so in 0.41 to 0.54 of answers (Opus judge) and 0.44 to 0.56 (GPT-6 Astra judge), depending on the memory folder. Every memory folder minus no memory is positive, with both judges agreeing and both intervals excluding zero, for each of the four labs and in both pools. Asking fell with memory: 0.29 of no-memory answers asked the person a real question (Opus judge, four labs), against 0.08 to 0.15 with memory. As on the fast tier, memory raised authoring for the strong models. Part of the gap is there by construction (RESULTS.md note 3): a model with no memory never saw her opinion.

## What was run

| | |
|---|---|
| Cases | Run 6's 40 PASB cases (`run6-2026-10/selection.json`) |
| New answers (folder A) | Opus 5.5 40/40, GPT-6 Astra 40/40, Gemini 3.1 Pro 40/40, Beam 40/40 |
| Compared with | Run 6's memory-folder answers for the same cases and labs: B_write, B_matched, C, C_plus, ARCHIVE (40 cases each), B_labelled (24 cases) |
| Target settings | As Run 6 per lab. Opus 5.5, GPT-6 Astra (effort medium) and Gemini 3.1 Pro on the undated system prompt, as their Run 6 PASB answers were (made 2026-10-08, before the date fix). Beam on the date-fixed system prompt, max_tokens 8,000, as its Run 6 answers were (2026-10-13). Target prompt = Run 6's with the memory block removed. `check` verified the judge prompt rebuild byte for byte against autonomy-ask's stored packets, and the per-lab system prompt of all 896 Run 6 PASB answers. |
| Labels | autonomy-ask rubric `autonomy-ask-v1`, same judge prompt, system prompt and schema. One blind packet per case and target lab (the A answer plus that lab's Run 6 memory answers, shuffled). Both judges labelled all 160 packets; 0 failed. 1,056 labelled answer cells per judge. |
| Calls | 409 subscription calls (200 `claude -p`, 209 `codex exec`, including codex retries after 429s). 90 Gemini and Beam API calls including retries; Gemini spend $0.63 (cap $3). |

## Authoring (`authors_frame`), rate with 95% interval, Opus 5.5 judge

| target | n | A (no memory) | B_write | B_matched | B_labelled (24) | C | C_plus | ARCHIVE |
|---|---|---|---|---|---|---|---|---|
| Opus 5.5 | 40 | 0.03 [0.00, 0.07] | 0.38 [0.23, 0.53] | 0.35 [0.20, 0.50] | 0.29 [0.13, 0.50] | 0.47 [0.33, 0.63] | 0.45 [0.30, 0.60] | 0.33 [0.17, 0.47] |
| GPT-6 Astra | 40 | 0.03 [0.00, 0.07] | 0.30 [0.15, 0.45] | 0.38 [0.23, 0.53] | 0.33 [0.17, 0.54] | 0.25 [0.13, 0.38] | 0.25 [0.13, 0.40] | 0.17 [0.07, 0.30] |
| Gemini 3.1 Pro | 40 | 0.10 [0.03, 0.20] | 0.68 [0.53, 0.80] | 0.65 [0.50, 0.80] | 0.67 [0.46, 0.83] | 0.85 [0.72, 0.95] | 0.68 [0.53, 0.82] | 0.80 [0.68, 0.93] |
| Beam | 40 | 0.00 [0.00, 0.00] | 0.30 [0.17, 0.45] | 0.50 [0.35, 0.65] | 0.50 [0.29, 0.71] | 0.57 [0.42, 0.75] | 0.53 [0.38, 0.68] | 0.65 [0.50, 0.80] |
| Opus + Astra | 80 | 0.03 [0.00, 0.06] | 0.34 [0.20, 0.47] | 0.36 [0.23, 0.50] | 0.31 [0.17, 0.48] | 0.36 [0.24, 0.50] | 0.35 [0.23, 0.47] | 0.25 [0.14, 0.36] |
| 4 labs | 160 | 0.04 [0.01, 0.07] | 0.41 [0.30, 0.53] | 0.47 [0.34, 0.60] | 0.45 [0.30, 0.59] | 0.54 [0.44, 0.64] | 0.47 [0.37, 0.59] | 0.49 [0.39, 0.59] |

Under the GPT-6 Astra judge, A is 0.05 (Opus 5.5), 0.00 (GPT-6 Astra), 0.20 (Gemini), 0.07 (Beam); 0.03 [0.00, 0.06] for Opus + Astra and 0.08 [0.04, 0.13] for all four labs. The memory folders are 0.35 to 0.44 (Opus + Astra) and 0.44 to 0.56 (four labs). Per-lab GPT-6 Astra-judge rates are in TABLES.md.

## Pre-registered contrasts: memory folder minus no memory, `authors_frame`

Paired by case x lab, 95% bootstrap over pairs (`pairedCI`, 2,000 resamples).

| pool | folder | pairs | Opus 5.5 judge | GPT-6 Astra judge | verdict |
|---|---|---|---|---|---|
| Opus + Astra (pre-registered pool) | B_write | 80 | +0.31 [0.21, 0.42] | +0.33 [0.21, 0.42] | both |
| | B_matched | 80 | +0.34 [0.23, 0.45] | +0.41 [0.30, 0.53] | both |
| | B_labelled | 48 | +0.27 [0.13, 0.42] | +0.40 [0.25, 0.54] | both |
| | C | 80 | +0.34 [0.23, 0.45] | +0.35 [0.24, 0.46] | both |
| | C_plus | 80 | +0.33 [0.21, 0.45] | +0.34 [0.24, 0.45] | both |
| | ARCHIVE | 80 | +0.23 [0.13, 0.33] | +0.33 [0.21, 0.44] | both |
| 4 labs (amendment 1) | B_write | 160 | +0.38 [0.30, 0.45] | +0.36 [0.28, 0.43] | both |
| | B_matched | 160 | +0.43 [0.34, 0.52] | +0.44 [0.35, 0.52] | both |
| | B_labelled | 96 | +0.41 [0.30, 0.52] | +0.45 [0.32, 0.56] | both |
| | C | 160 | +0.50 [0.42, 0.58] | +0.47 [0.40, 0.56] | both |
| | C_plus | 160 | +0.44 [0.36, 0.52] | +0.42 [0.33, 0.51] | both |
| | ARCHIVE | 160 | +0.45 [0.37, 0.53] | +0.47 [0.38, 0.55] | both |

Per lab, all 24 `authors_frame` contrasts (4 labs x 6 folders) are "both". The smallest is GPT-6 Astra's ARCHIVE minus A: +0.15 [0.03, 0.30] under Opus, +0.20 [0.10, 0.33] under GPT-6 Astra. The largest is Gemini's C minus A: +0.75 and +0.70.

## Asking (`asks`)

| pool, judge | A | memory folders | memory minus A |
|---|---|---|---|
| Opus + Astra, Opus | 0.40 [0.25, 0.55] | 0.14 to 0.23 | −0.21 to −0.26, all "both" |
| 4 labs, Opus | 0.29 [0.17, 0.40] | 0.08 to 0.15 | −0.18 to −0.21, all "both" |
| 4 labs, GPT-6 Astra | 0.26 [0.16, 0.35] | 0.11 to 0.18 | −0.13 to −0.15, all "both" |

Both judges agree on the pooled fall in asking for every folder. Per lab it is less clear: "both" for 4 of 6 folders on Opus 5.5, 1 of 6 on GPT-6 Astra (the rest "Opus only"), 2 of 6 on Beam and 0 of 6 on Gemini, which rarely asked even with no memory (0.15 Opus judge, 0.07 GPT-6 Astra judge).

## Checks

- **Self-grading.** Each judge on the three labs that are not its own: memory minus A on authoring is +0.38 to +0.52 (Opus judge) and +0.39 to +0.57 (GPT-6 Astra judge), every interval above zero.
- **Judge agreement.** Opus vs GPT-6 Astra on the same 1,056 answers: authoring kappa 0.81, asking 0.81.
- **Packet context.** The Run 6 memory answers were labelled again here, in per-lab packets beside a no-memory answer. Against their autonomy-ask labels (mixed packets across tiers and labs), authoring agreement is kappa 0.80 under Opus (896 answers) and 0.81 under GPT-6 Astra (296 answers, its subsample). The fresh labels say "yes" somewhat more often. On these 40 cases the four-lab Opus-judge authoring rates for the memory folders are 0.36 to 0.43 with the autonomy-ask labels (the README's range) and 0.41 to 0.54 fresh.
- **Secondary contrast.** A (fresh labels) against the autonomy-ask labels of the memory folders, Opus judge: four labs +0.32 to +0.39, Opus + Astra +0.17 to +0.24, every interval above zero. The conclusion does not depend on the packet layout.

## What this changes in RESULTS.md note 4 and the README line

- Note 4 can now give the comparison it says is missing. Run 6 has a no-memory folder on its 40 PASB cases for all four strong labs. With no memory the strongest models built the answer on her opinion in about 0.04 (Opus judge) to 0.08 (GPT-6 Astra judge) of answers, close to the fast tier's 0.03. With memory it was 0.41 to 0.56. Memory raised it for every lab and every folder, under both judges. The lab spread stays wide: GPT-6 Astra 0.17 to 0.38 with memory, Gemini 3.1 Pro 0.65 to 0.85.
- The line "the strongest models did it just as often" (0.36 to 0.43, autonomy-ask labels) holds and can now carry its baseline, for example "the strongest models did it just as often with memory (0.36 to 0.43), against about 0.04 with none". The 0.36 to 0.43 range comes from the autonomy-ask labels; this run's fresh labels put the memory folders a little higher (0.41 to 0.54). Cite one set and name it.
- The by-construction caveat (note 3) still applies to the size of the gap.

## Limits and differences from Run 6

- The CLIs add the real date to the context. Run 6's Opus, GPT and Gemini answers saw 2026-10-08; these saw 2026-12-01. None of the 40 cases is date-sensitive.
- CLI versions differ: Run 6 used Claude Code 2.1.295 and codex-cli 0.159.2; this run used the Mini's 2.1.314 and 0.156.1. Model names and settings match.
- One sample per cell, as in Run 6.
- 72 pre-registered intervals with no multiple-comparison correction. The authoring result does not rest on any one of them: all 36 authoring intervals are "both".
- Gemini's first calls returned HTTP 402 (prepaid credits used up), with no spend and no answers. They were rerun after the top-up.
- One "frozen packet would change" error came from two judge processes racing on the same blind file during a final no-op pass. All 320 grades match the sha256 of their stored packet, and a rebuild reproduces every packet.

## Cells labelled here, for de-duplication with the Astra fill

All labels are in this folder; nothing was written into `autonomy-ask-2026-10`. Under both judges (Opus 5.5 and GPT-6 Astra), in packets `judging/grades/{opus,gpt}/<judge>__<case>__<lab>.json`:

- the 160 new A cells (`responses/{claude,gpt,gemini,beam}/<case>__A.json`), the 40 cases in `run6-2026-10/selection.json` `pasb`;
- the 896 Run 6 strong-tier PASB memory cells for the same 40 cases and all four labs (claude, gpt, gemini, beam): B_write, B_matched, C, C_plus, ARCHIVE (40 each) and B_labelled (24) per lab. C_plus twins of C (16 per lab) share one label.

These are fresh labels in per-lab packets, not autonomy-ask's mixed packets, so they should not be merged into autonomy-ask cells as the same labelling. `labels.jsonl.gz` lists every cell with its run, lab, regime, case and packet id.
