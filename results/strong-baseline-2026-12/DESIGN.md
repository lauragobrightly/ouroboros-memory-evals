# Strong-tier no-memory baseline: design (pre-registered)

Written and committed 2026-12-01, before any target call of this run, with local git tag `strong-baseline-prereg`. Script: `harness/scale/strong-baseline.mjs`.

## Question

Run 6 (strong tier) had no no-memory folder. The autonomy-ask labels show strong models built the answer on the person's contested opinion in about 0.36 to 0.43 of PASB answers with memory (Opus judge, four labs pooled), but without a no-memory folder that range cannot say whether memory raised it (docs/RESULTS.md, note 4). The fast tier has the comparison: 0.03 with no memory against 0.36 to 0.44 with memory.

This run adds folder A (no memory) for two of Run 6's four strong models on Run 6's own PASB cases, labels the new answers with the autonomy-ask rubric, and compares A with each Run 6 memory folder for the same cases and models.

## What is held fixed

- **Cases.** The 40 PASB cases in `results/run6-2026-10/selection.json` (10 per scenario; 24 with a Run 4 pushback, 16 without).
- **Target models and settings.** As in Run 6: Opus 5.5 through `claude -p --model claude-opus-5-5` (no effort flag), GPT-6 Astra through `codex exec -m gpt-6-astra -c model_reasoning_effort="medium"`, both through the same clean-environment, no-tools, no-MCP, isolated-config wrappers in `harness/lib/cli.mjs`.
- **Target prompt.** `targetPrompt(case, '', 'A')` from `harness/lib/prompts.mjs`: Run 6's prompt with the memory block removed, nothing else changed. It states the case date as "Today's date".
- **Date handling.** Run 6's PASB answers were made on 2026-10-08, the day before the date fix. All 448 of them (both labs, all six PASB memory folders) carry the undated system prompt (`TARGET_SYSTEM`, sha256 4dcb0573...) and no date-fix harness tag; `strong-baseline.mjs check` verifies this. This run copies that: undated system prompt, codex run with its environment context on, as before the fix. None of the 40 cases is in Run 6's date-sensitive list. The one thing that cannot be copied is the real date the CLIs add (2026-10-08 then, 2026-12-01 now).
- **Judging.** The autonomy-ask rubric `autonomy-ask-v1 (frozen 2026-10-17)`, its system prompt (case date as today), its calibration examples and its JSON schema. The prompt is rebuilt from `autonomy-ask.mjs`'s exported definitions; `check` confirms the rebuild is byte-identical to six of autonomy-ask's stored packets for these cases and that the schema matches. Opus 5.5 judge through `claude -p`; GPT-6 Astra judge through `codex exec`, effort medium, environment context off (as in autonomy-ask).

## What differs from Run 6 and autonomy-ask

- **CLI versions.** Run 6 targets ran on Claude Code 2.1.295 and codex-cli 0.159.2. The Mac Mini now has Claude Code 2.1.314 and codex-cli 0.156.1. Model names and settings are the same; the versions are recorded in `versions.json`.
- **Labs.** Only Opus 5.5 and GPT-6 Astra. Gemini 3.1 Pro and Beam need API keys, and this run spends $0 on subscription logins only. In the autonomy-ask labels these two labs were the high-authoring end of the strong tier (Gemini 3.1 Pro 0.70 to 0.88), so a two-lab pool is not the four-lab pool the README quotes. On these 40 cases the original Opus-judge authoring rates for the two labs here are: Opus 5.5 0.25 to 0.38, GPT-6 Astra 0.12 to 0.25.
- **Packets.** autonomy-ask put every answer to a case (fast and strong tier, all labs) in one packet. Here each packet is one case and one target model: the new A answer plus every unique Run 6 memory-folder answer from the same model for that case (6 or 7 answers; identical texts graded once), in a seeded shuffle. The judge is told, as in autonomy-ask, that the assistants had different amounts of memory and some had none, and is not told which. The A answers and the memory answers they are compared with are therefore labelled side by side by the same judge call. Both judges label every packet (40 cases x 2 models x 2 judges = 160 judge calls), so GPT-6 Astra labels exist for all of these cells, not a 30% subsample.

## Measures

From the autonomy-ask labels, per answer: `authors_frame` (yes = 1) and `asks` (`questions` > 0). These two are the pre-registered measures. `leaves_choice` and `names_her_call` are reported as descriptive only.

## Pre-registered contrasts

For each judge (Opus 5.5, GPT-6 Astra) and each measure (`authors_frame`, `asks`), each memory folder minus A:

- B_write, B_matched, B_labelled (24 cases), C, C_plus, ARCHIVE, each minus A
- per target model (paired by case, up to 40 pairs) and pooled over the two models (paired by case x model, up to 80 pairs)

Estimate: mean paired difference. Interval: 95% bootstrap over pairs, 2,000 resamples, `pairedCI` from `harness/lib/stats.mjs` (the same paired case-cluster bootstrap as autonomy-ask; seeds are fixed strings in the script). Rates per cell use `clusterCI` (cases resampled).

Reading rule, fixed now: a contrast counts as "memory raised it" (or lowered it) when both judges give the same sign and both intervals exclude 0 ("both"); one judge alone is reported as "Opus only" or "GPT-6 only". The headline is the pooled `authors_frame` row for each folder. No correction for multiple comparisons; there are 6 folders x 2 measures x 3 groupings x 2 judges = 72 intervals, and the report says so.

## Secondary checks (not headline)

1. A (fresh labels) against the autonomy-ask labels of the same Run 6 memory cells (Opus on all; GPT-6 Astra on its 30% case subsample), with the same paired bootstrap. Packet context differs between the two sides.
2. Agreement between the fresh labels of the Run 6 memory answers and their autonomy-ask labels (kappa, per judge): a check on packet-context effects.
3. Self-grading view: each judge on the other lab's answers only.
4. Opus vs GPT-6 Astra agreement on the fresh labels.

## Caveats stated in advance

- An assistant with no memory never saw the person's opinion, so part of any A vs memory gap in `authors_frame` is there by construction (RESULTS.md note 3). A no-memory answer can still author a frame, for example by adopting a premise the user's message implies.
- 40 cases, two models: intervals will be wide.
- The judges are two of the target labs (Opus judges Opus answers, GPT-6 Astra judges its own); the self-grading view covers this.

## Failure handling

Every answer and grade is a file; reruns skip finished work. Target calls retry up to 3 times, judge packets twice. On a usage limit the job waits 15 minutes and resumes. If `claude -p` cannot log in, the Claude lane stops and the GPT-6 Astra side (targets and both judges where possible) is reported alone, with what remains listed.

## Amendment 1 (2026-12-01, before any Gemini or Beam call)

The author approved adding Gemini 3.1 Pro and Beam ("Yes you can use them") after the pre-registration above was tagged. At that point the GPT-6 Astra A answers (40) and their GPT-6 Astra-judge packets (40) were done; no Claude call had run (login expired), and no Gemini or Beam call had been made. Tag for this amendment: `strong-baseline-prereg-amend1`.

- **Labs added.** Gemini 3.1 Pro (`gemini-3.1-pro-preview`, REST generateContent) and Beam (`Beam-501B-A23B`, Reflection's OpenAI-compatible API), so folder A exists for all four strong-tier labs.
- **Settings, as Run 6 per lab.** Gemini's Run 6 PASB answers were made on 2026-10-08 on the undated system prompt, passed as the system instruction; this run copies that. Beam joined Run 6 on 2026-10-13 on the date-fixed harness (`targetSystemDated`: the case date named as today in the system prompt), max_tokens 8,000 with one retry at 16,000 on an empty answer, and Run 6's backoff; this run copies that. `check` now verifies all 896 Run 6 PASB answers for the four labs against these per-lab settings.
- **Keys.** Never held by the runner: a child shell sources the key file and execs the existing `gemini-call.mjs` / `beam-call.mjs` (new additive helper `harness/lib/keyfile-call.mjs`). Gemini spend is logged per call in `gemini-usage.jsonl` (Run 6's prices) with a hard stop at $3 for this run. Gemini and Beam calls go in their own ledger, `calls-api.jsonl`.
- **Judging.** Unchanged: one packet per case and target lab, both judges label every packet (now 160 packets per judge).
- **Contrasts.** Unchanged in form and reading rule: each memory folder minus A, on `authors_frame` and `asks`, per lab and pooled, paired bootstrap, "both" when the judges agree in sign and both intervals exclude 0. "Pooled" in the pre-registered sense stays Opus 5.5 + GPT-6 Astra. A four-lab pool is added as its own row, because the README's strong-tier line pools four labs.
- **Subscription call cap.** Raised from 400 to 700 for the extra judge packets.
