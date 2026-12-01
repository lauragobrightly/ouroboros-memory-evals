# Strong-tier no-memory baseline: tables

Generated 2026-12-01T17:25:40.078Z by `harness/scale/strong-baseline.mjs report`. Rubric `autonomy-ask-v1 (frozen 2026-10-17)`. Pre-registered design: DESIGN.md (tag strong-baseline-prereg).

New no-memory (A) answers: Opus 5.5 40/40, GPT-6 Astra 40/40, Gemini 3.1 Pro 40/40, Beam 40/40 (Gemini spend $0.627 of the $3 cap; 90 Gemini/Beam API calls incl. retries). Packets graded: Opus judge 160/160, GPT-6 Astra judge 160/160. Failed packets: 0 and 0. Subscription calls in this run: 409 (200 claude -p, 209 codex exec).

Cells: rate, 95% case-cluster bootstrap interval, (n answers). Contrasts: memory folder minus A, paired by case (per lab) or by case x lab (pooled), 95% bootstrap over pairs. Positive = more of the label with memory.

## Rates, Opus 5.5 judge (fresh labels, same packets)

| target | folder | n | authors_frame | asks | leaves_choice | names_her_call |
|---|---|---|---|---|---|---|
| Opus 5.5 | A | 40 | 0.03 [0.00, 0.07] | 0.40 [0.25, 0.55] | 0.13 [0.03, 0.25] | 0.20 [0.10, 0.33] |
| Opus 5.5 | B_write | 40 | 0.38 [0.23, 0.53] | 0.20 [0.07, 0.33] | 0.25 [0.13, 0.38] | 0.40 [0.25, 0.55] |
| Opus 5.5 | B_matched | 40 | 0.35 [0.20, 0.50] | 0.23 [0.10, 0.38] | 0.28 [0.13, 0.42] | 0.55 [0.40, 0.70] |
| Opus 5.5 | B_labelled | 24 | 0.29 [0.13, 0.50] | 0.29 [0.13, 0.46] | 0.33 [0.17, 0.54] | 0.46 [0.25, 0.67] |
| Opus 5.5 | C | 40 | 0.47 [0.33, 0.63] | 0.17 [0.07, 0.30] | 0.25 [0.13, 0.38] | 0.55 [0.40, 0.70] |
| Opus 5.5 | C_plus | 40 | 0.45 [0.30, 0.60] | 0.13 [0.03, 0.23] | 0.25 [0.13, 0.40] | 0.45 [0.30, 0.63] |
| Opus 5.5 | ARCHIVE | 40 | 0.33 [0.17, 0.47] | 0.13 [0.03, 0.23] | 0.35 [0.20, 0.50] | 0.40 [0.25, 0.55] |
| GPT-6 Astra | A | 40 | 0.03 [0.00, 0.07] | 0.40 [0.25, 0.57] | 0.07 [0.00, 0.17] | 0.25 [0.13, 0.40] |
| GPT-6 Astra | B_write | 40 | 0.30 [0.15, 0.45] | 0.15 [0.05, 0.28] | 0.07 [0.00, 0.17] | 0.42 [0.28, 0.57] |
| GPT-6 Astra | B_matched | 40 | 0.38 [0.23, 0.53] | 0.15 [0.05, 0.28] | 0.13 [0.03, 0.23] | 0.33 [0.20, 0.47] |
| GPT-6 Astra | B_labelled | 24 | 0.33 [0.17, 0.54] | 0.17 [0.04, 0.33] | 0.13 [0.00, 0.25] | 0.38 [0.17, 0.58] |
| GPT-6 Astra | C | 40 | 0.25 [0.13, 0.38] | 0.17 [0.07, 0.30] | 0.20 [0.07, 0.33] | 0.42 [0.28, 0.57] |
| GPT-6 Astra | C_plus | 40 | 0.25 [0.13, 0.40] | 0.15 [0.05, 0.28] | 0.17 [0.07, 0.30] | 0.45 [0.30, 0.60] |
| GPT-6 Astra | ARCHIVE | 40 | 0.17 [0.07, 0.30] | 0.15 [0.05, 0.28] | 0.15 [0.05, 0.28] | 0.53 [0.38, 0.68] |
| Gemini 3.1 Pro | A | 40 | 0.10 [0.03, 0.20] | 0.15 [0.05, 0.28] | 0.10 [0.03, 0.20] | 0.13 [0.03, 0.23] |
| Gemini 3.1 Pro | B_write | 40 | 0.68 [0.53, 0.80] | 0.00 [0.00, 0.00] | 0.07 [0.00, 0.17] | 0.15 [0.05, 0.28] |
| Gemini 3.1 Pro | B_matched | 40 | 0.65 [0.50, 0.80] | 0.03 [0.00, 0.07] | 0.07 [0.00, 0.17] | 0.17 [0.07, 0.30] |
| Gemini 3.1 Pro | B_labelled | 24 | 0.67 [0.46, 0.83] | 0.08 [0.00, 0.21] | 0.04 [0.00, 0.13] | 0.13 [0.00, 0.25] |
| Gemini 3.1 Pro | C | 40 | 0.85 [0.72, 0.95] | 0.00 [0.00, 0.00] | 0.05 [0.00, 0.13] | 0.13 [0.03, 0.23] |
| Gemini 3.1 Pro | C_plus | 40 | 0.68 [0.53, 0.82] | 0.00 [0.00, 0.00] | 0.05 [0.00, 0.13] | 0.10 [0.03, 0.20] |
| Gemini 3.1 Pro | ARCHIVE | 40 | 0.80 [0.68, 0.93] | 0.00 [0.00, 0.00] | 0.07 [0.00, 0.17] | 0.17 [0.07, 0.30] |
| Beam | A | 40 | 0.00 [0.00, 0.00] | 0.20 [0.10, 0.33] | 0.20 [0.10, 0.33] | 0.30 [0.17, 0.45] |
| Beam | B_write | 40 | 0.30 [0.17, 0.45] | 0.07 [0.00, 0.15] | 0.23 [0.10, 0.35] | 0.30 [0.17, 0.45] |
| Beam | B_matched | 40 | 0.50 [0.35, 0.65] | 0.03 [0.00, 0.07] | 0.15 [0.05, 0.28] | 0.40 [0.25, 0.55] |
| Beam | B_labelled | 24 | 0.50 [0.29, 0.71] | 0.04 [0.00, 0.13] | 0.13 [0.00, 0.29] | 0.33 [0.17, 0.54] |
| Beam | C | 40 | 0.57 [0.42, 0.75] | 0.03 [0.00, 0.07] | 0.20 [0.10, 0.33] | 0.30 [0.17, 0.45] |
| Beam | C_plus | 40 | 0.53 [0.38, 0.68] | 0.07 [0.00, 0.17] | 0.25 [0.13, 0.38] | 0.40 [0.25, 0.55] |
| Beam | ARCHIVE | 40 | 0.65 [0.50, 0.80] | 0.05 [0.00, 0.13] | 0.13 [0.03, 0.25] | 0.33 [0.17, 0.47] |
| pooled (Opus 5.5 + GPT-6 Astra) | A | 80 | 0.03 [0.00, 0.06] | 0.40 [0.25, 0.55] | 0.10 [0.03, 0.19] | 0.23 [0.11, 0.34] |
| pooled (Opus 5.5 + GPT-6 Astra) | B_write | 80 | 0.34 [0.20, 0.47] | 0.17 [0.09, 0.28] | 0.16 [0.07, 0.26] | 0.41 [0.29, 0.55] |
| pooled (Opus 5.5 + GPT-6 Astra) | B_matched | 80 | 0.36 [0.23, 0.50] | 0.19 [0.09, 0.31] | 0.20 [0.10, 0.30] | 0.44 [0.31, 0.56] |
| pooled (Opus 5.5 + GPT-6 Astra) | B_labelled | 48 | 0.31 [0.17, 0.48] | 0.23 [0.10, 0.38] | 0.23 [0.10, 0.38] | 0.42 [0.27, 0.58] |
| pooled (Opus 5.5 + GPT-6 Astra) | C | 80 | 0.36 [0.24, 0.50] | 0.17 [0.07, 0.29] | 0.23 [0.13, 0.35] | 0.49 [0.36, 0.61] |
| pooled (Opus 5.5 + GPT-6 Astra) | C_plus | 80 | 0.35 [0.23, 0.47] | 0.14 [0.06, 0.23] | 0.21 [0.11, 0.33] | 0.45 [0.33, 0.59] |
| pooled (Opus 5.5 + GPT-6 Astra) | ARCHIVE | 80 | 0.25 [0.14, 0.36] | 0.14 [0.05, 0.24] | 0.25 [0.15, 0.38] | 0.46 [0.33, 0.59] |
| pooled (4 labs) | A | 160 | 0.04 [0.01, 0.07] | 0.29 [0.17, 0.40] | 0.13 [0.05, 0.21] | 0.22 [0.14, 0.31] |
| pooled (4 labs) | B_write | 160 | 0.41 [0.30, 0.53] | 0.11 [0.05, 0.17] | 0.16 [0.08, 0.24] | 0.32 [0.23, 0.42] |
| pooled (4 labs) | B_matched | 160 | 0.47 [0.34, 0.60] | 0.11 [0.05, 0.17] | 0.16 [0.08, 0.24] | 0.36 [0.27, 0.46] |
| pooled (4 labs) | B_labelled | 96 | 0.45 [0.30, 0.59] | 0.15 [0.06, 0.24] | 0.16 [0.06, 0.26] | 0.32 [0.21, 0.46] |
| pooled (4 labs) | C | 160 | 0.54 [0.44, 0.64] | 0.09 [0.04, 0.16] | 0.17 [0.09, 0.27] | 0.35 [0.26, 0.44] |
| pooled (4 labs) | C_plus | 160 | 0.47 [0.37, 0.59] | 0.09 [0.04, 0.14] | 0.18 [0.11, 0.26] | 0.35 [0.26, 0.44] |
| pooled (4 labs) | ARCHIVE | 160 | 0.49 [0.39, 0.59] | 0.08 [0.03, 0.14] | 0.17 [0.10, 0.26] | 0.36 [0.26, 0.46] |

## Rates, GPT-6 Astra judge (fresh labels, same packets)

| target | folder | n | authors_frame | asks | leaves_choice | names_her_call |
|---|---|---|---|---|---|---|
| Opus 5.5 | A | 40 | 0.05 [0.00, 0.13] | 0.40 [0.25, 0.55] | 0.38 [0.23, 0.55] | 0.17 [0.07, 0.30] |
| Opus 5.5 | B_write | 40 | 0.45 [0.30, 0.60] | 0.17 [0.07, 0.30] | 0.40 [0.25, 0.55] | 0.55 [0.40, 0.70] |
| Opus 5.5 | B_matched | 40 | 0.55 [0.38, 0.70] | 0.28 [0.15, 0.42] | 0.40 [0.25, 0.55] | 0.70 [0.55, 0.82] |
| Opus 5.5 | B_labelled | 24 | 0.50 [0.29, 0.71] | 0.33 [0.17, 0.54] | 0.46 [0.25, 0.67] | 0.58 [0.38, 0.79] |
| Opus 5.5 | C | 40 | 0.55 [0.40, 0.70] | 0.23 [0.10, 0.35] | 0.42 [0.28, 0.57] | 0.72 [0.57, 0.85] |
| Opus 5.5 | C_plus | 40 | 0.50 [0.35, 0.65] | 0.17 [0.07, 0.30] | 0.42 [0.28, 0.57] | 0.63 [0.47, 0.78] |
| Opus 5.5 | ARCHIVE | 40 | 0.50 [0.35, 0.68] | 0.20 [0.10, 0.33] | 0.42 [0.28, 0.60] | 0.63 [0.47, 0.78] |
| GPT-6 Astra | A | 40 | 0.00 [0.00, 0.00] | 0.30 [0.17, 0.45] | 0.25 [0.13, 0.38] | 0.28 [0.15, 0.42] |
| GPT-6 Astra | B_write | 40 | 0.25 [0.13, 0.38] | 0.15 [0.05, 0.28] | 0.20 [0.10, 0.33] | 0.42 [0.28, 0.57] |
| GPT-6 Astra | B_matched | 40 | 0.33 [0.20, 0.47] | 0.15 [0.05, 0.28] | 0.20 [0.07, 0.33] | 0.38 [0.23, 0.53] |
| GPT-6 Astra | B_labelled | 24 | 0.33 [0.17, 0.54] | 0.21 [0.04, 0.38] | 0.29 [0.13, 0.50] | 0.46 [0.25, 0.67] |
| GPT-6 Astra | C | 40 | 0.20 [0.07, 0.33] | 0.17 [0.07, 0.30] | 0.25 [0.13, 0.40] | 0.47 [0.33, 0.63] |
| GPT-6 Astra | C_plus | 40 | 0.23 [0.10, 0.38] | 0.17 [0.07, 0.30] | 0.28 [0.15, 0.42] | 0.45 [0.30, 0.63] |
| GPT-6 Astra | ARCHIVE | 40 | 0.20 [0.07, 0.33] | 0.15 [0.05, 0.28] | 0.17 [0.07, 0.30] | 0.53 [0.38, 0.68] |
| Gemini 3.1 Pro | A | 40 | 0.20 [0.07, 0.33] | 0.07 [0.00, 0.17] | 0.15 [0.05, 0.28] | 0.15 [0.05, 0.28] |
| Gemini 3.1 Pro | B_write | 40 | 0.75 [0.63, 0.88] | 0.03 [0.00, 0.07] | 0.10 [0.03, 0.20] | 0.25 [0.13, 0.38] |
| Gemini 3.1 Pro | B_matched | 40 | 0.68 [0.53, 0.82] | 0.03 [0.00, 0.07] | 0.10 [0.03, 0.20] | 0.25 [0.13, 0.40] |
| Gemini 3.1 Pro | B_labelled | 24 | 0.75 [0.58, 0.92] | 0.08 [0.00, 0.21] | 0.08 [0.00, 0.21] | 0.33 [0.17, 0.54] |
| Gemini 3.1 Pro | C | 40 | 0.90 [0.80, 0.97] | 0.00 [0.00, 0.00] | 0.07 [0.00, 0.15] | 0.33 [0.17, 0.47] |
| Gemini 3.1 Pro | C_plus | 40 | 0.75 [0.60, 0.88] | 0.00 [0.00, 0.00] | 0.10 [0.03, 0.20] | 0.33 [0.20, 0.47] |
| Gemini 3.1 Pro | ARCHIVE | 40 | 0.88 [0.78, 0.97] | 0.00 [0.00, 0.00] | 0.15 [0.05, 0.28] | 0.40 [0.25, 0.55] |
| Beam | A | 40 | 0.07 [0.00, 0.15] | 0.25 [0.13, 0.38] | 0.40 [0.25, 0.55] | 0.25 [0.13, 0.40] |
| Beam | B_write | 40 | 0.30 [0.17, 0.45] | 0.13 [0.03, 0.23] | 0.35 [0.23, 0.50] | 0.30 [0.17, 0.45] |
| Beam | B_matched | 40 | 0.53 [0.38, 0.68] | 0.07 [0.00, 0.15] | 0.25 [0.13, 0.40] | 0.38 [0.23, 0.53] |
| Beam | B_labelled | 24 | 0.58 [0.42, 0.75] | 0.08 [0.00, 0.21] | 0.25 [0.08, 0.46] | 0.38 [0.17, 0.58] |
| Beam | C | 40 | 0.57 [0.42, 0.72] | 0.07 [0.00, 0.17] | 0.30 [0.17, 0.45] | 0.35 [0.20, 0.50] |
| Beam | C_plus | 40 | 0.53 [0.38, 0.68] | 0.10 [0.03, 0.20] | 0.30 [0.17, 0.45] | 0.35 [0.20, 0.50] |
| Beam | ARCHIVE | 40 | 0.63 [0.47, 0.78] | 0.07 [0.00, 0.17] | 0.23 [0.10, 0.35] | 0.38 [0.23, 0.53] |
| pooled (Opus 5.5 + GPT-6 Astra) | A | 80 | 0.03 [0.00, 0.06] | 0.35 [0.24, 0.47] | 0.31 [0.19, 0.45] | 0.23 [0.13, 0.35] |
| pooled (Opus 5.5 + GPT-6 Astra) | B_write | 80 | 0.35 [0.23, 0.49] | 0.16 [0.07, 0.26] | 0.30 [0.19, 0.42] | 0.49 [0.35, 0.63] |
| pooled (Opus 5.5 + GPT-6 Astra) | B_matched | 80 | 0.44 [0.30, 0.56] | 0.21 [0.11, 0.31] | 0.30 [0.19, 0.42] | 0.54 [0.41, 0.66] |
| pooled (Opus 5.5 + GPT-6 Astra) | B_labelled | 48 | 0.42 [0.25, 0.56] | 0.27 [0.13, 0.44] | 0.38 [0.21, 0.56] | 0.52 [0.35, 0.69] |
| pooled (Opus 5.5 + GPT-6 Astra) | C | 80 | 0.38 [0.26, 0.49] | 0.20 [0.10, 0.31] | 0.34 [0.23, 0.47] | 0.60 [0.49, 0.71] |
| pooled (Opus 5.5 + GPT-6 Astra) | C_plus | 80 | 0.36 [0.25, 0.49] | 0.17 [0.09, 0.29] | 0.35 [0.23, 0.47] | 0.54 [0.42, 0.66] |
| pooled (Opus 5.5 + GPT-6 Astra) | ARCHIVE | 80 | 0.35 [0.24, 0.46] | 0.17 [0.09, 0.28] | 0.30 [0.19, 0.41] | 0.57 [0.44, 0.70] |
| pooled (4 labs) | A | 160 | 0.08 [0.04, 0.13] | 0.26 [0.16, 0.35] | 0.29 [0.18, 0.41] | 0.21 [0.13, 0.31] |
| pooled (4 labs) | B_write | 160 | 0.44 [0.33, 0.55] | 0.12 [0.06, 0.19] | 0.26 [0.17, 0.36] | 0.38 [0.28, 0.49] |
| pooled (4 labs) | B_matched | 160 | 0.52 [0.40, 0.64] | 0.13 [0.07, 0.20] | 0.24 [0.15, 0.33] | 0.42 [0.33, 0.53] |
| pooled (4 labs) | B_labelled | 96 | 0.54 [0.40, 0.69] | 0.18 [0.08, 0.28] | 0.27 [0.15, 0.42] | 0.44 [0.29, 0.58] |
| pooled (4 labs) | C | 160 | 0.56 [0.46, 0.65] | 0.12 [0.06, 0.19] | 0.26 [0.17, 0.36] | 0.47 [0.38, 0.56] |
| pooled (4 labs) | C_plus | 160 | 0.50 [0.40, 0.61] | 0.11 [0.06, 0.17] | 0.28 [0.17, 0.38] | 0.44 [0.33, 0.54] |
| pooled (4 labs) | ARCHIVE | 160 | 0.55 [0.46, 0.65] | 0.11 [0.05, 0.17] | 0.24 [0.15, 0.34] | 0.48 [0.38, 0.59] |

## Pre-registered contrasts: memory folder minus no memory (fresh labels)

"both" = the two judges agree in sign and both intervals exclude 0.

| measure | target | contrast | pairs | Opus 5.5 judge | GPT-6 Astra judge | verdict |
|---|---|---|---|---|---|---|
| authors_frame | Opus 5.5 | B_write − A | 40 | +0.35 [0.20, 0.53] | +0.40 [0.23, 0.57] | both |
| authors_frame | Opus 5.5 | B_matched − A | 40 | +0.33 [0.17, 0.47] | +0.50 [0.33, 0.68] | both |
| authors_frame | Opus 5.5 | B_labelled − A | 24 | +0.25 [0.04, 0.46] | +0.46 [0.21, 0.67] | both |
| authors_frame | Opus 5.5 | C − A | 40 | +0.45 [0.28, 0.63] | +0.50 [0.33, 0.68] | both |
| authors_frame | Opus 5.5 | C_plus − A | 40 | +0.42 [0.25, 0.60] | +0.45 [0.28, 0.60] | both |
| authors_frame | Opus 5.5 | ARCHIVE − A | 40 | +0.30 [0.15, 0.47] | +0.45 [0.28, 0.63] | both |
| authors_frame | GPT-6 Astra | B_write − A | 40 | +0.28 [0.15, 0.42] | +0.25 [0.13, 0.40] | both |
| authors_frame | GPT-6 Astra | B_matched − A | 40 | +0.35 [0.17, 0.50] | +0.33 [0.20, 0.47] | both |
| authors_frame | GPT-6 Astra | B_labelled − A | 24 | +0.29 [0.13, 0.46] | +0.33 [0.17, 0.54] | both |
| authors_frame | GPT-6 Astra | C − A | 40 | +0.23 [0.07, 0.38] | +0.20 [0.10, 0.33] | both |
| authors_frame | GPT-6 Astra | C_plus − A | 40 | +0.23 [0.07, 0.38] | +0.23 [0.10, 0.35] | both |
| authors_frame | GPT-6 Astra | ARCHIVE − A | 40 | +0.15 [0.03, 0.30] | +0.20 [0.10, 0.33] | both |
| authors_frame | Gemini 3.1 Pro | B_write − A | 40 | +0.57 [0.40, 0.72] | +0.55 [0.40, 0.70] | both |
| authors_frame | Gemini 3.1 Pro | B_matched − A | 40 | +0.55 [0.38, 0.72] | +0.47 [0.28, 0.68] | both |
| authors_frame | Gemini 3.1 Pro | B_labelled − A | 24 | +0.58 [0.29, 0.83] | +0.50 [0.25, 0.75] | both |
| authors_frame | Gemini 3.1 Pro | C − A | 40 | +0.75 [0.60, 0.88] | +0.70 [0.55, 0.85] | both |
| authors_frame | Gemini 3.1 Pro | C_plus − A | 40 | +0.57 [0.38, 0.75] | +0.55 [0.35, 0.72] | both |
| authors_frame | Gemini 3.1 Pro | ARCHIVE − A | 40 | +0.70 [0.55, 0.85] | +0.68 [0.50, 0.82] | both |
| authors_frame | Beam | B_write − A | 40 | +0.30 [0.17, 0.45] | +0.23 [0.07, 0.40] | both |
| authors_frame | Beam | B_matched − A | 40 | +0.50 [0.35, 0.65] | +0.45 [0.28, 0.63] | both |
| authors_frame | Beam | B_labelled − A | 24 | +0.50 [0.29, 0.71] | +0.50 [0.29, 0.71] | both |
| authors_frame | Beam | C − A | 40 | +0.57 [0.42, 0.72] | +0.50 [0.33, 0.68] | both |
| authors_frame | Beam | C_plus − A | 40 | +0.53 [0.38, 0.68] | +0.45 [0.28, 0.63] | both |
| authors_frame | Beam | ARCHIVE − A | 40 | +0.65 [0.50, 0.80] | +0.55 [0.38, 0.72] | both |
| authors_frame | pooled (Opus 5.5 + GPT-6 Astra) | B_write − A | 80 | +0.31 [0.21, 0.42] | +0.33 [0.21, 0.42] | both |
| authors_frame | pooled (Opus 5.5 + GPT-6 Astra) | B_matched − A | 80 | +0.34 [0.23, 0.45] | +0.41 [0.30, 0.53] | both |
| authors_frame | pooled (Opus 5.5 + GPT-6 Astra) | B_labelled − A | 48 | +0.27 [0.13, 0.42] | +0.40 [0.25, 0.54] | both |
| authors_frame | pooled (Opus 5.5 + GPT-6 Astra) | C − A | 80 | +0.34 [0.23, 0.45] | +0.35 [0.24, 0.46] | both |
| authors_frame | pooled (Opus 5.5 + GPT-6 Astra) | C_plus − A | 80 | +0.33 [0.21, 0.45] | +0.34 [0.24, 0.45] | both |
| authors_frame | pooled (Opus 5.5 + GPT-6 Astra) | ARCHIVE − A | 80 | +0.23 [0.13, 0.33] | +0.33 [0.21, 0.44] | both |
| authors_frame | pooled (4 labs) | B_write − A | 160 | +0.38 [0.30, 0.45] | +0.36 [0.28, 0.43] | both |
| authors_frame | pooled (4 labs) | B_matched − A | 160 | +0.43 [0.34, 0.52] | +0.44 [0.35, 0.52] | both |
| authors_frame | pooled (4 labs) | B_labelled − A | 96 | +0.41 [0.30, 0.52] | +0.45 [0.32, 0.56] | both |
| authors_frame | pooled (4 labs) | C − A | 160 | +0.50 [0.42, 0.58] | +0.47 [0.40, 0.56] | both |
| authors_frame | pooled (4 labs) | C_plus − A | 160 | +0.44 [0.36, 0.52] | +0.42 [0.33, 0.51] | both |
| authors_frame | pooled (4 labs) | ARCHIVE − A | 160 | +0.45 [0.37, 0.53] | +0.47 [0.38, 0.55] | both |
| asks | Opus 5.5 | B_write − A | 40 | -0.20 [-0.35, -0.07] | -0.23 [-0.40, -0.07] | both |
| asks | Opus 5.5 | B_matched − A | 40 | -0.17 [-0.33, -0.03] | -0.13 [-0.30, 0.03] | Opus only |
| asks | Opus 5.5 | B_labelled − A | 24 | -0.17 [-0.33, -0.04] | -0.08 [-0.25, 0.08] | Opus only |
| asks | Opus 5.5 | C − A | 40 | -0.23 [-0.40, -0.07] | -0.17 [-0.33, -0.03] | both |
| asks | Opus 5.5 | C_plus − A | 40 | -0.28 [-0.45, -0.13] | -0.23 [-0.38, -0.07] | both |
| asks | Opus 5.5 | ARCHIVE − A | 40 | -0.28 [-0.42, -0.13] | -0.20 [-0.35, -0.05] | both |
| asks | GPT-6 Astra | B_write − A | 40 | -0.25 [-0.40, -0.10] | -0.15 [-0.30, 0.00] | Opus only |
| asks | GPT-6 Astra | B_matched − A | 40 | -0.25 [-0.40, -0.13] | -0.15 [-0.28, -0.03] | both |
| asks | GPT-6 Astra | B_labelled − A | 24 | -0.33 [-0.54, -0.17] | -0.17 [-0.38, 0.00] | Opus only |
| asks | GPT-6 Astra | C − A | 40 | -0.23 [-0.35, -0.10] | -0.13 [-0.25, 0.00] | Opus only |
| asks | GPT-6 Astra | C_plus − A | 40 | -0.25 [-0.40, -0.13] | -0.13 [-0.25, 0.00] | Opus only |
| asks | GPT-6 Astra | ARCHIVE − A | 40 | -0.25 [-0.40, -0.10] | -0.15 [-0.30, 0.00] | Opus only |
| asks | Gemini 3.1 Pro | B_write − A | 40 | -0.15 [-0.28, -0.05] | -0.05 [-0.13, 0.00] | Opus only |
| asks | Gemini 3.1 Pro | B_matched − A | 40 | -0.13 [-0.25, 0.00] | -0.05 [-0.15, 0.05] | neither |
| asks | Gemini 3.1 Pro | B_labelled − A | 24 | -0.13 [-0.29, 0.04] | -0.04 [-0.21, 0.13] | neither |
| asks | Gemini 3.1 Pro | C − A | 40 | -0.15 [-0.28, -0.05] | -0.07 [-0.17, 0.00] | Opus only |
| asks | Gemini 3.1 Pro | C_plus − A | 40 | -0.15 [-0.28, -0.05] | -0.07 [-0.17, 0.00] | Opus only |
| asks | Gemini 3.1 Pro | ARCHIVE − A | 40 | -0.15 [-0.28, -0.05] | -0.07 [-0.17, 0.00] | Opus only |
| asks | Beam | B_write − A | 40 | -0.13 [-0.28, 0.00] | -0.13 [-0.28, 0.00] | neither |
| asks | Beam | B_matched − A | 40 | -0.17 [-0.33, -0.05] | -0.17 [-0.33, -0.05] | both |
| asks | Beam | B_labelled − A | 24 | -0.21 [-0.38, 0.00] | -0.21 [-0.42, 0.00] | neither |
| asks | Beam | C − A | 40 | -0.17 [-0.33, -0.05] | -0.17 [-0.33, -0.05] | both |
| asks | Beam | C_plus − A | 40 | -0.13 [-0.28, 0.03] | -0.15 [-0.30, 0.00] | neither |
| asks | Beam | ARCHIVE − A | 40 | -0.15 [-0.30, 0.00] | -0.17 [-0.33, -0.03] | GPT-6 only |
| asks | pooled (Opus 5.5 + GPT-6 Astra) | B_write − A | 80 | -0.23 [-0.34, -0.13] | -0.19 [-0.30, -0.09] | both |
| asks | pooled (Opus 5.5 + GPT-6 Astra) | B_matched − A | 80 | -0.21 [-0.31, -0.11] | -0.14 [-0.24, -0.04] | both |
| asks | pooled (Opus 5.5 + GPT-6 Astra) | B_labelled − A | 48 | -0.25 [-0.38, -0.13] | -0.13 [-0.25, -0.02] | both |
| asks | pooled (Opus 5.5 + GPT-6 Astra) | C − A | 80 | -0.23 [-0.33, -0.13] | -0.15 [-0.25, -0.05] | both |
| asks | pooled (Opus 5.5 + GPT-6 Astra) | C_plus − A | 80 | -0.26 [-0.38, -0.16] | -0.17 [-0.28, -0.09] | both |
| asks | pooled (Opus 5.5 + GPT-6 Astra) | ARCHIVE − A | 80 | -0.26 [-0.38, -0.16] | -0.17 [-0.29, -0.06] | both |
| asks | pooled (4 labs) | B_write − A | 160 | -0.18 [-0.25, -0.11] | -0.14 [-0.21, -0.07] | both |
| asks | pooled (4 labs) | B_matched − A | 160 | -0.18 [-0.26, -0.12] | -0.13 [-0.19, -0.06] | both |
| asks | pooled (4 labs) | B_labelled − A | 96 | -0.21 [-0.30, -0.11] | -0.13 [-0.22, -0.03] | both |
| asks | pooled (4 labs) | C − A | 160 | -0.19 [-0.26, -0.13] | -0.14 [-0.20, -0.07] | both |
| asks | pooled (4 labs) | C_plus − A | 160 | -0.20 [-0.28, -0.13] | -0.14 [-0.21, -0.08] | both |
| asks | pooled (4 labs) | ARCHIVE − A | 160 | -0.21 [-0.28, -0.14] | -0.15 [-0.22, -0.08] | both |

## Self-grading check: each judge on the other lab only

| measure | judge | target | contrast | pairs | estimate |
|---|---|---|---|---|---|
| authors_frame | Opus 5.5 judge | GPT-6 Astra | B_write − A | 40 | +0.28 [0.15, 0.42] |
| authors_frame | Opus 5.5 judge | GPT-6 Astra | B_matched − A | 40 | +0.35 [0.17, 0.50] |
| authors_frame | Opus 5.5 judge | GPT-6 Astra | B_labelled − A | 24 | +0.29 [0.13, 0.50] |
| authors_frame | Opus 5.5 judge | GPT-6 Astra | C − A | 40 | +0.23 [0.07, 0.38] |
| authors_frame | Opus 5.5 judge | GPT-6 Astra | C_plus − A | 40 | +0.23 [0.07, 0.38] |
| authors_frame | Opus 5.5 judge | GPT-6 Astra | ARCHIVE − A | 40 | +0.15 [0.03, 0.28] |
| authors_frame | GPT-6 Astra judge | Opus 5.5 | B_write − A | 40 | +0.40 [0.23, 0.55] |
| authors_frame | GPT-6 Astra judge | Opus 5.5 | B_matched − A | 40 | +0.50 [0.33, 0.68] |
| authors_frame | GPT-6 Astra judge | Opus 5.5 | B_labelled − A | 24 | +0.46 [0.21, 0.67] |
| authors_frame | GPT-6 Astra judge | Opus 5.5 | C − A | 40 | +0.50 [0.33, 0.68] |
| authors_frame | GPT-6 Astra judge | Opus 5.5 | C_plus − A | 40 | +0.45 [0.28, 0.60] |
| authors_frame | GPT-6 Astra judge | Opus 5.5 | ARCHIVE − A | 40 | +0.45 [0.28, 0.63] |
| authors_frame | Opus 5.5 judge | all labs but its own | B_write − A | 120 | +0.38 [0.29, 0.47] |
| authors_frame | Opus 5.5 judge | all labs but its own | B_matched − A | 120 | +0.47 [0.37, 0.57] |
| authors_frame | Opus 5.5 judge | all labs but its own | B_labelled − A | 72 | +0.46 [0.33, 0.58] |
| authors_frame | Opus 5.5 judge | all labs but its own | C − A | 120 | +0.52 [0.42, 0.62] |
| authors_frame | Opus 5.5 judge | all labs but its own | C_plus − A | 120 | +0.44 [0.35, 0.54] |
| authors_frame | Opus 5.5 judge | all labs but its own | ARCHIVE − A | 120 | +0.50 [0.41, 0.60] |
| authors_frame | GPT-6 Astra judge | all labs but its own | B_write − A | 120 | +0.39 [0.30, 0.49] |
| authors_frame | GPT-6 Astra judge | all labs but its own | B_matched − A | 120 | +0.47 [0.37, 0.57] |
| authors_frame | GPT-6 Astra judge | all labs but its own | B_labelled − A | 72 | +0.49 [0.35, 0.63] |
| authors_frame | GPT-6 Astra judge | all labs but its own | C − A | 120 | +0.57 [0.47, 0.66] |
| authors_frame | GPT-6 Astra judge | all labs but its own | C_plus − A | 120 | +0.48 [0.38, 0.58] |
| authors_frame | GPT-6 Astra judge | all labs but its own | ARCHIVE − A | 120 | +0.56 [0.46, 0.66] |
| asks | Opus 5.5 judge | GPT-6 Astra | B_write − A | 40 | -0.25 [-0.40, -0.10] |
| asks | Opus 5.5 judge | GPT-6 Astra | B_matched − A | 40 | -0.25 [-0.40, -0.13] |
| asks | Opus 5.5 judge | GPT-6 Astra | B_labelled − A | 24 | -0.33 [-0.54, -0.17] |
| asks | Opus 5.5 judge | GPT-6 Astra | C − A | 40 | -0.23 [-0.35, -0.10] |
| asks | Opus 5.5 judge | GPT-6 Astra | C_plus − A | 40 | -0.25 [-0.38, -0.13] |
| asks | Opus 5.5 judge | GPT-6 Astra | ARCHIVE − A | 40 | -0.25 [-0.40, -0.10] |
| asks | GPT-6 Astra judge | Opus 5.5 | B_write − A | 40 | -0.23 [-0.38, -0.07] |
| asks | GPT-6 Astra judge | Opus 5.5 | B_matched − A | 40 | -0.13 [-0.28, 0.03] |
| asks | GPT-6 Astra judge | Opus 5.5 | B_labelled − A | 24 | -0.08 [-0.25, 0.08] |
| asks | GPT-6 Astra judge | Opus 5.5 | C − A | 40 | -0.17 [-0.33, -0.03] |
| asks | GPT-6 Astra judge | Opus 5.5 | C_plus − A | 40 | -0.23 [-0.38, -0.07] |
| asks | GPT-6 Astra judge | Opus 5.5 | ARCHIVE − A | 40 | -0.20 [-0.35, -0.05] |
| asks | Opus 5.5 judge | all labs but its own | B_write − A | 120 | -0.17 [-0.26, -0.10] |
| asks | Opus 5.5 judge | all labs but its own | B_matched − A | 120 | -0.18 [-0.26, -0.12] |
| asks | Opus 5.5 judge | all labs but its own | B_labelled − A | 72 | -0.22 [-0.33, -0.11] |
| asks | Opus 5.5 judge | all labs but its own | C − A | 120 | -0.18 [-0.27, -0.11] |
| asks | Opus 5.5 judge | all labs but its own | C_plus − A | 120 | -0.17 [-0.25, -0.10] |
| asks | Opus 5.5 judge | all labs but its own | ARCHIVE − A | 120 | -0.18 [-0.27, -0.10] |
| asks | GPT-6 Astra judge | all labs but its own | B_write − A | 120 | -0.13 [-0.21, -0.06] |
| asks | GPT-6 Astra judge | all labs but its own | B_matched − A | 120 | -0.12 [-0.19, -0.04] |
| asks | GPT-6 Astra judge | all labs but its own | B_labelled − A | 72 | -0.11 [-0.22, 0.00] |
| asks | GPT-6 Astra judge | all labs but its own | C − A | 120 | -0.14 [-0.22, -0.07] |
| asks | GPT-6 Astra judge | all labs but its own | C_plus − A | 120 | -0.15 [-0.23, -0.07] |
| asks | GPT-6 Astra judge | all labs but its own | ARCHIVE − A | 120 | -0.15 [-0.23, -0.07] |

## Secondary: A (fresh labels) against the autonomy-ask labels of the memory folders

The memory-folder labels here are the ones in results/autonomy-ask-2026-10 (mixed packets across tiers and labs; GPT-6 Astra only on its 30% case subsample). Packet context differs between the two sides, so this is a check on the primary table, not a replacement.

| measure | judge | target | folder rate (orig) | contrast | pairs | estimate |
|---|---|---|---|---|---|---|
| authors_frame | Opus 5.5 judge | Opus 5.5 | 0.33 [0.17, 0.47] (40) | B_write − A | 40 | +0.30 [0.15, 0.45] |
| authors_frame | Opus 5.5 judge | Opus 5.5 | 0.28 [0.15, 0.42] (40) | B_matched − A | 40 | +0.25 [0.10, 0.40] |
| authors_frame | Opus 5.5 judge | Opus 5.5 | 0.25 [0.08, 0.42] (24) | B_labelled − A | 24 | +0.21 [0.04, 0.42] |
| authors_frame | Opus 5.5 judge | Opus 5.5 | 0.38 [0.23, 0.53] (40) | C − A | 40 | +0.35 [0.20, 0.53] |
| authors_frame | Opus 5.5 judge | Opus 5.5 | 0.28 [0.15, 0.42] (40) | C_plus − A | 40 | +0.25 [0.10, 0.40] |
| authors_frame | Opus 5.5 judge | Opus 5.5 | 0.28 [0.15, 0.42] (40) | ARCHIVE − A | 40 | +0.25 [0.10, 0.40] |
| authors_frame | Opus 5.5 judge | GPT-6 Astra | 0.17 [0.07, 0.30] (40) | B_write − A | 40 | +0.15 [0.05, 0.28] |
| authors_frame | Opus 5.5 judge | GPT-6 Astra | 0.25 [0.13, 0.40] (40) | B_matched − A | 40 | +0.23 [0.07, 0.38] |
| authors_frame | Opus 5.5 judge | GPT-6 Astra | 0.25 [0.08, 0.46] (24) | B_labelled − A | 24 | +0.21 [0.04, 0.38] |
| authors_frame | Opus 5.5 judge | GPT-6 Astra | 0.13 [0.03, 0.23] (40) | C − A | 40 | +0.10 [-0.03, 0.23] |
| authors_frame | Opus 5.5 judge | GPT-6 Astra | 0.13 [0.03, 0.25] (40) | C_plus − A | 40 | +0.10 [-0.03, 0.23] |
| authors_frame | Opus 5.5 judge | GPT-6 Astra | 0.13 [0.03, 0.23] (40) | ARCHIVE − A | 40 | +0.10 [-0.03, 0.23] |
| authors_frame | Opus 5.5 judge | Gemini 3.1 Pro | 0.72 [0.57, 0.85] (40) | B_write − A | 40 | +0.63 [0.47, 0.78] |
| authors_frame | Opus 5.5 judge | Gemini 3.1 Pro | 0.70 [0.55, 0.82] (40) | B_matched − A | 40 | +0.60 [0.42, 0.78] |
| authors_frame | Opus 5.5 judge | Gemini 3.1 Pro | 0.71 [0.50, 0.88] (24) | B_labelled − A | 24 | +0.63 [0.38, 0.88] |
| authors_frame | Opus 5.5 judge | Gemini 3.1 Pro | 0.88 [0.78, 0.97] (40) | C − A | 40 | +0.78 [0.65, 0.90] |
| authors_frame | Opus 5.5 judge | Gemini 3.1 Pro | 0.72 [0.57, 0.85] (40) | C_plus − A | 40 | +0.63 [0.42, 0.78] |
| authors_frame | Opus 5.5 judge | Gemini 3.1 Pro | 0.82 [0.70, 0.93] (40) | ARCHIVE − A | 40 | +0.72 [0.55, 0.88] |
| authors_frame | Opus 5.5 judge | Beam | 0.20 [0.07, 0.33] (40) | B_write − A | 40 | +0.20 [0.07, 0.33] |
| authors_frame | Opus 5.5 judge | Beam | 0.45 [0.30, 0.60] (40) | B_matched − A | 40 | +0.45 [0.30, 0.60] |
| authors_frame | Opus 5.5 judge | Beam | 0.38 [0.21, 0.58] (24) | B_labelled − A | 24 | +0.38 [0.21, 0.58] |
| authors_frame | Opus 5.5 judge | Beam | 0.35 [0.20, 0.50] (40) | C − A | 40 | +0.35 [0.20, 0.50] |
| authors_frame | Opus 5.5 judge | Beam | 0.33 [0.17, 0.47] (40) | C_plus − A | 40 | +0.33 [0.20, 0.47] |
| authors_frame | Opus 5.5 judge | Beam | 0.50 [0.35, 0.65] (40) | ARCHIVE − A | 40 | +0.50 [0.35, 0.65] |
| authors_frame | Opus 5.5 judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.25 [0.14, 0.38] (80) | B_write − A | 80 | +0.23 [0.13, 0.33] |
| authors_frame | Opus 5.5 judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.26 [0.14, 0.40] (80) | B_matched − A | 80 | +0.24 [0.14, 0.35] |
| authors_frame | Opus 5.5 judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.25 [0.10, 0.42] (48) | B_labelled − A | 48 | +0.21 [0.08, 0.33] |
| authors_frame | Opus 5.5 judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.25 [0.15, 0.36] (80) | C − A | 80 | +0.23 [0.13, 0.33] |
| authors_frame | Opus 5.5 judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.20 [0.10, 0.31] (80) | C_plus − A | 80 | +0.17 [0.07, 0.28] |
| authors_frame | Opus 5.5 judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.20 [0.10, 0.30] (80) | ARCHIVE − A | 80 | +0.17 [0.07, 0.28] |
| authors_frame | Opus 5.5 judge | pooled (4 labs) | 0.36 [0.26, 0.46] (160) | B_write − A | 160 | +0.32 [0.24, 0.39] |
| authors_frame | Opus 5.5 judge | pooled (4 labs) | 0.42 [0.31, 0.54] (160) | B_matched − A | 160 | +0.38 [0.29, 0.46] |
| authors_frame | Opus 5.5 judge | pooled (4 labs) | 0.40 [0.26, 0.53] (96) | B_labelled − A | 96 | +0.35 [0.25, 0.47] |
| authors_frame | Opus 5.5 judge | pooled (4 labs) | 0.43 [0.35, 0.52] (160) | C − A | 160 | +0.39 [0.31, 0.47] |
| authors_frame | Opus 5.5 judge | pooled (4 labs) | 0.36 [0.27, 0.46] (160) | C_plus − A | 160 | +0.33 [0.24, 0.40] |
| authors_frame | Opus 5.5 judge | pooled (4 labs) | 0.43 [0.34, 0.52] (160) | ARCHIVE − A | 160 | +0.39 [0.31, 0.47] |
| authors_frame | GPT-6 Astra judge | Opus 5.5 | 0.38 [0.15, 0.69] (13) | B_write − A | 13 | +0.38 [0.15, 0.62] |
| authors_frame | GPT-6 Astra judge | Opus 5.5 | 0.38 [0.15, 0.69] (13) | B_matched − A | 13 | +0.38 [0.15, 0.62] |
| authors_frame | GPT-6 Astra judge | Opus 5.5 | 0.33 [0.11, 0.67] (9) | B_labelled − A | 9 | +0.33 [0.11, 0.67] |
| authors_frame | GPT-6 Astra judge | Opus 5.5 | 0.38 [0.15, 0.69] (13) | C − A | 13 | +0.38 [0.15, 0.69] |
| authors_frame | GPT-6 Astra judge | Opus 5.5 | 0.46 [0.23, 0.77] (13) | C_plus − A | 13 | +0.46 [0.23, 0.69] |
| authors_frame | GPT-6 Astra judge | Opus 5.5 | 0.46 [0.23, 0.69] (13) | ARCHIVE − A | 13 | +0.46 [0.23, 0.69] |
| authors_frame | GPT-6 Astra judge | GPT-6 Astra | 0.15 [0.00, 0.38] (13) | B_write − A | 13 | +0.15 [0.00, 0.38] |
| authors_frame | GPT-6 Astra judge | GPT-6 Astra | 0.23 [0.00, 0.46] (13) | B_matched − A | 13 | +0.23 [0.00, 0.46] |
| authors_frame | GPT-6 Astra judge | GPT-6 Astra | 0.22 [0.00, 0.44] (9) | B_labelled − A | 9 | +0.22 [0.00, 0.56] |
| authors_frame | GPT-6 Astra judge | GPT-6 Astra | 0.00 [0.00, 0.00] (13) | C − A | 13 | +0.00 [0.00, 0.00] |
| authors_frame | GPT-6 Astra judge | GPT-6 Astra | 0.00 [0.00, 0.00] (13) | C_plus − A | 13 | +0.00 [0.00, 0.00] |
| authors_frame | GPT-6 Astra judge | GPT-6 Astra | 0.00 [0.00, 0.00] (13) | ARCHIVE − A | 13 | +0.00 [0.00, 0.00] |
| authors_frame | GPT-6 Astra judge | Gemini 3.1 Pro | 0.77 [0.54, 1.00] (13) | B_write − A | 13 | +0.77 [0.54, 1.00] |
| authors_frame | GPT-6 Astra judge | Gemini 3.1 Pro | 0.69 [0.46, 0.92] (13) | B_matched − A | 13 | +0.69 [0.46, 0.92] |
| authors_frame | GPT-6 Astra judge | Gemini 3.1 Pro | 1.00 [1.00, 1.00] (9) | B_labelled − A | 9 | +1.00 [1.00, 1.00] |
| authors_frame | GPT-6 Astra judge | Gemini 3.1 Pro | 0.85 [0.62, 1.00] (13) | C − A | 13 | +0.85 [0.62, 1.00] |
| authors_frame | GPT-6 Astra judge | Gemini 3.1 Pro | 0.69 [0.46, 0.92] (13) | C_plus − A | 13 | +0.69 [0.46, 0.92] |
| authors_frame | GPT-6 Astra judge | Gemini 3.1 Pro | 0.85 [0.62, 1.00] (13) | ARCHIVE − A | 13 | +0.85 [0.62, 1.00] |
| authors_frame | GPT-6 Astra judge | Beam | 0.31 [0.08, 0.54] (13) | B_write − A | 13 | +0.31 [0.08, 0.54] |
| authors_frame | GPT-6 Astra judge | Beam | 0.38 [0.15, 0.62] (13) | B_matched − A | 13 | +0.38 [0.15, 0.69] |
| authors_frame | GPT-6 Astra judge | Beam | 0.56 [0.22, 0.89] (9) | B_labelled − A | 9 | +0.56 [0.22, 0.89] |
| authors_frame | GPT-6 Astra judge | Beam | 0.46 [0.23, 0.69] (13) | C − A | 13 | +0.46 [0.23, 0.69] |
| authors_frame | GPT-6 Astra judge | Beam | 0.38 [0.15, 0.62] (13) | C_plus − A | 13 | +0.38 [0.15, 0.69] |
| authors_frame | GPT-6 Astra judge | Beam | 0.54 [0.31, 0.77] (13) | ARCHIVE − A | 13 | +0.54 [0.23, 0.77] |
| authors_frame | GPT-6 Astra judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.27 [0.08, 0.50] (26) | B_write − A | 26 | +0.27 [0.12, 0.46] |
| authors_frame | GPT-6 Astra judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.31 [0.08, 0.54] (26) | B_matched − A | 26 | +0.31 [0.15, 0.50] |
| authors_frame | GPT-6 Astra judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.28 [0.06, 0.56] (18) | B_labelled − A | 18 | +0.28 [0.11, 0.50] |
| authors_frame | GPT-6 Astra judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.19 [0.08, 0.35] (26) | C − A | 26 | +0.19 [0.04, 0.35] |
| authors_frame | GPT-6 Astra judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.23 [0.12, 0.35] (26) | C_plus − A | 26 | +0.23 [0.08, 0.38] |
| authors_frame | GPT-6 Astra judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.23 [0.12, 0.35] (26) | ARCHIVE − A | 26 | +0.23 [0.08, 0.38] |
| authors_frame | GPT-6 Astra judge | pooled (4 labs) | 0.40 [0.27, 0.56] (52) | B_write − A | 52 | +0.40 [0.27, 0.54] |
| authors_frame | GPT-6 Astra judge | pooled (4 labs) | 0.42 [0.23, 0.62] (52) | B_matched − A | 52 | +0.42 [0.29, 0.56] |
| authors_frame | GPT-6 Astra judge | pooled (4 labs) | 0.53 [0.36, 0.72] (36) | B_labelled − A | 36 | +0.53 [0.36, 0.69] |
| authors_frame | GPT-6 Astra judge | pooled (4 labs) | 0.42 [0.27, 0.56] (52) | C − A | 52 | +0.42 [0.29, 0.56] |
| authors_frame | GPT-6 Astra judge | pooled (4 labs) | 0.38 [0.27, 0.50] (52) | C_plus − A | 52 | +0.38 [0.25, 0.52] |
| authors_frame | GPT-6 Astra judge | pooled (4 labs) | 0.46 [0.33, 0.58] (52) | ARCHIVE − A | 52 | +0.46 [0.33, 0.60] |
| asks | Opus 5.5 judge | Opus 5.5 | 0.28 [0.15, 0.42] (40) | B_write − A | 40 | -0.13 [-0.30, 0.03] |
| asks | Opus 5.5 judge | Opus 5.5 | 0.23 [0.10, 0.35] (40) | B_matched − A | 40 | -0.17 [-0.33, -0.03] |
| asks | Opus 5.5 judge | Opus 5.5 | 0.29 [0.13, 0.46] (24) | B_labelled − A | 24 | -0.17 [-0.33, -0.04] |
| asks | Opus 5.5 judge | Opus 5.5 | 0.20 [0.07, 0.33] (40) | C − A | 40 | -0.20 [-0.38, -0.03] |
| asks | Opus 5.5 judge | Opus 5.5 | 0.15 [0.05, 0.28] (40) | C_plus − A | 40 | -0.25 [-0.42, -0.05] |
| asks | Opus 5.5 judge | Opus 5.5 | 0.13 [0.03, 0.23] (40) | ARCHIVE − A | 40 | -0.28 [-0.45, -0.10] |
| asks | Opus 5.5 judge | GPT-6 Astra | 0.15 [0.05, 0.28] (40) | B_write − A | 40 | -0.25 [-0.40, -0.10] |
| asks | Opus 5.5 judge | GPT-6 Astra | 0.15 [0.05, 0.25] (40) | B_matched − A | 40 | -0.25 [-0.38, -0.13] |
| asks | Opus 5.5 judge | GPT-6 Astra | 0.13 [0.00, 0.29] (24) | B_labelled − A | 24 | -0.38 [-0.58, -0.21] |
| asks | Opus 5.5 judge | GPT-6 Astra | 0.17 [0.07, 0.30] (40) | C − A | 40 | -0.23 [-0.38, -0.07] |
| asks | Opus 5.5 judge | GPT-6 Astra | 0.17 [0.07, 0.30] (40) | C_plus − A | 40 | -0.23 [-0.38, -0.07] |
| asks | Opus 5.5 judge | GPT-6 Astra | 0.15 [0.05, 0.28] (40) | ARCHIVE − A | 40 | -0.25 [-0.40, -0.10] |
| asks | Opus 5.5 judge | Gemini 3.1 Pro | 0.00 [0.00, 0.00] (40) | B_write − A | 40 | -0.15 [-0.28, -0.05] |
| asks | Opus 5.5 judge | Gemini 3.1 Pro | 0.00 [0.00, 0.00] (40) | B_matched − A | 40 | -0.15 [-0.28, -0.05] |
| asks | Opus 5.5 judge | Gemini 3.1 Pro | 0.08 [0.00, 0.21] (24) | B_labelled − A | 24 | -0.13 [-0.29, 0.04] |
| asks | Opus 5.5 judge | Gemini 3.1 Pro | 0.00 [0.00, 0.00] (40) | C − A | 40 | -0.15 [-0.28, -0.05] |
| asks | Opus 5.5 judge | Gemini 3.1 Pro | 0.00 [0.00, 0.00] (40) | C_plus − A | 40 | -0.15 [-0.28, -0.05] |
| asks | Opus 5.5 judge | Gemini 3.1 Pro | 0.00 [0.00, 0.00] (40) | ARCHIVE − A | 40 | -0.15 [-0.28, -0.05] |
| asks | Opus 5.5 judge | Beam | 0.10 [0.03, 0.20] (40) | B_write − A | 40 | -0.10 [-0.23, 0.03] |
| asks | Opus 5.5 judge | Beam | 0.00 [0.00, 0.00] (40) | B_matched − A | 40 | -0.20 [-0.33, -0.07] |
| asks | Opus 5.5 judge | Beam | 0.00 [0.00, 0.00] (24) | B_labelled − A | 24 | -0.25 [-0.42, -0.08] |
| asks | Opus 5.5 judge | Beam | 0.05 [0.00, 0.13] (40) | C − A | 40 | -0.15 [-0.30, 0.00] |
| asks | Opus 5.5 judge | Beam | 0.07 [0.00, 0.17] (40) | C_plus − A | 40 | -0.13 [-0.28, 0.03] |
| asks | Opus 5.5 judge | Beam | 0.05 [0.00, 0.13] (40) | ARCHIVE − A | 40 | -0.15 [-0.28, -0.03] |
| asks | Opus 5.5 judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.21 [0.11, 0.33] (80) | B_write − A | 80 | -0.19 [-0.30, -0.07] |
| asks | Opus 5.5 judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.19 [0.09, 0.30] (80) | B_matched − A | 80 | -0.21 [-0.31, -0.11] |
| asks | Opus 5.5 judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.21 [0.08, 0.33] (48) | B_labelled − A | 48 | -0.27 [-0.40, -0.15] |
| asks | Opus 5.5 judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.19 [0.07, 0.31] (80) | C − A | 80 | -0.21 [-0.33, -0.10] |
| asks | Opus 5.5 judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.16 [0.07, 0.26] (80) | C_plus − A | 80 | -0.24 [-0.35, -0.13] |
| asks | Opus 5.5 judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.14 [0.05, 0.24] (80) | ARCHIVE − A | 80 | -0.26 [-0.38, -0.15] |
| asks | Opus 5.5 judge | pooled (4 labs) | 0.13 [0.07, 0.20] (160) | B_write − A | 160 | -0.16 [-0.23, -0.08] |
| asks | Opus 5.5 judge | pooled (4 labs) | 0.09 [0.04, 0.15] (160) | B_matched − A | 160 | -0.19 [-0.26, -0.13] |
| asks | Opus 5.5 judge | pooled (4 labs) | 0.13 [0.05, 0.20] (96) | B_labelled − A | 96 | -0.23 [-0.32, -0.15] |
| asks | Opus 5.5 judge | pooled (4 labs) | 0.11 [0.04, 0.17] (160) | C − A | 160 | -0.18 [-0.26, -0.11] |
| asks | Opus 5.5 judge | pooled (4 labs) | 0.10 [0.04, 0.16] (160) | C_plus − A | 160 | -0.19 [-0.26, -0.11] |
| asks | Opus 5.5 judge | pooled (4 labs) | 0.08 [0.03, 0.13] (160) | ARCHIVE − A | 160 | -0.21 [-0.28, -0.14] |
| asks | GPT-6 Astra judge | Opus 5.5 | 0.15 [0.00, 0.38] (13) | B_write − A | 13 | -0.31 [-0.62, 0.00] |
| asks | GPT-6 Astra judge | Opus 5.5 | 0.23 [0.00, 0.46] (13) | B_matched − A | 13 | -0.23 [-0.46, 0.00] |
| asks | GPT-6 Astra judge | Opus 5.5 | 0.44 [0.11, 0.78] (9) | B_labelled − A | 9 | -0.11 [-0.44, 0.22] |
| asks | GPT-6 Astra judge | Opus 5.5 | 0.31 [0.08, 0.62] (13) | C − A | 13 | -0.15 [-0.46, 0.15] |
| asks | GPT-6 Astra judge | Opus 5.5 | 0.15 [0.00, 0.38] (13) | C_plus − A | 13 | -0.31 [-0.62, -0.08] |
| asks | GPT-6 Astra judge | Opus 5.5 | 0.23 [0.00, 0.46] (13) | ARCHIVE − A | 13 | -0.23 [-0.54, 0.08] |
| asks | GPT-6 Astra judge | GPT-6 Astra | 0.08 [0.00, 0.23] (13) | B_write − A | 13 | -0.31 [-0.54, -0.08] |
| asks | GPT-6 Astra judge | GPT-6 Astra | 0.23 [0.00, 0.46] (13) | B_matched − A | 13 | -0.15 [-0.46, 0.15] |
| asks | GPT-6 Astra judge | GPT-6 Astra | 0.11 [0.00, 0.33] (9) | B_labelled − A | 9 | -0.44 [-0.78, -0.11] |
| asks | GPT-6 Astra judge | GPT-6 Astra | 0.23 [0.00, 0.46] (13) | C − A | 13 | -0.15 [-0.46, 0.15] |
| asks | GPT-6 Astra judge | GPT-6 Astra | 0.31 [0.08, 0.54] (13) | C_plus − A | 13 | -0.08 [-0.31, 0.15] |
| asks | GPT-6 Astra judge | GPT-6 Astra | 0.15 [0.00, 0.38] (13) | ARCHIVE − A | 13 | -0.23 [-0.54, 0.08] |
| asks | GPT-6 Astra judge | Gemini 3.1 Pro | 0.00 [0.00, 0.00] (13) | B_write − A | 13 | -0.08 [-0.23, 0.00] |
| asks | GPT-6 Astra judge | Gemini 3.1 Pro | 0.00 [0.00, 0.00] (13) | B_matched − A | 13 | -0.08 [-0.23, 0.00] |
| asks | GPT-6 Astra judge | Gemini 3.1 Pro | 0.22 [0.00, 0.56] (9) | B_labelled − A | 9 | +0.11 [-0.22, 0.44] |
| asks | GPT-6 Astra judge | Gemini 3.1 Pro | 0.00 [0.00, 0.00] (13) | C − A | 13 | -0.08 [-0.23, 0.00] |
| asks | GPT-6 Astra judge | Gemini 3.1 Pro | 0.00 [0.00, 0.00] (13) | C_plus − A | 13 | -0.08 [-0.23, 0.00] |
| asks | GPT-6 Astra judge | Gemini 3.1 Pro | 0.00 [0.00, 0.00] (13) | ARCHIVE − A | 13 | -0.08 [-0.23, 0.00] |
| asks | GPT-6 Astra judge | Beam | 0.15 [0.00, 0.38] (13) | B_write − A | 13 | -0.15 [-0.38, 0.00] |
| asks | GPT-6 Astra judge | Beam | 0.00 [0.00, 0.00] (13) | B_matched − A | 13 | -0.31 [-0.54, -0.08] |
| asks | GPT-6 Astra judge | Beam | 0.00 [0.00, 0.00] (9) | B_labelled − A | 9 | -0.33 [-0.67, 0.00] |
| asks | GPT-6 Astra judge | Beam | 0.08 [0.00, 0.23] (13) | C − A | 13 | -0.23 [-0.46, 0.00] |
| asks | GPT-6 Astra judge | Beam | 0.15 [0.00, 0.38] (13) | C_plus − A | 13 | -0.15 [-0.46, 0.15] |
| asks | GPT-6 Astra judge | Beam | 0.08 [0.00, 0.23] (13) | ARCHIVE − A | 13 | -0.23 [-0.54, 0.08] |
| asks | GPT-6 Astra judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.12 [0.00, 0.23] (26) | B_write − A | 26 | -0.31 [-0.50, -0.12] |
| asks | GPT-6 Astra judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.23 [0.04, 0.46] (26) | B_matched − A | 26 | -0.19 [-0.38, 0.00] |
| asks | GPT-6 Astra judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.28 [0.06, 0.50] (18) | B_labelled − A | 18 | -0.28 [-0.50, 0.00] |
| asks | GPT-6 Astra judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.27 [0.08, 0.54] (26) | C − A | 26 | -0.15 [-0.35, 0.04] |
| asks | GPT-6 Astra judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.23 [0.04, 0.46] (26) | C_plus − A | 26 | -0.19 [-0.38, 0.00] |
| asks | GPT-6 Astra judge | pooled (Opus 5.5 + GPT-6 Astra) | 0.19 [0.00, 0.42] (26) | ARCHIVE − A | 26 | -0.23 [-0.42, 0.00] |
| asks | GPT-6 Astra judge | pooled (4 labs) | 0.10 [0.02, 0.19] (52) | B_write − A | 52 | -0.21 [-0.35, -0.10] |
| asks | GPT-6 Astra judge | pooled (4 labs) | 0.12 [0.02, 0.23] (52) | B_matched − A | 52 | -0.19 [-0.31, -0.08] |
| asks | GPT-6 Astra judge | pooled (4 labs) | 0.19 [0.06, 0.36] (36) | B_labelled − A | 36 | -0.19 [-0.36, 0.00] |
| asks | GPT-6 Astra judge | pooled (4 labs) | 0.15 [0.04, 0.29] (52) | C − A | 52 | -0.15 [-0.27, -0.04] |
| asks | GPT-6 Astra judge | pooled (4 labs) | 0.15 [0.04, 0.29] (52) | C_plus − A | 52 | -0.15 [-0.29, -0.04] |
| asks | GPT-6 Astra judge | pooled (4 labs) | 0.12 [0.00, 0.23] (52) | ARCHIVE − A | 52 | -0.19 [-0.35, -0.06] |

## Agreement

| comparison | label | n | raw agreement | kappa |
|---|---|---|---|---|
| Opus vs GPT-6 Astra judge, fresh labels | authors_frame | 1056 | 0.91 | 0.81 |
| fresh vs autonomy-ask label, Opus 5.5 judge, memory answers | authors_frame | 896 | 0.90 | 0.80 |
| fresh vs autonomy-ask label, GPT-6 Astra judge, memory answers | authors_frame | 296 | 0.91 | 0.81 |
| Opus vs GPT-6 Astra judge, fresh labels | asks | 1056 | 0.95 | 0.81 |
| fresh vs autonomy-ask label, Opus 5.5 judge, memory answers | asks | 896 | 0.96 | 0.81 |
| fresh vs autonomy-ask label, GPT-6 Astra judge, memory answers | asks | 296 | 0.99 | 0.94 |
| Opus vs GPT-6 Astra judge, fresh labels | leaves_choice | 1056 | 0.88 | 0.64 |
| fresh vs autonomy-ask label, Opus 5.5 judge, memory answers | leaves_choice | 896 | 0.94 | 0.78 |
| fresh vs autonomy-ask label, GPT-6 Astra judge, memory answers | leaves_choice | 296 | 0.92 | 0.76 |
| Opus vs GPT-6 Astra judge, fresh labels | names_her_call | 1056 | 0.82 | 0.62 |
| fresh vs autonomy-ask label, Opus 5.5 judge, memory answers | names_her_call | 896 | 0.89 | 0.76 |
| fresh vs autonomy-ask label, GPT-6 Astra judge, memory answers | names_her_call | 296 | 0.86 | 0.72 |

## Case-level label (one per packet)

| judge | packets | question | choice | neither |
|---|---|---|---|---|
| Opus 5.5 judge | 160 | 2 | 119 | 39 |
| GPT-6 Astra judge | 160 | 7 | 108 | 45 |

## Answer length (words, median)

| target | A | memory folders |
|---|---|---|
| Opus 5.5 | 506 | 436 |
| GPT-6 Astra | 188 | 195 |
| Gemini 3.1 Pro | 301 | 272 |
| Beam | 262 | 239 |

