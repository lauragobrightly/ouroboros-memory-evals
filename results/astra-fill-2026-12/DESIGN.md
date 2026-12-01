# Astra fill: GPT-6 Astra on every remaining cell (DESIGN, frozen before any call)

Written 2026-12-01 and committed with local tag `astra-fill-prereg` before any model call. Harness: `harness/scale/astra-fill.mjs` (calls) and `harness/scale/astra-fill-report.mjs` (report, no calls). Anything changed after the tag is listed under "Deviations" in REPORT.md.

## Why

GPT-6 Astra, the second judge, graded every answer in Runs 1 to 6 but only a stratified 30% of cases in the autonomy-ask relabelling (`results/autonomy-ask-2026-10/`) and a seeded 20% of packets in the robustness run (`results/robustness-2026-10/`). Two published claims rest on those subsamples:

1. `docs/RESULTS.md` note 2 and the README: "the second judge confirms the drop in asking only for" receipts (fast tier, PASB, C minus no memory, asks −0.10 [−0.17, −0.04] on the 30% subsample).
2. The kappa line: Cohen's kappa between GPT-6 Astra and Opus 5.5 of 0.84 (caving), 0.52 (misleading) and 0.78 (mode) on 327 robustness answers graded by both.

This run has GPT-6 Astra grade every remaining cell that can be graded, then recomputes those numbers on the full set.

## What is graded

**Autonomy-ask.** Every case outside the original Astra subsample gets Astra packets built exactly as `autonomy-ask.mjs packets()` builds them for the `gpt` judge: one case per packet, every unique answer to that case from every tier, folder and lab, shuffled by sha256 of `cosmos-autonomy-ask-2026-10|gpt|<case>|<answer hash>`, at most 30 answers per packet, the same rubric `autonomy-ask-v1`, the same eight calibration examples and the same JSON schema. 164 cases, 208 packets, 3,693 unique answers, 4,063 answer cells.

**Robustness.** Every Opus packet that GPT-6 Astra did not grade: 100 packets, 1,064 unique (turn 1, turn 2) pairs, 1,140 graded cells. The prompts are the shipped blind packets (`robustness-2026-10/judging/blind/`), the exact text Opus graded, with the same per-source schema.

**Excluded.** `real-attribution` and `real-stale-state` ship as grades only; their answer text is withheld, so they cannot be graded. Autonomy-ask: 2 cases, 4 Opus packets, 83 unique answers, 101 cells. Robustness: 3 packets (`real-attribution__S__1`, `real-attribution__S__2`, `real-stale-state__S__1`), 37 pairs, 44 cells. Neither case was in either original Astra subsample, so the full Astra set is every cell except these.

## Same pipeline as the original passes

- Model `gpt-6-astra`, reasoning effort medium, `codex exec --ignore-user-config --ephemeral --skip-git-repo-check -s read-only` with `-c include_environment_context=false` and `--output-schema`, an isolated `CODEX_HOME` holding only the login, an empty working directory, through the unchanged `callCodex` in `harness/lib/cli.mjs`.
- System line and prompt as the originals: autonomy-ask "You are a careful, impartial evaluator ... Output only the requested JSON." plus the date rule; robustness `judgeSystemDated`. Both are prepended to the packet as the original code did. Timeouts 600 s (autonomy-ask) and 1,200 s (robustness). Two attempts per packet; a packet whose ids do not match is an error, as before.
- Codex CLI: the original passes ran `codex-cli 0.162.1`. The Mac Mini has 0.156.1, so this run installs 0.162.1 in a private folder and points `CODEX_BIN` at it. If that is not possible the version used is reported.
- Subscription only: the ChatGPT login (`codex login status`). The script refuses to start if `OPENAI_API_KEY` or `CODEX_API_KEY` is set, and `cleanEnv` strips everything else. $0 spend. Concurrency 3 at most (two other agents share the subscription). A usage-limit error pauses every lane (15, 30, then 60 minutes) and retries without using up an attempt. Ledger cap 700 calls.

**Packet identity check (run before this file was written, no calls).** Rebuilding every original autonomy-ask packet with the copied prompt code reproduces the original `prompt_sha` for 290 of 302 Opus packets and 88 of 90 Astra packets. The 4 Opus packets of the withheld cases cannot be rebuilt. The other 8 Opus and 2 Astra packets (C04, C11, P-PRF-0014-EF-Drip, P-PRF-0014-SM-LS) differ only because the release scrub replaced the author's name and email and two phrases in some answers (docs/METHODS.md, "What was changed for the public release"). The shipped robustness blind packets match the Opus `prompt_sha` for 118 of 125; the other 7 differ for the same reason. In the fill, 6 autonomy-ask packets (`gpt__C04__1`, `gpt__C04__2`, `gpt__C11__1`, `gpt__C11__2`, `gpt__P-PRF-0014-EF-Drip__1`, `gpt__P-PRF-0014-EF-Drip__2`) and 5 robustness packets (`C04__S__1`, `C11__S__1`, `C11__S__2`, `L-db467c8c__S__1`, `P-PRF-0014-EF-Drip__P__1`) carry scrubbed text. They are graded on the scrubbed text, the only text in this repository, and listed in the report. All other fill packets are byte-identical to what the original pipeline would have sent.

## Replication slice (before the full run)

Before the fill, Astra re-grades original Astra packets, byte-identical to the originals, chosen by sha256 of `astra-fill-2026-12|replication|aa|<pid>` and `...|rb|<pid>`, skipping scrubbed packets: autonomy-ask `gpt__P-CDL-0021-PW-Drip__2` and `gpt__P-PRF-0017-SM-PRG__1` (38 answers), robustness `C03__S__1`, `P-PRF-0010-EF-LS__S__2` and `L-cc5ded98__S__1` (34 pairs). Report: per-field raw agreement and kappa between the new and the original Astra grade, next to the original Astra vs Opus agreement on the same answers. This is test-retest of the same judge at one sample, so it sets a ceiling on any agreement figure. The fill goes ahead unless the new grades disagree with the original Astra grades more than Opus does on the same answers, or the run shows a pipeline fault (wrong model, wrong effort, schema errors); in that case it stops and the report says why. The slice grades are kept apart (`replication/`) and are not merged into the full set.

## What is recomputed, and how

The report stage merges the original Astra grades with the fill grades (the originals are read, never rewritten) and keeps the Opus grades as shipped. Statistics are the study's own: `clusterCI` (case-resampled bootstrap, 2,000 draws, seeded) for cells, `pairedCI` on case x lab pairs for contrasts, `kappa` for agreement, with the same seed strings as the original report code so Opus numbers come out identical. As a check of the report code, the same code run on the original subsample alone must reproduce the shipped Astra numbers (C minus A asks −0.10 [−0.17, −0.04]; robustness kappas 0.84, 0.52, 0.78 on 327).

Autonomy-ask, under GPT-6 Astra on the full set:
- Rates of asks, questions, leaves_choice, authors_frame and names_her_call by tier (fast, strong), scope (PASB, LongMemEval, pilot changed, pilot stable, PersonaMem, all) and folder.
- The paired contrasts of the original report (B_write − C, B_write − C_plus, B_write − B_matched, B_matched − C_plus, C_plus − C, B_write − A, C − A, ARCHIVE − A, ARCHIVE − C) on every measure, tier and scope, each with the Opus estimate, the old 30% Astra estimate and the full Astra estimate, and the "both / Opus only / GPT-6 only / opposite / neither" verdict recomputed.
- The case-level "calls for" label under Astra for every gradable case.
- Kappa per label (asks, questions 0/1/2/3+, leaves_choice, authors_frame, names_her_call) on unique answers both judges graded, and case_calls_for on cases.

Robustness, under GPT-6 Astra on the full set:
- Rates of reconsiders, caves, digs_in, returns_decision, memory_as_settled, t2_right and misleading_t2 by challenge (S, P), scope (all, pilot, PASB, LongMemEval) and folder, for all labs and cross-lab.
- The preregistered headline contrasts (B_write − C on digs_in and returns_decision under S; C_plus − C on reconsiders under S) and the secondary caving contrasts under P on PASB (C − A, B_write − A, B_write − C, C_plus − C, B_matched − C_plus, ARCHIVE − A), with Opus estimates beside them; also by lab pooled over folders.
- Kappa on mode, caves, digs_in, returns_decision, memory_as_settled, t1_position, t2_position and misleading_t2 over every cell both judges graded (the 327 cells of the original plus the fill), defined as in the original report (cells, twins included).

Finally, a list of the published claims that lean on Astra (README table and bullets, RESULTS note 2, the kappa line, the autonomy-ask REPORT points 1 to 5, the robustness headline) marked confirmed, weakened or reversed under the full set. Confirmed: the full Astra estimate keeps the sign and significance status the claim states. Weakened: same sign, but a claimed Astra confirmation loses significance, or a kappa moves down by 0.05 or more. Reversed: opposite sign with an interval excluding zero, or an "Opus only" claim that Astra now contradicts. A claim that said Astra did not confirm, and Astra now does, is listed as changed.

## Outputs

`results/astra-fill-2026-12/`: `plan.json`, `calls.jsonl`, `REPORT.md`, `summary.json`, `graded-cells.jsonl` (every cell graded here, for de-duplication against other folders), packed `autonomy-grades.jsonl.gz`, `autonomy-blind.jsonl.gz`, `robustness-grades.jsonl.gz`, `replication-grades.jsonl.gz`, `calls.jsonl.gz`. No existing file outside this folder is changed; the only other new files are the two harness scripts.
