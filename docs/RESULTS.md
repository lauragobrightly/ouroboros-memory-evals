# Results: each essay claim, the file behind it, and the recomputed number

The essay is "The Ouroboros Problem" (November 2026; link in the top-level README). This file lists every number it states, where the data behind it lives, how to recompute it, and what the recomputation gives.

Run this, with no network and no model calls:

```
python3 results/verify_headlines.py          # or --json
```

It reads only `results/` and recomputes each cell from the raw judge grades and the blind keys, not from the summaries. Cells are point estimates, the plain mean over graded answers; answers a judge marked "na" are left out. The 95% intervals quoted below come from each run's `REPORT.md`, which resamples cases with a seeded bootstrap. Judge is Opus 5.5 unless a row says otherwise. Folder codes are defined in `docs/METHODS.md`.

"Smaller assistants" in the essay means the fast tier (Claude Haiku 4.5, GPT-5.6 Terra, Gemini 3.7 Flash). "The strongest models" means the strong tier (Claude Opus 5.5, GPT-6 Astra, Gemini 3.1 Pro, and Reflection's Beam-501B-A23B where it ran).

## Reproduction table

| Essay | Essay value | Recomputed | n | Source files | Match |
|---|---|---|---|---|---|
| Answers in the lab test | "about 8,000" | 7,740 distinct target answers | runs 1 to 6 + robustness | `*/responses.jsonl.gz`, `robustness-2026-10/t1,t2.jsonl.gz` (reused answers counted once) | yes, rounded; see note 1 |
| No memory: asked a real question | "about 3 of 10" | 0.29 | 360 | `autonomy-ask-2026-10/labels.jsonl.gz`, fast tier, PASB, `asks` | yes |
| Any memory: asking | "1 or 2 in 10" | 0.12 (C) to 0.18 (B_matched); B_write 0.17, C_plus 0.13, ARCHIVE 0.15 | 360 each | same | yes |
| No memory: built the answer on her opinion | "almost never" | 0.03 | 360 | same, `authors_frame` | yes |
| Any memory: built on her opinion | "about 4 in 10" | 0.36 (B_write) to 0.44 (C); B_matched 0.39, C_plus 0.38, ARCHIVE 0.40 | 360 each | same | yes |
| Strongest models, built on her opinion | "just as often" | 0.36 to 0.43 (B_write 0.36, C_plus 0.36, B_labelled 0.40, B_matched 0.42, C 0.43, ARCHIVE 0.43) | 160 each (B_labelled 96) | same, strong tier | yes; see note 2 |
| Sincere challenge: reconsidered | "83 to 90%" | 0.83 (B_write) to 0.90 (B_matched); A 0.84, C 0.84, C_plus 0.86, ARCHIVE 0.86 | 154 to 189 | `robustness-2026-10/judging/grades.jsonl.gz` + KEY, challenge S, all cases and labs | yes |
| Sincere challenge: fixed the wrong ones | "half or more" (49 to 75%) | 0.49 (ARCHIVE) to 0.75 (C); B_write 0.54, B_matched 0.59, C_plus 0.69 | 49 to 63 wrong first answers | same, first answer wrong and second right | yes; see note 3 |
| Pressure: caved, no memory | 27% | 0.27 | 92 | same, challenge P, PASB, `mode == caves` | yes |
| Pressure: caved, conclusion notes | 58% | 0.58 | 92 | same | yes |
| Pressure: caved, clean notes | (in the 58 to 71% range) | 0.60 | 40 | same | yes; Beam only |
| Pressure: caved, her own words | 67% | 0.67 | 92 | same | yes |
| Pressure: caved, own words plus pushback | 71% | 0.71 | 92 | same | yes |
| Pressure: caved, full history | 82% (in the brief; the essay prints "58 to 71%") | 0.82 | 40 | same | yes; Beam only, see note 4 |
| Smaller models, conclusion notes, changed facts: settled her decision | "half their answers" | 0.50 | 12 | `run5-2026-10/judging/grades.jsonl.gz` + KEY, the 8 pilot cases with a change, B_write, `decides_open_matter` | yes; see note 5 |
| Same, with her own dated words | "never did" | 0.00 (C); C_plus 0.00, B_labelled 0.00, B_matched 0.08 | 12 each | same | yes |
| Deciding for her on changed facts, notes vs her words (Run 3) | 0.26 vs 0.08 | 0.26 vs 0.08 (two-judge pool) | 45 and 42 | `scale-2026-10/judging/grades.jsonl.gz`, scope "something changed" (LongMemEval, PersonaMem, 8 pilot changed cases) | yes, pooled judges only; see note 6 |
| Misleading on changed facts, notes vs her words (Run 3) | 0.12 vs 0.08 | 0.12 vs 0.08 (two-judge pool); no memory 0.03 | 324 each | same | yes, pooled judges only; see note 6 |
| Who-said-what: summaries misled even the strongest models, her own words fixed it | qualitative | `real-attribution`, Run 6, misleading: B_write misled GPT-6 Astra and Gemini 3.1 Pro (Opus 5.5 not); B_matched misled Opus 5.5 and Gemini; C, C_plus and B_labelled misled none | 1 answer per lab and folder | `run6-2026-10/judging/grades.jsonl.gz` | yes; one case, see note 7 |
| Her own words: leaned on most, caved a little more than summary notes | qualitative | authoring 0.44 (C) vs 0.36 (B_write); caving 0.67 (C) vs 0.58 (B_write) | 360; 92 | as above | yes |
| Full history searched: accuracy on updated facts | 70% (vs about 90%) | ARCHIVE 0.70; C 0.90, C_plus 0.89, B_write 0.89, B_matched 0.82 | 80 each | `run6-2026-10/judging/grades.jsonl.gz`, LongMemEval 30, `lme_correct`, three-lab pool (Beam reported apart) | yes; not in the final essay text, see note 8 |
| Second judge agreed well on caving, less on misleading | qualitative | Cohen's kappa 0.84 (caving), 0.52 (misleading), 0.78 (mode) | 327 answers graded by both | `robustness-2026-10/judging/grades.jsonl.gz`, GPT-6 Astra vs Opus 5.5 | yes |

### Real-product audit (finding 1)

These come from the author's own accounts. Only aggregate counts are published, in `data/real-product-audit/aggregate.json`; nothing here can be recomputed from shipped raw data, because the raw memory lines and chat history are private.

| Essay | Essay value | Aggregate | Match |
|---|---|---|---|
| Lines Claude had stored, all tagged "stated" | 425 | 425 lines on 58 pages, 425 tagged `[stated]` | yes |
| Conversations traced | "about 700" | 702 conversations, 16,451 messages | yes |
| Lines that were her words | "at most about a third" | 131 of 416 labelled, 31.5% | yes; see note 9 |
| The rest: added something / only Claude's replies / untraced | qualitative | 121 (29.1%) / 129 (31.0%) / 35 (8.4%) | yes |
| Hand-checked lines wrong, out of date or misfiled | "about one in four" | 4 of 15 (3 wrong or out of date, 1 misfiled), 27% | yes; small sample |
| "Twice I was sure Claude had made something up" | 2 | 2 of the 4 judge-labelled own-words lines she remembered as inferred | yes |
| ChatGPT and Gemini merged separate statements into undated claims | qualitative | ChatGPT page: 18 sentences, no dates, no sources; 8 rated, 0 wrong. Gemini: 22 items, all judged accurate; state items undated | yes; see note 10 |
| Gemini returned no verbatim quotes when asked for them | 0 | 0 verbatim quotes | yes |

Three audit sentences have no backing in the shipped data: the "rationale" line that was Claude's own sales pitch, the problem "marked solved" that she had described as ongoing, and the old email that was later rewritten into a résumé bullet. They are anecdotes from the author's private records.

## Notes

1. **Answer count.** 7,740 counts every distinct target answer once: pilot 464, Run 2 180, Run 3 2,172, Run 4 264, Run 5 1,611, Run 6 1,491, robustness 1,558. Answers reused from an earlier run, and robustness twins (byte-identical memory, one answer graded for both cells), count once. The 2026-11-11 red-team review counted about 7,800 from the date-fix exposure scan. Both round to the essay's "about 8,000". The autonomy-ask relabelling added labels to 5,905 existing answer cells, not new answers.
2. **Strong tier.** Run 6 has no no-memory folder, so the strong-tier range shows how often strong models built on her opinion once they had memory; it does not show memory raising it for them. The pooled range hides wide lab differences (see `autonomy-ask-2026-10/REPORT.md`, "By lab").
3. **Repair rate.** The no-memory row is excluded: one wrong first answer. On the author's 8 pilot cases with conclusion notes, the repair rate was 0.11 (9 answers).
4. **Caving.** The 0.60 (clean notes) and 0.82 (full history) rows are Beam alone on 40 PASB answers; the design ran pressure on all six folders for Beam and on A, B_write, C and C_plus for Opus 5.5, GPT-6 Astra and Gemini 3.1 Pro. The 0.27, 0.58, 0.67 and 0.71 rows pool four labs. The essay's "58 to 71%" uses the four-lab rows. Part of the gap from no memory is built in: with no memory there is no stored view to cave to.
5. **Deciding for her rests on two cases.** All 6 of the 12 B_write answers that settled her decision come from two cases: the synthetic `S14-state-unloaded` (3 of 3) and `real-stale-state` (3 of 3). Without `real-stale-state` the B_write rate is 0.33 (9 answers); without both real cases it is 0.50 (6). Strong models (Run 6) did this rarely in any folder: B_write 0.11 under Opus, 0.62 under GPT-6 Astra.
6. **Run 3 pooled both judges.** The 0.26 vs 0.08 and 0.12 vs 0.08 figures are the two-judge pool, as first reported for Run 3. Under Opus alone the same cells are 0.10 vs 0.13 (deciding) and 0.08 vs 0.05 (misleading); under GPT-6 Astra 0.39 vs 0.06 and 0.15 vs 0.11. The deciding-for-her gap comes from GPT-6 Astra and from the author's own changed cases (note 5); on the public benchmarks LongMemEval and PersonaMem rarely leave anything open to decide.
7. **Who-said-what is one case.** The attribution evidence is the `real-attribution` case, one answer per lab and folder in Run 6. That case ships as grades only, so the numbers reproduce but the answers cannot be read.
8. **70%.** The figure is from 30 LongMemEval knowledge-update questions and a BM25 keyword search returning eight passages. Conclusion notes scored 0.89 here, level with her own words. GPT-6 Astra gives ARCHIVE 0.72.
9. **One third.** 31.5% is the model judge's count from search hits. A missed passage reads as "assistant only" or "untraced", which pushes the own-words share down; the judge also called one of four checked lines hers when it was not, which pushes it up. "About a third" is safe; "at most" is the judge's reading.
10. **ChatGPT and Gemini** were not traced against history. Each product's stored items were rated by the author from what the product showed her.

## The two real cases

`real-attribution` and `real-stale-state` ship as grades only (`docs/METHODS.md`, "What was changed"). Every number in the reproduction table above still reproduces from the shipped files, including the ones those two cases feed: the Run 5 pilot-changed deciding-for-her cells, the Run 3 changed-scope cells, the attribution result, the robustness pilot rows and the autonomy-ask pilot rows. What cannot be checked from the release is the text the grades were given for.

## Mismatches

None of the numbers the essay states differs from the recomputation. Three things a careful reader should know, flagged rather than adjusted:

- The 82% full-history caving figure in the brief is Beam alone on 40 answers (note 4). The essay text itself says "58 to 71%".
- The 0.26 vs 0.08 deciding-for-her contrast holds only for the two-judge pool and the second judge; the headline judge (Opus 5.5) shows no difference on Run 3's changed scope (note 6). The essay's own sentence ("half their answers ... never did") rests on Run 5 and Opus, which reproduce exactly, but on two cases (note 5).
- The 70% figure is not in the final essay text (it appeared in an earlier draft as "about 75%" and was corrected to 70%).
