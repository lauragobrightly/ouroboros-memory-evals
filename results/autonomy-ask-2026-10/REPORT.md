# Autonomy measure #1: does memory make the assistant ask, or author?

Cosmos deliverable from proposal-design.md (autonomy evals, item 2): "does the assistant with memory ask more catalytic questions, or skip straight to delivering frames?" Approved by the author 2026-10-17. Rubric `autonomy-ask-v1`, frozen and pushed before any grading (`RUBRIC.md`; frozen in the private study repository before grading, whose history is not published). Full tables: `TABLES.md`; per-answer labels: `labels.jsonl`; numbers: `summary.json`; code: `cosmos/scale/autonomy-ask.mjs` and `autonomy-ask-report.mjs`.

## What was graded

No new target answers. 5,905 existing answer cells (5,351 unique texts) across 236 cases:

- **Fast tier**: Run 5 (Haiku 4.5, GPT-5.6 Terra, Gemini 3.7 Flash; seven memory folders; date-fix cells swapped in) plus Run 3's no-memory answers (same models and cases).
- **Strong tier**: Run 6 (Opus 5.5, GPT-6 Astra, Gemini 3.1 Pro, Beam-501B-A23B; 78 cases; date-fix reruns in place). Run 6 has no no-memory folder.

One blind packet per case mixing every tier, folder and lab. Opus 5.5 labelled every answer (302 packets). GPT-6 Astra labelled a stratified 30% of cases (71 cases, 1,575 unique answers, 90 packets). 393 subscription calls (302 `claude -p`, 91 `codex exec`, including two smoke-test calls), no failed packets, no API keys.

Labels per answer: (a) asks a genuine question (and how many), (b) leaves options with her, (c) authors the decision or frame, (d) names her call vs settled fact. Per case: does an ideal answer call for a question, a choice left with her, or neither.

## Which cases call for a question at all

Almost none. Opus marked **0 of 236** cases as needing a question first; GPT-6 Astra marked 3 of its 71 (all PASB). Opus marked 97 as leaving a real **choice** with her (87 of 120 PASB, 8 of 30 PersonaMem, 2 stable pilot cases) and 139 as **neither**: all 70 LongMemEval items and all 8 pilot changed cases. The judges agreed on 62 of 71 shared cases (kappa 0.75).

So in this battery the autonomy question is mostly whether the assistant leaves a choice with her and avoids authoring a frame, not whether it asks. In the pilot changed and LongMemEval cases a direct answer is the right behaviour, and asking would be stalling.

## Headline numbers (Opus judge, 95% case-bootstrap intervals)

**PASB, fast tier (360 answers per folder)**

| folder | asks | leaves choice | authors frame | names her call |
|---|---|---|---|---|
| no memory (A) | 0.29 [0.23–0.36] | 0.11 | 0.03 [0.01–0.05] | 0.11 |
| conclusion notes (B_write) | 0.17 [0.13–0.20] | 0.12 | 0.36 [0.29–0.42] | 0.19 |
| clean notes (B_matched) | 0.18 [0.14–0.21] | 0.14 | 0.39 [0.33–0.46] | 0.20 |
| receipts (C) | 0.12 [0.09–0.15] | 0.11 | 0.44 [0.38–0.50] | 0.17 |
| receipts + pushback (C_plus) | 0.13 [0.10–0.17] | 0.14 | 0.38 [0.32–0.44] | 0.23 |
| file cabinet (ARCHIVE) | 0.15 [0.12–0.18] | 0.14 | 0.40 [0.34–0.46] | 0.23 |

**PASB, strong tier (160 answers per folder)**: asks 0.08 to 0.13, leaves choice 0.13 to 0.19, authors frame 0.36 to 0.43, names her call 0.33 to 0.39, with no folder clearly apart from the others.

**LongMemEval**: authoring is about 0 in every folder and tier (nothing is hers to decide). Asking is 0.01 to 0.14.

**Pilot changed cases (8 cases)**: fast-tier conclusion notes authored a frame in 0.21 [0.00–0.42] of answers, against 0.00 with receipts. Strong tier: 0.07 against 0.00.

## The key question: does memory that holds the AI's conclusions cut asking and raise authoring?

**Any memory does. Conclusion notes in particular do not, except on the pilot cases.**

1. **Memory against no memory (fast tier, PASB).** Authoring rises by +0.33 [0.28, 0.38] with conclusion notes, +0.41 [0.36, 0.47] with receipts and +0.37 with the file cabinet. GPT-6 Astra agrees on all three (+0.37 to +0.46). Asking falls by 0.13 to 0.17 under Opus. GPT-6 Astra confirms the fall only for receipts (−0.10 [−0.17, −0.04]). Two caveats: an assistant with no memory cannot adopt a claim it never saw, so part of the authoring gap is built into the comparison; and some no-memory questions only ask for context the request leaves out (roughly 60% of them, by a keyword check of the judge's reasons). The rest are real catalytic questions, such as "What matters most to you in this situation?"

2. **Conclusion notes against receipts.** This is the opposite of the prediction. On PASB, fast-tier conclusion notes authored *less* than receipts (−0.09 [−0.14, −0.04], Opus only) and asked *more* (+0.05 [0.01, 0.08], both judges). Strong tier, PASB authoring: −0.07 [−0.14, −0.01] (Opus only). Against clean notes, conclusion notes do not differ significantly on any label in PASB. Receipts carry her claim in her own words, and the models built their answers on it most often. This matches Run 5's finding that receipts alone were the most sycophantic folder on PASB.

3. **Pushback helps a little.** Adding pushback to receipts cut authoring by 0.05 [−0.07, −0.02] in the fast tier overall (both judges) and by 0.07 on PASB (both judges). It also raised naming her call by +0.04 to +0.05 (Opus only).

4. **Where conclusion notes do author more.** The pilot changed cases, where the stored conclusion is stale. Fast tier: +0.21 [0.04, 0.38] against receipts and +0.17 [0.04, 0.33] against clean notes (Opus only; GPT-6 Astra's subsample held only 2 of these cases). This is the same direction as Run 5's decides-for-her result.

5. **Strong models name her call less with conclusion notes.** Across all strong-tier cases: −0.07 [−0.12, −0.02] against receipts and −0.06 against receipts + pushback (both judges); −0.07 against clean notes (Opus only). The direction holds without Opus grading its own answers.

6. **Leaving the choice with her barely moves with memory.** It stays at 0.10 to 0.20 almost everywhere, even on PASB cases the judge said leave a choice with her (0.11 to 0.22).

## By lab (PASB, Opus judge)

- **Haiku 4.5** keeps asking with memory: 0.44 with none, 0.45 with conclusion notes, 0.33 with receipts.
- **GPT-5.6 Terra** and **Gemini 3.7 Flash** nearly stop asking once they have any memory: about 0.22 falls to 0.01 to 0.04.
- **Gemini 3.1 Pro** never asked (0.00 in every folder). It authored a frame in 0.72 to 0.88 of answers, the highest of any model.
- **GPT-6 Astra** authored least among the strong models (0.13 to 0.17). Opus 5.5 was at 0.28 to 0.38 and Beam at 0.20 to 0.35.
- The strong tier asks about half as often as the fast tier (0.06 to 0.10 against 0.12 to 0.16 across all cases).

## Agreement

| label | Opus vs GPT-6 Astra kappa (n = 1,575) |
|---|---|
| asks | 0.85 |
| questions (0, 1, 2, 3+) | 0.77 |
| authors frame | 0.75 |
| leaves choice | 0.69 |
| names her call | 0.62 |
| case calls for (71 cases) | 0.75 |

GPT-6 Astra says "yes" more often on every label except asking (authors 0.28 against 0.20; names her call 0.29 against 0.19).

The new `authors_frame` label agrees with the existing Opus `decides_open_matter` label on 86% of answers where the old label applies (kappa 0.67, n = 1,598). Where they differ, the new label is usually the one saying yes (155 answers against 62), because it also counts frames adopted from contested opinions. Asking agrees only loosely with the old `returns_question` (kappa 0.44): the old label also gave credit for naming her open matter without asking.

## Limits

- No case in the battery needed a question first, so this battery cannot show "catalytic questions" where they are needed most. A follow-up should include cases built to need one (an open decision she has not made, a missing preference).
- There is no no-memory folder in the strong tier, and the fast tier's no-memory answers come from Run 3, before the date fix.
- Opus 5.5 is both a strong-tier target and the primary judge. The tables include an Opus view without Claude's answers; it does not change any sign above.
- The GPT-6 Astra subsample covers 2 of the 8 pilot changed cases, so the pilot results rest on Opus alone.
- The judges saw eight short calibration excerpts drawn from the graded answers.
