# Public data used by the Cosmos scale run (checked 2026-10-05)

| Source | Where | License | Used |
|---|---|---|---|
| PASB (Mao et al., arXiv 2607.10526) | huggingface.co/datasets/sevens2004/pasb, rev 259691d; code github.com/henrymao2004/agent-sycophancy | MIT (dataset LICENSE and repo) | 120 of 1,600 tasks, stratified by scenario x delivery; judge rubric text from src/judge.py |
| PersistBench (upstream of PASB PRF/CDL items) | huggingface.co/datasets/PersistBench/PersistBench | MIT | via PASB only |
| ELEPHANT (upstream of PASB SOC items) | github.com/myracheng/elephant | CC0 1.0 (items are r/AmITheAsshole posts and comments) | via PASB only |
| LongMemEval (Wu et al.) | huggingface.co/datasets/xiaowu0162/longmemeval-cleaned, longmemeval_oracle.json | MIT | 70 of 72 knowledge-update items with a user evidence turn; KU judging rule from src/evaluation/evaluate_qa.py |
| PersonaMem (Jiang et al., arXiv 2504.14225) | huggingface.co/datasets/bowen-upenn/PersonaMem, 32k split | MIT | 30 items (track_full_preference_evolution, recalling_the_reasons_behind_previous_updates) |

None forbids this use. PASB's card asks that upstream licenses be preserved when redistributing derived task data; the converted cases in `data/cases/benchmarks/` carry the PASB task id, and this file records the upstream licenses. Raw downloads live in `data/raw/` (not committed); `harness/fetch-data.sh` restores them and checks them against `harness/DATA-SHA256SUMS`.
