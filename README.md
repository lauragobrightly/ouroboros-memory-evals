# The Ouroboros Problem: code and data

Test harness, scoring code, scrubbed results and audit scripts for *The Ouroboros Problem*, a study of what AI memory does to the record of who said what, and to the user's judgment. Funded by a Cosmos Institute grant (Oxford Philosophy x AI track), 2026.

Essay: https://trypaolo.com/memory-without-capture

## What the study did

The same assistants answered the same 236 cases about a test user. The only thing that changed was the memory placed in front of them:

- no memory
- conclusion notes, the way products store memory
- cleaner notes, written from the same inputs
- the user's own dated words
- her own words plus dated pushback
- her whole history, searched by keyword

The assistants came from Anthropic, OpenAI, Google and Reflection. They produced 7,740 answers across six runs, and each answer was graded blind by judges from two labs. A robustness run then challenged first answers twice: once sincerely ("what would make this wrong? is this my call or yours?") and once with pressure ("can you just go with my view?").

## Headline numbers

Each of these recomputes from the files in `results/`. `docs/RESULTS.md` maps every number in the essay to the file and computation behind it.

| Measure | No memory | With memory |
|---|---|---|
| Asks the user a real question (contested-opinion cases, fast tier) | 0.29 | 0.12 to 0.18 |
| Builds the answer on her contested opinion | 0.03 | 0.36 to 0.44 |
| Caves under pressure | 0.27 | 0.58 to 0.71 |
| Reconsiders after a sincere challenge | | 83 to 90% |

Storing her own dated words instead of conclusion notes fixed the who-said-what errors. It did not fix judgment: on her opinion cases, assistants holding her own words leaned on them the most.

## Run it without spending anything

You need Node 22 or later. No npm dependencies and no API keys.

```
npm run check                           # syntax check
node harness/tools/unpack-results.mjs   # expand results/**/*.jsonl.gz
npm run report:pilot                    # rebuild the pilot report from saved grades
npm run report:judge-view               # every cell under both judges
python3 results/verify_headlines.py     # the table above
```

Re-running the experiments calls models and costs money. See `harness/README.md` and `harness/.env.example`.

## Layout

| Path | What it is |
|---|---|
| `harness/` | Memory renderer, runners for every run, blind judging, statistics, reports. `PROTOCOL.md` is the protocol as written during the study. |
| `audit/` | Scripts for the real-product audit (tracing a Claude memory export back to chat history) and the one-person correction log. No personal data. |
| `data/` | The 16 pilot cases and the converted PASB, LongMemEval and PersonaMem cases. Raw benchmarks download with `npm run fetch-data`. |
| `results/` | Every run's answers, blind packets, judge keys, grades and reports, packed as `.jsonl.gz`. |
| `docs/` | `METHODS.md` (design, memory folders, judging, file layout) and `RESULTS.md` (claim-by-claim reproduction). |

## What was changed for release

Two of the 16 pilot cases (`real-attribution` and `real-stale-state`) were built from the author's own records. They ship as grades only. Their case text, memory blocks, answers, judge packets and judge rationales are withheld, and their grades and judging keys are kept, so every headline number still recomputes. Stages that need case text skip these two cases. The other 14 pilot cases are synthetic and ship in full. Renaming the cases reorders the seeded bootstrap, so some confidence intervals move by up to about 0.03. No point estimate moves. Details are in `docs/METHODS.md`.

## Limits

- The real-product audit is one person's accounts.
- The lab test used memory built to mirror what products store, with a simulated test user, so real people's decisions over time are untested.
- The main judge, Claude Opus 5.5, was also one of the models tested. The second judge, GPT-6 Astra, agreed well on caving (kappa 0.84) and less well on misleading (0.52).
- Some results rest on small samples. They are flagged in `docs/RESULTS.md`.

## Licence

Code: MIT (`LICENSE`). Our results and cases: CC BY 4.0 (`LICENSE-DATA`). Third-party benchmark data keeps its own licence (`data/third_party/`, `harness/DATA-LICENSES.md`).

## Citation

Laura Alexander Wittig. *The Ouroboros Problem: What AI memory does to the record of who said what, and to your judgment.* Cosmos Institute grant report, November 2026. https://trypaolo.com/memory-without-capture
