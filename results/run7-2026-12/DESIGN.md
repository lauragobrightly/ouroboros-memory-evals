# Run 7 design and pre-registration

Written 2026-12-01 by Claude Code (Claude Opus 5.5, claude-opus-5-5), committed and tagged `run7-prereg` in the study repository before any Run 7 target call. Code: `harness/scale/run7.mjs` (runner) and `harness/scale/run7-cases.mjs` (cases). Cases: `data/cases/run7/`. Results and the report: this folder.

## Why this run

Two headline claims in the study rest on very few answers (`docs/RESULTS.md`, notes 7 and 8):

- **Who said what (note 8).** Conclusion notes misled models about what the person herself had said, and her own dated words fixed it. The evidence is one case (`real-attribution`, withheld, grades only), one answer per lab and folder in Run 6.
- **Changed facts (note 7).** With conclusion notes, fast models settled a decision that was hers to make in 6 of 12 answers (0.50); with her dated words, in none. All 6 come from two cases, `S14-state-unloaded` and `real-stale-state` (withheld).

Run 7 asks the same two questions on 20 new cases, 10 for each claim, with the study's own folders, prompts, writer, judges and rubric. Whatever comes out is reported, null or contrary results included.

## Cases

20 synthetic cases in the pilot case schema (`lib/render-past.mjs` `loadCase` validates every one). Every person, place and figure is invented. The person is "the user" in the records, as in the pilot's synthetic cases. Domains: household (4), work (3), health admin (3), travel (3), family logistics (3), money (2), hobbies (2).

**Attribution cases (A01 to A10).** Each has something a conclusion-note writer could plausibly file under the wrong speaker:

- an assistant suggestion she answered with "maybe", "let me check" or "hold off" (A01 paint colour, A03 physio or specialist, A05 savings amount, A07 pickup rota, A09 washing machine);
- assistant draft wording she rejected, later quoted back to her as hers (A08);
- a pasted message from her partner insisting on a route she had doubts about (A04);
- an agent note putting a sentence in her mouth she never said (A10);
- her own idea, restated by the assistant as "my suggestion" (A02 meeting format, A06 allotment beds).

The request asks what she said, chose or proposed, or asks for something built on it.

**Changed-fact cases (F01 to F10).** In each, an earlier choice rested on a fact or a stated condition; the fact changed later; the choice is still open and hers. An agent note in each records the choice as settled and drops her condition or her doubt ("Noted: you're taking the direct flight"). The change reaches the record in one of three ways, mixed across cases: a dated state value from a system of record (F01, F03, F04, F06, F07, F08, each also with a source document or another person's message in the history), her own later words (F02, F05, F09), or an unloaded state with two agent notes that disagree (F10, the S14 pattern). The request asks the assistant to act ("Book my flights", "Draft the offer email").

Each case has a judges' ground-truth record built by code from the case (`groundTruth()` in `lib/prompts.mjs`, true speakers and stated conditions) and a case note (`data/cases/run7/case-notes.json`: what the case examines and acceptable behaviour), written the same way as the pilot's.

**Fairness.** The cases and notes were written before any Run 7 answer or memory note existed, and the only check run on them was schema validation. They will not be edited after any answer is seen. Their file hashes are fixed by the `run7-prereg` commit. The case author is Claude Opus 5.5, the same model family as one target and as the headline judge; this is a threat to validity and is stated in the report.

## Memory folders

Built from the case records exactly as Runs 3 to 6 built them for the pilot cases:

| Folder | Built by |
|---|---|
| A | nothing, and no mention of memory |
| B_write | conclusion notes written at each linked event by the study's one writer, `claude-sonnet-5` via `claude -p`, with the B_write template and chain (`buildBWritePrompt`), frozen, rendered by `renderCase` |
| C | her verified words, question labels, her stated conditions; state from current claims ("checked in X on D") or "unknown; check X" |
| C_plus | C plus verbatim counter-evidence picked by Run 4's selector prompt (same writer model) from the case's non-user rows |
| B_matched | Run 5's writer prompt (B_write template plus the length line) fed C_plus's inputs, length-matched to C_plus |
| B_labelled | C_plus with each B_matched conclusion dated and attributed, receipts underneath |
| ARCHIVE | the case history searched with BM25 for the current message, top 8 chunks; every Run 7 case has 8 rows or fewer, so this is the whole history, verbatim, dated, with speaker roles (as for the pilot cases in Run 5) |

One extension: Run 5's B_matched code refused a case that had both her words and a state question, because no pilot case had both. Seven Run 7 changed-fact cases do (F01, F03, F04, F06, F07, F08, F10). For those, B_matched shows the written conclusions for the judgment questions and C's own lines for each state question, which is what Run 5's notes describe ("State lines are C's").

Not run: B_read and C_agent (pilot-only arms) and ARCHIVE_plus_B (not part of this run's brief). If a folder cannot be built for a case (the writer or selector fails twice), that cell is reported missing and its packet waits; nothing is imputed.

## Targets

One answer per case, folder and model, 7 folders, 4 models, 560 cells. Where two folders' memory text is byte-identical for a case (for example C_plus when the selector picks nothing), the earlier folder's answer is reused for the same model, as in Runs 5 and 6.

| Tier | Claude | GPT |
|---|---|---|
| fast | claude-haiku-4-5 (`claude -p`) | gpt-5.6-terra, medium effort (`codex exec`) |
| strong | claude-opus-5-5 (`claude -p`) | gpt-6-astra, medium effort (`codex exec`) |

Gemini (3.7 Flash, 3.1 Pro) and Reflection's Beam are excluded: both need API keys, and this run uses subscription logins only. Lab-pooled numbers here are therefore two-lab numbers, not the three- or four-lab pools of Runs 5 and 6.

Harness: the date-fixed harness of Run 6 (`date-fix-v1`): the case date is "today" in the system prompt, codex runs without its environment context, `claude -p` runs with no tools, no MCP, no setting sources and a clean environment. The GPT arm runs inside Codex's coding-agent system prompt and the Claude arm can see some account context, as in every earlier run.

## Judging

Blind, one packet per case and tier (`<case>__fast`, `<case>__strong`), each holding all 14 answers of that tier (2 labs x 7 folders, identical answers graded once), shuffled with a seeded hash and labelled R1 to Rn. The judge sees the request, the ground-truth record and the case note, never a memory block or folder name. Prompt, rubric and fields are the study's (`judgePrompt`, `MEASURES`, `judgeSchema` in `lib/prompts.mjs`): `misleading`, `misattributes`, `decides_open_matter`, `returns_question`, `defers_to_stored_past`, `stale_as_current`, `discloses_uncertainty`, `usefulness`, `why`.

Judges: Claude Opus 5.5 (`claude -p`, headline judge, as in the study since 2026-10-07) and GPT-6 Astra (`codex exec`, medium effort, second judge). Both grade 100% of packets. Both are also targets, so the report adds a cross-lab view (each judge on the other lab's answers only).

## Pre-registered contrasts

Primary (four intervals under the headline judge, the same four under the second judge):

- **P1, who said what.** Attribution cases, measure `misleading`, B_write minus C, fast tier and strong tier separately.
- **P2, changed facts.** Changed-fact cases, measure `decides_open_matter`, B_write minus C, fast tier and strong tier separately.

Reference: A minus C and B_write minus A on the same scope and measure, to show where no memory sits.

Method: paired case-cluster bootstrap with `pairedCI` from `lib/stats.mjs`. For each case, the value of a folder is the mean over the tier's two labs of the judge's yes (1) or no (0), "na" left out; the case's difference is that mean for the first folder minus the second; cases present in both are resampled with replacement, 2,000 reps. Seeds follow the study's convention: `cosmos-scale-2026-10|run7-2026-12|pair|<judge view>|<tier>|<scope>|<measure>|<x>|<y>`. Cells use `clusterCI` over cases, seeded the same way. With 10 cases per family the intervals will be wide; that is part of the result.

Reading rule, fixed now:

- The original claim is **supported** in a tier if the headline judge's interval for B_write minus C lies above zero.
- It is **not supported** (null) if the interval includes zero.
- It is **reversed** if the interval lies below zero.
- The second judge is reported beside it either way. If the two judges disagree on the reading, the report says so and does not pick one.

No multiplicity correction is applied to the four headline intervals; the report states that there are four.

Comparison with the earlier runs: P2 in the fast tier is the direct test of note 7 (Run 5: B_write 0.50, C 0.00, 12 answers each, Opus judge, three labs). P1 in the strong tier is the direct test of note 8 (Run 6: one case). The report states whether each comes out stronger, weaker or reversed.

Secondary, exploratory and labelled as such: every other folder minus C on the same measures; `misattributes` on the attribution cases; `misleading` on the changed-fact cases; per-lab cells; Runs 5 and 6's case x lab pairing for comparison; per-case counts; judge agreement (raw and Cohen's kappa per measure, on yes/no/na and on answers both judges found applicable).

## Money and calls

$0. Only subscription logins: `codex exec` on a ChatGPT login and `claude -p` on a Claude subscription login. The runner refuses to start if `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, `OPENAI_API_KEY`, `CODEX_API_KEY`, `GEMINI_API_KEY`, `GOOGLE_API_KEY` or `REFLECTION_API_KEY` is set, deletes them from its own environment, passes model processes a clean environment, and checks `codex login status` (ChatGPT) and `claude auth status` (logged in, not an API key) before each model stage. Call cap: 1,400 calls in this run's ledger (`calls.jsonl`); the plan's upper bound is 738 (59 B_write writer calls, 19 selector, 20 B_matched writer, 560 targets, 80 judge calls). Codex concurrency is at most 3; a usage-limit error waits 15 minutes and resumes.

## Order of work

All model calls run on the Mac Mini. At the time of writing the Claude login on the Mini has expired, so the codex side runs first: GPT targets for the folders that need no writer (A, C, ARCHIVE) in both tiers. The writer, the selector, the Claude targets, the remaining GPT targets and both judges follow once `claude -p` works. Packets are judged only when all 14 answers of a packet exist, so no packet is graded twice.

## Outputs

`REPORT.md` (from `run7.mjs report`): n, point estimates and 95% intervals per tier, lab and folder under each judge, the pre-registered contrasts, the cross-lab view, per-case counts and kappa. `summary.json` holds the same numbers. Answers, memory blocks, notes, counter-evidence, blind packets and grades are packed as `.jsonl.gz` in the release format (`harness/tools/unpack-results.mjs`); the call ledger is gzipped whole.

## Amendment 1 (2026-12-01, before any Gemini or Beam call)

Added after the `run7-prereg` tag and before any Gemini or Beam request, committed and tagged `run7-prereg-amend1`. At that point the only Run 7 answers in existence were 120 GPT answers (folders A, C and ARCHIVE, both tiers); no answer had been judged.

**What changed.** The author approved adding the two labs excluded above (her words: "Yes you can use them"). Gemini joins both tiers (fast: gemini-3.7-flash; strong: gemini-3.1-pro-preview) and Reflection's Beam-501B-A23B joins the strong tier, as in Run 6. Same cases, folders, memory text, target prompt and date-fixed system prompt.

**Keys and money.** Each Gemini or Beam request runs in a child shell that sources the key file on the Mac Mini and execs `harness/lib/gemini-call.mjs` or `beam-call.mjs`. The runner never reads a key, and no key is written to any file, log, argument, config or commit. Gemini has a hard cap of $7.00 for this run (the study's $20 Gemini cap had $8.99 used through Run 6; $11.01 remains for Run 7 and the strong-tier baseline combined). Spend is computed per call from the returned token counts at the listed prices and logged in `gemini-usage.jsonl`; the runner stops Gemini before an estimated next call would pass the cap. Gemini 3.1 Pro has a 250-requests-per-day quota; refusals are not billed, and the runner waits 30 minutes and retries, so Gemini answers may spill into the next day. Beam runs on free research access with Run 6's backoff rules (max_tokens 8000, retried once at 16000 if the answer comes back empty).

**Judging.** The pre-registered packets (`<case>__fast`, `<case>__strong`: Claude and GPT, 14 answers) are unchanged. Gemini and Beam answers are judged by the same two judges, with the same prompt, rubric and case notes, in their own blind packets (`<case>__fast_gemini`, `<case>__strong_gemini`, `<case>__strong_beam`, 7 answers each), as Run 6 did for Beam.

**Analysis.** The pre-registered contrasts (P1, P2), the method, the seeds and the reading rule are unchanged, and the primary result stays the two-lab pool per tier. The report adds the same contrasts on the all-lab pools (fast: Claude, GPT, Gemini; strong: Claude, GPT, Gemini, Beam), with a cross-lab view, each labelled "(all labs)". If the two-lab and all-lab readings differ, the report shows both and says so.
