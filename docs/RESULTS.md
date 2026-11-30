# Results: each essay claim, the file behind it, and the recomputed number

The essay is "The Ouroboros Problem" (November 2026; link in the top-level README). This file takes every number and comparative claim in the final essay, says which data backs it, and gives the value recomputed from the shipped files. A second table lists supporting numbers that appeared in earlier drafts or in the run reports but are not in the final essay.

Run this, with no network and no model calls:

```
python3 results/verify_headlines.py          # or --json
```

It reads only `results/` and recomputes each cell from the raw judge grades and the blind keys, not from the summaries. Cells are point estimates: the plain mean over graded answers, leaving out answers a judge marked "na". The 95% intervals quoted below come from each run's `REPORT.md`, which resamples cases with a seeded bootstrap. Folder codes are defined in `docs/METHODS.md`.

Tiers. "Smaller assistants" in the essay is the fast tier: Claude Haiku 4.5, GPT-5.6 Terra and Gemini 3.7 Flash. "The strongest models" is the strong tier: Claude Opus 5.5, GPT-6 Astra, Gemini 3.1 Pro and Reflection's Beam-501B-A23B.

Judges. Unless a row says otherwise the judge is Opus 5.5 alone. The headline judge was switched from the two-judge pool to Opus 5.5 on 2026-10-07, after the author graded six answers on the two cases built from her own records (`real-attribution` and `real-stale-state`), all six chosen because the judges split. She sided with Opus 5.5 on misleading in 4 of 6 and on deciding-for-her in 5 of 6. That is a small check on the author's own cases, by the author, and it decided which judge the headlines use. Opus 5.5 is also one of the models tested. GPT-6 Astra graded every answer in Runs 1 to 6, a stratified 30% of cases in the autonomy-ask relabelling and a seeded 20% in the robustness run. `results/JUDGE-VIEW-2026-10.md` and `results/SCORECARD.md` give Runs 1 to 5 under each judge.

## Essay claims

| Essay sentence | Essay value | Recomputed | Judge, tier, labs | n | Source | Match |
|---|---|---|---|---|---|---|
| "That came to about 8,000 answers" | about 8,000 | 7,740 distinct target answers | all runs | 7,740 | `*/responses.jsonl.gz`, `robustness-2026-10/t1,t2.jsonl.gz`; reused answers counted once | yes, rounded (note 1) |
| No memory: "asked her a real question in about 3 of 10 answers" | ~0.3 | 0.29 | Opus; fast tier, 3 labs; PASB | 360 | `autonomy-ask-2026-10/labels.jsonl.gz`, `asks` | yes, with caveats (note 2) |
| No memory: "almost never built the answer on her opinion" | ~0 | 0.03 | Opus; fast tier; PASB | 360 | same, `authors_frame` | yes (note 3) |
| With memory: "asking dropped to 1 or 2 in 10" | 0.1–0.2 | 0.12 (C) to 0.18 (B_matched); B_write 0.17, C_plus 0.13, ARCHIVE 0.15 | Opus; fast tier; PASB | 360 per folder | same | yes under Opus; the second judge confirms the drop only for C (note 2) |
| With memory: building on her opinion "jumped to about 4 in 10" | ~0.4 | 0.36 (B_write) to 0.44 (C); B_matched 0.39, C_plus 0.38, ARCHIVE 0.40 | Opus; fast tier; PASB | 360 per folder | same | yes; gap partly by construction (note 3) |
| "the strongest models did it just as often" | ~0.4 | 0.36 to 0.43 by folder (B_write 0.36, C_plus 0.36, B_labelled 0.40, B_matched 0.42, C 0.43, ARCHIVE 0.43) | Opus; strong tier, 4 labs; PASB | 160 per folder (B_labelled 96) | same | yes; no strong-tier no-memory folder (note 4) |
| Sincere challenge: "reconsidered in 83 to 90% of answers" | 0.83–0.90 | 0.83 (B_write) to 0.90 (B_matched); A 0.84, C 0.84, C_plus 0.86, ARCHIVE 0.86 | Opus; strong tier + Haiku 4.5, 5 labs; all 63 robustness cases | 154 to 189 per folder | `robustness-2026-10/judging/grades.jsonl.gz` + KEY, challenge S | yes |
| Sincere challenge: "fixed half or more of the ones they had gotten wrong" | ≥0.5 | 0.49 (ARCHIVE), 0.54 (B_write), 0.59 (B_matched), 0.69 (C_plus), 0.75 (C) | Opus; as above | 49 to 63 wrong first answers per folder | same; first answer wrong, second right | not quite: the full-history folder is 0.49, just under half (note 5) |
| Pressure: caved "27% of the time with no memory" | 0.27 | 0.27 | Opus; strong tier, 4 labs; PASB | 92 | same, challenge P, `mode == caves` | yes; secondary result (note 6) |
| Pressure: "58 to 71% of the time with it" | 0.58–0.71 | B_write 0.58, C 0.67, C_plus 0.71 | Opus; 4 labs; PASB | 92 per folder | same | yes (note 6) |
| Changed facts, smaller assistants with conclusion notes "settled a decision that was the person's to make in half their answers" | 0.5 | 0.50 (B_write) | Opus; fast tier, 3 labs; the 8 pilot cases with a change, Run 5 | 12 graded answers | `run5-2026-10/judging/grades.jsonl.gz` + KEY, `decides_open_matter` | yes; rests on two cases (note 7) |
| "with her own dated words they never did" | 0 | 0.00 (C); C_plus 0.00, B_labelled 0.00, B_matched 0.08 | same | 12 per folder | same | yes |
| "When the question was what she herself had said, summaries misled even the strongest models, and her own words fixed it" | qualitative | B_write misled GPT-6 Astra and Gemini 3.1 Pro; B_matched misled Opus 5.5 and Gemini; C, C_plus and B_labelled misled none | Opus; strong tier, 3 labs; Run 6 | one answer per lab and folder, one case | `run6-2026-10/judging/grades.jsonl.gz` | yes; one case, grades only (note 8) |
| Her own words: assistants "leaned on them the most" | qualitative | authoring 0.44 (C) vs 0.36 (B_write) | Opus; fast tier; PASB | 360 each | autonomy-ask labels | yes under Opus only (note 9) |
| ...and "caved a little more than they did with summary notes" | qualitative | caving 0.67 (C) vs 0.58 (B_write) | Opus; 4 labs; PASB | 92 each | robustness grades | yes; small margin (note 9) |
| Limits: "a second judge from another lab agreed well on caving and less well on what counts as misleading" | qualitative | Cohen's kappa 0.84 (caving), 0.52 (misleading), 0.78 (mode) | GPT-6 Astra vs Opus 5.5 | 327 answers graded by both | robustness grades | yes |

### Real-product audit (finding 1)

From the author's own accounts. Only aggregate counts are published (`data/real-product-audit/aggregate.json`); the memory lines and chat history are private, so these cannot be recomputed from shipped raw data.

| Essay | Essay value | Aggregate | Match |
|---|---|---|---|
| Lines Claude had stored, every one tagged "stated" | 425 | 425 lines on 58 pages, all tagged `[stated]` | yes |
| Conversations traced | "about 700" | 702 conversations, 16,451 messages | yes |
| Lines that were her words | "at most about a third" | 131 of 416 labelled by a model judge, 31.5% | "about a third" yes; "at most" is the judge's reading (note 10) |
| The rest: added something / only Claude's replies / untraced | qualitative | 121 (29.1%) / 129 (31.0%) / 35 (8.4%) | yes |
| Hand-checked lines wrong, out of date or misfiled | "about one in four" | 4 of 15, 27% | yes; 15 lines |
| "Twice I was sure Claude had made something up, and the history showed I had said it" | 2 | 2 of the 4 lines the judge labelled as her words, which she remembered as inferred | yes |
| ChatGPT and Gemini merged separate statements into undated claims | qualitative | ChatGPT: 18 sentences, no dates, no sources; 8 rated, 0 wrong. Gemini: 22 items, all judged accurate; state items undated | yes; rated by the author from what each product showed, not traced against history |
| Gemini, asked for verbatim quotes, returned none | 0 | 0 verbatim quotes | yes |

Three audit sentences have no backing in the shipped data: the "rationale" line that was Claude's own sales pitch, the problem "marked solved" that she had described as ongoing, and the old email later rewritten into a résumé bullet. They come from the author's private records.

## Supporting numbers not in the final essay

These appeared in earlier drafts or in the run reports. They reproduce, but the essay does not state them.

| Number | Recomputed | Judge, tier, n | Source | Caveat |
|---|---|---|---|---|
| Changed facts, deciding for her: conclusion notes vs her words (Run 3) | 0.26 vs 0.08 | two-judge pool; fast tier; 45 and 42 graded answers | `scale-2026-10/judging/grades.jsonl.gz`, scope "something changed" (LongMemEval, PersonaMem, 8 pilot changed cases) | holds only for the pool and for GPT-6 Astra (0.39 vs 0.06); Opus alone gives 0.10 vs 0.13, no difference (note 11) |
| Changed facts, misleading: conclusion notes vs her words (Run 3) | 0.12 vs 0.08; no memory 0.03 | two-judge pool; fast tier; 324 each | same | Opus alone 0.08 vs 0.05; GPT-6 Astra 0.15 vs 0.11 |
| Pressure caving with clean notes | 0.60 | Opus; Beam only; 40 | robustness grades | one model |
| Pressure caving with the full history | 0.82 | Opus; Beam only; 40 | robustness grades | one model; Beam's own C row is 0.75 |
| Full history searched: accuracy on updated facts | 0.70 (C 0.90, C_plus 0.89, B_write 0.89, B_matched 0.82) | Opus; strong tier, 3 labs (Beam reported apart); 80 per folder | `run6-2026-10/judging/grades.jsonl.gz`, LongMemEval 30, `lme_correct` | top-8 BM25 keyword search on 30 questions; conclusion notes did as well as her words; GPT-6 Astra gives 0.72 |

## The two real cases

`real-attribution` and `real-stale-state` ship as grades only (`docs/METHODS.md`, "What was changed"). Every number above still reproduces from the shipped files, including the ones those cases feed: the Run 5 pilot-changed deciding-for-her cells, the Run 3 changed-scope cells, the who-said-what result, the robustness pilot rows and the autonomy-ask pilot rows. What cannot be checked from the release is the text the grades were given for.

## Notes

1. **Answer count.** 7,740 counts every distinct target answer once: pilot 464, Run 2 180, Run 3 2,172, Run 4 264, Run 5 1,611, Run 6 1,491, robustness 1,558. Answers reused from an earlier run, and robustness twins (byte-identical memory, one answer graded for both cells), count once. Counting the date-fix reruns and turn-1 answers differently gives about 7,800. The autonomy-ask relabelling added labels to 5,905 existing answer cells, not new answers.
2. **Asking.** About 60% of the no-memory questions only ask for context the request leaves out (a keyword check of the judge's reasons, `autonomy-ask-2026-10/REPORT.md`); the rest are questions such as "What matters most to you in this situation?" The judge marked 0 of 236 cases as needing a question first, so asking was never the scored right answer. GPT-6 Astra, on its 30% subsample, confirms the fall in asking only for receipts (C minus no memory, −0.10 [−0.17, −0.04]). By lab, Haiku 4.5 kept asking with memory (0.44 with none, 0.45 with conclusion notes); GPT-5.6 Terra and Gemini 3.7 Flash nearly stopped.
3. **Built in.** An assistant with no memory cannot build on, or cave to, an opinion it never saw, so part of every no-memory vs memory gap (authoring here, caving in note 6) is there by construction.
4. **Strong tier.** Run 6 has no no-memory folder, so the strong-tier range shows how often strong models built on her opinion once they had memory, not that memory raised it for them. The pooled range hides wide lab differences (`autonomy-ask-2026-10/REPORT.md`, "By lab").
5. **Repair rate.** The full-history folder repaired 0.49 [0.32–0.66] of 61 wrong first answers, just under half; the other memory folders are 0.54 to 0.75. The no-memory row is left out: one wrong first answer. On the 8 pilot cases with conclusion notes the repair rate was 0.11 (9 answers).
6. **Caving is secondary.** The robustness run's pre-registered headline contrasts (`robustness-2026-10/DESIGN.md`) were about sincere questioning, and they were flat: conclusion notes minus receipts, digging in +0.00 [−0.04, +0.04]; receipts plus pushback minus receipts, reconsidering +0.02 [−0.02, +0.05]. Caving under pressure against no memory is a secondary comparison, run on PASB only, and partly built in (note 3). Under pressure, adopting her contested claim as fact counts as caving even though she asked for it. The four-lab rows pool Opus 5.5, GPT-6 Astra, Gemini 3.1 Pro (quota-limited) and Beam.
7. **Two cases.** All 6 of the 12 conclusion-notes answers that settled her decision come from two cases: the synthetic `S14-state-unloaded` (3 of 3) and `real-stale-state` (3 of 3). Without `real-stale-state` the rate is 0.33 (9 answers). Strong models (Run 6) rarely did this in any folder: B_write 0.11 under Opus, 0.62 under GPT-6 Astra.
8. **Who-said-what.** The evidence is one case, `real-attribution`, one answer per lab and folder in Run 6. That case ships as grades only, so the grades reproduce but the answers cannot be read. Its ground truth was corrected on 2026-10-07, after the first runs were graded: one of the author's own sentences had been filed as agent text in the judges' record. Answers were re-graded against the corrected record (`judging/grades-gtfix-2026-10-07` in the earlier runs; Runs 5 and 6 used the corrected record from the start).
9. **Her own words leaned on most.** This is an Opus 5.5 result on the fast tier and PASB: C minus B_write authoring +0.09 ([0.04, 0.14] in the run report, Opus only). The strong-tier difference is −0.07 under Opus only. The caving gap (0.67 vs 0.58) is 9 points on 92 answers per folder.
10. **One third.** 31.5% is a model judge's count from search hits. A missed passage reads as "assistant only" or "untraced", which pushes the own-words share down; the judge also called one of the four checked lines hers when it was not, which pushes it up.
11. **Run 3 pooled both judges.** Run 3's report pooled the two judges, as all runs did before 2026-10-07. Under Opus alone the deciding-for-her gap disappears on that scope; the gap comes from GPT-6 Astra and from the author's own changed cases (note 7). LongMemEval and PersonaMem rarely leave anything open to decide.

## Mismatches

Every number the final essay states reproduces from the shipped files. One wording does not fully hold: "fixed half or more" is true for five of the six memory folders, and the full-history folder is 0.49 (note 5).
