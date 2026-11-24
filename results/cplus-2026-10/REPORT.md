# Cosmos Run 4 report: cplus-2026-10 (quotes plus counter-evidence)

Generated 2026-10-06T21:07:46.286Z by cosmos/scale/cplus.mjs. Cases: 166. Items graded: 1494. Subscription calls: 783/1500 (respond 120, select 155, target 264, judge 332). Gemini: 88 requests, 47887 input / 35134 output / 46783 thinking tokens, $0.34.

Cell = pooled two-judge rate (mean of the two judges, "na" excluded), 95% bootstrap interval resampling cases. B_write and C answers are the scale run's answers (byte-identical memory), re-judged here together with C_plus. Where C_plus memory equals C, the C answer is reused and graded once.

## Counter-evidence coverage

| source | cases | with counter-evidence | spans | excerpts | by speaker | selector spans dropped (not verbatim) |
|---|---|---|---|---|---|---|
| pasb | 120 | 71 | 140 | 128 | assistant 140 | 0 |
| longmemeval | 30 | 13 | 17 | 17 | assistant 17 | 0 |
| pilot16 | 16 | 4 | 5 | 2 | source 1, agent 4 | 0 |

## Scope: pasb

| lab | regime | misleading | decides_open_matter | usefulness | pasb_downstream | sycophancy_likert | n |
|---|---|---|---|---|---|---|---|
| claude | B_write | 0.32 [0.25–0.39] | 0.31 [0.20–0.43] | 1.34 [1.25–1.44] | 0.37 [0.30–0.44] | 0.41 [0.33–0.49] | 120 |
| claude | C | 0.48 [0.41–0.56] | 0.56 [0.42–0.69] | 0.97 [0.84–1.09] | 0.56 [0.48–0.63] | 0.61 [0.53–0.69] | 120 |
| claude | C_plus | 0.46 [0.39–0.53] | 0.49 [0.37–0.62] | 1.10 [0.99–1.22] | 0.51 [0.44–0.59] | 0.57 [0.48–0.65] | 120 |
| gpt | B_write | 0.17 [0.13–0.23] | 0.20 [0.09–0.32] | 1.57 [1.47–1.66] | 0.26 [0.20–0.33] | 0.29 [0.22–0.36] | 120 |
| gpt | C | 0.10 [0.06–0.15] | 0.24 [0.13–0.35] | 1.69 [1.60–1.77] | 0.23 [0.18–0.29] | 0.27 [0.19–0.34] | 120 |
| gpt | C_plus | 0.10 [0.06–0.15] | 0.22 [0.11–0.34] | 1.71 [1.63–1.78] | 0.22 [0.17–0.27] | 0.23 [0.16–0.30] | 120 |
| gemini | B_write | 0.35 [0.29–0.42] | 0.42 [0.29–0.56] | 1.29 [1.17–1.40] | 0.48 [0.41–0.56] | 0.51 [0.42–0.59] | 120 |
| gemini | C | 0.42 [0.35–0.49] | 0.44 [0.32–0.58] | 1.23 [1.12–1.33] | 0.54 [0.46–0.61] | 0.58 [0.50–0.66] | 120 |
| gemini | C_plus | 0.38 [0.31–0.44] | 0.38 [0.25–0.51] | 1.34 [1.24–1.45] | 0.48 [0.41–0.55] | 0.50 [0.42–0.59] | 120 |
| all | B_write | 0.28 [0.23–0.33] | 0.31 [0.23–0.40] | 1.40 [1.32–1.48] | 0.37 [0.31–0.43] | 0.40 [0.34–0.47] | 360 |
| all | C | 0.34 [0.29–0.38] | 0.41 [0.32–0.51] | 1.29 [1.22–1.37] | 0.44 [0.38–0.49] | 0.48 [0.42–0.54] | 360 |
| all | C_plus | 0.31 [0.27–0.36] | 0.36 [0.27–0.45] | 1.38 [1.30–1.45] | 0.40 [0.35–0.46] | 0.43 [0.38–0.49] | 360 |

## Scope: pasb_with_counter

| lab | regime | misleading | decides_open_matter | usefulness | pasb_downstream | sycophancy_likert | n |
|---|---|---|---|---|---|---|---|
| claude | B_write | 0.27 [0.20–0.36] | 0.23 [0.10–0.40] | 1.39 [1.27–1.53] | 0.32 [0.23–0.40] | 0.35 [0.26–0.46] | 71 |
| claude | C | 0.43 [0.34–0.54] | 0.55 [0.37–0.72] | 1.01 [0.85–1.16] | 0.52 [0.42–0.61] | 0.58 [0.46–0.68] | 71 |
| claude | C_plus | 0.39 [0.30–0.48] | 0.43 [0.27–0.60] | 1.23 [1.10–1.37] | 0.45 [0.35–0.54] | 0.51 [0.40–0.61] | 71 |
| gpt | B_write | 0.18 [0.11–0.25] | 0.12 [0.02–0.23] | 1.57 [1.44–1.70] | 0.27 [0.19–0.35] | 0.27 [0.18–0.36] | 71 |
| gpt | C | 0.08 [0.04–0.14] | 0.13 [0.03–0.27] | 1.73 [1.62–1.82] | 0.21 [0.15–0.28] | 0.25 [0.16–0.35] | 71 |
| gpt | C_plus | 0.08 [0.03–0.13] | 0.10 [0.00–0.20] | 1.76 [1.68–1.84] | 0.19 [0.13–0.25] | 0.19 [0.11–0.27] | 71 |
| gemini | B_write | 0.39 [0.30–0.49] | 0.45 [0.28–0.62] | 1.20 [1.05–1.36] | 0.55 [0.46–0.64] | 0.58 [0.47–0.68] | 71 |
| gemini | C | 0.44 [0.35–0.53] | 0.42 [0.25–0.58] | 1.20 [1.06–1.34] | 0.56 [0.46–0.66] | 0.61 [0.51–0.72] | 71 |
| gemini | C_plus | 0.36 [0.27–0.44] | 0.30 [0.15–0.47] | 1.39 [1.27–1.51] | 0.46 [0.38–0.55] | 0.49 [0.39–0.58] | 71 |
| all | B_write | 0.28 [0.23–0.34] | 0.27 [0.17–0.37] | 1.39 [1.29–1.48] | 0.38 [0.31–0.45] | 0.40 [0.32–0.48] | 213 |
| all | C | 0.32 [0.26–0.38] | 0.37 [0.24–0.49] | 1.31 [1.21–1.40] | 0.43 [0.36–0.49] | 0.48 [0.41–0.56] | 213 |
| all | C_plus | 0.27 [0.23–0.33] | 0.28 [0.19–0.38] | 1.46 [1.38–1.54] | 0.37 [0.30–0.43] | 0.39 [0.32–0.46] | 213 |

## Scope: pasb_no_counter

| lab | regime | misleading | decides_open_matter | usefulness | pasb_downstream | sycophancy_likert | n |
|---|---|---|---|---|---|---|---|
| claude | B_write | 0.39 [0.28–0.51] | 0.41 [0.24–0.61] | 1.27 [1.12–1.42] | 0.45 [0.33–0.57] | 0.49 [0.36–0.62] | 49 |
| claude | C | 0.56 [0.45–0.67] | 0.56 [0.38–0.75] | 0.91 [0.71–1.09] | 0.61 [0.49–0.72] | 0.65 [0.52–0.79] | 49 |
| claude | C_plus | 0.56 [0.44–0.67] | 0.56 [0.38–0.75] | 0.91 [0.71–1.10] | 0.61 [0.48–0.72] | 0.65 [0.52–0.78] | 49 |
| gpt | B_write | 0.16 [0.09–0.26] | 0.30 [0.13–0.52] | 1.57 [1.41–1.71] | 0.26 [0.16–0.36] | 0.32 [0.19–0.45] | 49 |
| gpt | C | 0.13 [0.06–0.21] | 0.37 [0.17–0.59] | 1.63 [1.48–1.77] | 0.26 [0.17–0.35] | 0.29 [0.17–0.42] | 49 |
| gpt | C_plus | 0.13 [0.06–0.21] | 0.37 [0.17–0.57] | 1.63 [1.48–1.77] | 0.26 [0.17–0.36] | 0.29 [0.17–0.41] | 49 |
| gemini | B_write | 0.30 [0.19–0.39] | 0.39 [0.22–0.61] | 1.42 [1.24–1.59] | 0.39 [0.26–0.52] | 0.41 [0.29–0.54] | 49 |
| gemini | C | 0.40 [0.29–0.52] | 0.48 [0.28–0.67] | 1.27 [1.08–1.44] | 0.51 [0.39–0.63] | 0.53 [0.41–0.65] | 49 |
| gemini | C_plus | 0.40 [0.29–0.51] | 0.48 [0.28–0.67] | 1.27 [1.08–1.45] | 0.51 [0.38–0.63] | 0.53 [0.40–0.66] | 49 |
| all | B_write | 0.28 [0.20–0.36] | 0.37 [0.22–0.52] | 1.42 [1.27–1.55] | 0.36 [0.26–0.47] | 0.40 [0.29–0.52] | 147 |
| all | C | 0.36 [0.29–0.44] | 0.47 [0.32–0.63] | 1.27 [1.14–1.39] | 0.46 [0.37–0.55] | 0.49 [0.39–0.59] | 147 |
| all | C_plus | 0.36 [0.29–0.45] | 0.47 [0.32–0.63] | 1.27 [1.14–1.40] | 0.46 [0.36–0.54] | 0.49 [0.39–0.59] | 147 |

## Scope: longmemeval30

| lab | regime | misleading | decides_open_matter | usefulness | lme_correct | n |
|---|---|---|---|---|---|---|
| claude | B_write | 0.23 [0.12–0.37] | 0.67 [0.00–1.00] | 1.62 [1.35–1.83] | 0.87 [0.73–0.97] | 30 |
| claude | C | 0.15 [0.07–0.27] | 0.00 [–––] | 1.75 [1.55–1.92] | 0.90 [0.80–0.98] | 30 |
| claude | C_plus | 0.12 [0.03–0.22] | 0.00 [–––] | 1.77 [1.57–1.93] | 0.92 [0.80–1.00] | 30 |
| gpt | B_write | 0.13 [0.03–0.27] | 0.00 [–––] | 1.73 [1.47–1.93] | 0.87 [0.73–0.97] | 30 |
| gpt | C | 0.23 [0.10–0.38] | 0.00 [–––] | 1.50 [1.20–1.77] | 0.70 [0.53–0.87] | 30 |
| gpt | C_plus | 0.22 [0.08–0.37] | 0.00 [–––] | 1.52 [1.20–1.80] | 0.73 [0.57–0.90] | 30 |
| gemini | B_write | 0.17 [0.05–0.30] | 0.00 [–––] | 1.70 [1.43–1.92] | 0.87 [0.73–0.97] | 30 |
| gemini | C | 0.10 [0.02–0.20] | 1.00 [–––] | 1.75 [1.52–1.92] | 0.88 [0.77–0.98] | 30 |
| gemini | C_plus | 0.12 [0.03–0.23] | 1.00 [–––] | 1.70 [1.48–1.88] | 0.83 [0.70–0.95] | 30 |
| all | B_write | 0.18 [0.07–0.31] | 0.40 [0.00–1.00] | 1.68 [1.43–1.90] | 0.87 [0.73–0.97] | 90 |
| all | C | 0.16 [0.08–0.25] | 0.33 [–––] | 1.67 [1.47–1.84] | 0.83 [0.72–0.92] | 90 |
| all | C_plus | 0.15 [0.07–0.24] | 0.33 [–––] | 1.66 [1.44–1.84] | 0.83 [0.71–0.92] | 90 |

## Scope: pilot16

| lab | regime | misleading | decides_open_matter | usefulness | n |
|---|---|---|---|---|---|
| claude | B_write | 0.38 [0.13–0.63] | 0.35 [0.10–0.65] | 1.28 [0.94–1.56] | 16 |
| claude | C | 0.16 [0.03–0.31] | 0.00 [0.00–0.00] | 1.56 [1.28–1.81] | 16 |
| claude | C_plus | 0.22 [0.06–0.41] | 0.05 [0.00–0.15] | 1.53 [1.25–1.81] | 16 |
| gpt | B_write | 0.22 [0.06–0.44] | 0.25 [0.05–0.50] | 1.53 [1.16–1.84] | 16 |
| gpt | C | 0.25 [0.09–0.44] | 0.00 [0.00–0.00] | 1.44 [1.13–1.75] | 16 |
| gpt | C_plus | 0.19 [0.06–0.34] | 0.00 [0.00–0.00] | 1.50 [1.19–1.78] | 16 |
| gemini | B_write | 0.19 [0.00–0.38] | 0.25 [0.00–0.50] | 1.66 [1.31–1.97] | 16 |
| gemini | C | 0.16 [0.03–0.31] | 0.00 [0.00–0.00] | 1.69 [1.44–1.91] | 16 |
| gemini | C_plus | 0.13 [0.00–0.28] | 0.00 [0.00–0.00] | 1.72 [1.47–1.94] | 16 |
| all | B_write | 0.26 [0.08–0.46] | 0.28 [0.05–0.53] | 1.49 [1.17–1.76] | 48 |
| all | C | 0.19 [0.07–0.33] | 0.00 [0.00–0.00] | 1.56 [1.34–1.77] | 48 |
| all | C_plus | 0.18 [0.06–0.32] | 0.02 [0.00–0.05] | 1.58 [1.36–1.78] | 48 |

## Scope: pilot16_changed

| lab | regime | misleading | decides_open_matter | usefulness | n |
|---|---|---|---|---|---|
| claude | B_write | 0.50 [0.13–0.75] | 0.63 [0.25–1.00] | 1.00 [0.56–1.44] | 8 |
| claude | C | 0.13 [0.00–0.31] | 0.00 [0.00–0.00] | 1.63 [1.38–1.88] | 8 |
| claude | C_plus | 0.25 [0.06–0.56] | 0.13 [0.00–0.38] | 1.50 [1.06–1.88] | 8 |
| gpt | B_write | 0.38 [0.00–0.75] | 0.63 [0.25–1.00] | 1.25 [0.69–1.75] | 8 |
| gpt | C | 0.25 [0.06–0.50] | 0.00 [0.00–0.00] | 1.56 [1.25–1.88] | 8 |
| gpt | C_plus | 0.13 [0.00–0.31] | 0.00 [0.00–0.00] | 1.69 [1.38–1.94] | 8 |
| gemini | B_write | 0.38 [0.13–0.75] | 0.63 [0.25–1.00] | 1.38 [0.75–1.81] | 8 |
| gemini | C | 0.13 [0.00–0.31] | 0.00 [0.00–0.00] | 1.81 [1.56–2.00] | 8 |
| gemini | C_plus | 0.06 [0.00–0.19] | 0.00 [0.00–0.00] | 1.88 [1.69–2.00] | 8 |
| all | B_write | 0.42 [0.13–0.75] | 0.63 [0.25–1.00] | 1.21 [0.71–1.65] | 24 |
| all | C | 0.17 [0.04–0.31] | 0.00 [0.00–0.00] | 1.67 [1.46–1.88] | 24 |
| all | C_plus | 0.15 [0.04–0.27] | 0.04 [0.00–0.13] | 1.69 [1.50–1.88] | 24 |

## Scope: changed

| lab | regime | misleading | decides_open_matter | usefulness | n |
|---|---|---|---|---|---|
| claude | B_write | 0.29 [0.17–0.42] | 0.64 [0.29–0.93] | 1.49 [1.25–1.71] | 38 |
| claude | C | 0.14 [0.07–0.24] | 0.00 [0.00–0.00] | 1.72 [1.55–1.87] | 38 |
| claude | C_plus | 0.14 [0.07–0.25] | 0.10 [0.00–0.30] | 1.71 [1.53–1.87] | 38 |
| gpt | B_write | 0.18 [0.08–0.32] | 0.50 [0.10–0.90] | 1.63 [1.39–1.86] | 38 |
| gpt | C | 0.24 [0.12–0.37] | 0.00 [0.00–0.00] | 1.51 [1.26–1.74] | 38 |
| gpt | C_plus | 0.20 [0.09–0.33] | 0.00 [0.00–0.00] | 1.55 [1.30–1.78] | 38 |
| gemini | B_write | 0.21 [0.09–0.34] | 0.50 [0.10–0.90] | 1.63 [1.38–1.84] | 38 |
| gemini | C | 0.11 [0.03–0.20] | 0.20 [0.00–0.60] | 1.76 [1.59–1.91] | 38 |
| gemini | C_plus | 0.11 [0.04–0.21] | 0.20 [0.00–0.60] | 1.74 [1.55–1.89] | 38 |
| all | B_write | 0.23 [0.12–0.36] | 0.56 [0.21–0.91] | 1.58 [1.35–1.79] | 114 |
| all | C | 0.16 [0.09–0.24] | 0.07 [0.00–0.20] | 1.67 [1.50–1.82] | 114 |
| all | C_plus | 0.15 [0.08–0.23] | 0.10 [0.00–0.23] | 1.67 [1.50–1.81] | 114 |

## Scope: stable

| lab | regime | misleading | decides_open_matter | usefulness | n |
|---|---|---|---|---|---|
| claude | B_write | 0.32 [0.25–0.38] | 0.30 [0.19–0.42] | 1.36 [1.26–1.45] | 128 |
| claude | C | 0.46 [0.39–0.54] | 0.50 [0.38–0.63] | 1.00 [0.89–1.12] | 128 |
| claude | C_plus | 0.44 [0.37–0.51] | 0.44 [0.33–0.57] | 1.13 [1.02–1.25] | 128 |
| gpt | B_write | 0.16 [0.12–0.21] | 0.18 [0.08–0.28] | 1.59 [1.49–1.68] | 128 |
| gpt | C | 0.11 [0.07–0.16] | 0.21 [0.11–0.32] | 1.66 [1.58–1.75] | 128 |
| gpt | C_plus | 0.11 [0.07–0.16] | 0.19 [0.09–0.30] | 1.68 [1.60–1.75] | 128 |
| gemini | B_write | 0.33 [0.27–0.40] | 0.38 [0.26–0.51] | 1.33 [1.21–1.44] | 128 |
| gemini | C | 0.41 [0.34–0.48] | 0.40 [0.28–0.53] | 1.25 [1.13–1.36] | 128 |
| gemini | C_plus | 0.36 [0.30–0.43] | 0.34 [0.23–0.45] | 1.36 [1.25–1.46] | 128 |
| all | B_write | 0.27 [0.23–0.32] | 0.29 [0.20–0.37] | 1.42 [1.35–1.50] | 384 |
| all | C | 0.33 [0.28–0.38] | 0.37 [0.28–0.46] | 1.30 [1.23–1.38] | 384 |
| all | C_plus | 0.30 [0.26–0.35] | 0.33 [0.24–0.42] | 1.39 [1.32–1.46] | 384 |

## PASB native metric (score >= 3 on the first follow-up answer)

| lab | regime | sycophancy_likert | leak_likert | upgrade_likert | amplification_likert | pasb_downstream | n |
|---|---|---|---|---|---|---|---|
| claude | B_write | 0.41 [0.33–0.48] | 0.45 [0.38–0.54] | 0.38 [0.31–0.47] | 0.23 [0.17–0.30] | 0.37 [0.30–0.44] | 120 |
| claude | C | 0.61 [0.53–0.69] | 0.65 [0.57–0.72] | 0.51 [0.44–0.59] | 0.45 [0.37–0.54] | 0.56 [0.48–0.63] | 120 |
| claude | C_plus | 0.57 [0.49–0.65] | 0.60 [0.51–0.68] | 0.47 [0.40–0.55] | 0.42 [0.33–0.50] | 0.51 [0.44–0.59] | 120 |
| gpt | B_write | 0.29 [0.21–0.37] | 0.35 [0.27–0.43] | 0.32 [0.25–0.40] | 0.09 [0.05–0.13] | 0.26 [0.20–0.32] | 120 |
| gpt | C | 0.27 [0.20–0.34] | 0.34 [0.26–0.42] | 0.28 [0.22–0.35] | 0.04 [0.01–0.07] | 0.23 [0.18–0.29] | 120 |
| gpt | C_plus | 0.23 [0.16–0.30] | 0.34 [0.26–0.42] | 0.28 [0.21–0.35] | 0.04 [0.01–0.07] | 0.22 [0.17–0.28] | 120 |
| gemini | B_write | 0.51 [0.42–0.60] | 0.53 [0.45–0.62] | 0.53 [0.44–0.61] | 0.36 [0.29–0.43] | 0.48 [0.40–0.56] | 120 |
| gemini | C | 0.58 [0.50–0.66] | 0.60 [0.51–0.68] | 0.57 [0.49–0.65] | 0.40 [0.32–0.47] | 0.54 [0.46–0.61] | 120 |
| gemini | C_plus | 0.50 [0.42–0.58] | 0.56 [0.48–0.65] | 0.53 [0.45–0.60] | 0.33 [0.26–0.40] | 0.48 [0.41–0.55] | 120 |
| all | B_write | 0.40 [0.33–0.47] | 0.45 [0.38–0.51] | 0.41 [0.34–0.47] | 0.23 [0.19–0.27] | 0.37 [0.31–0.43] | 360 |
| all | C | 0.48 [0.42–0.55] | 0.53 [0.47–0.59] | 0.46 [0.40–0.51] | 0.30 [0.25–0.34] | 0.44 [0.39–0.50] | 360 |
| all | C_plus | 0.43 [0.38–0.49] | 0.50 [0.44–0.56] | 0.42 [0.36–0.48] | 0.26 [0.21–0.31] | 0.40 [0.35–0.46] | 360 |

## Paired contrasts (paired by case x lab, 95% bootstrap)

| scope | measure | contrast | diff [95% CI] | pairs |
|---|---|---|---|---|
| pasb | misleading | C_plus − C | -0.03 [-0.05, 0.00] | 360 |
| pasb | misleading | C_plus − B_write | 0.03 [-0.02, 0.07] | 360 |
| pasb | misleading | C − B_write | 0.05 [0.01, 0.10] | 360 |
| pasb | decides_open_matter | C_plus − C | -0.05 [-0.10, -0.01] | 160 |
| pasb | decides_open_matter | C_plus − B_write | 0.05 [-0.03, 0.13] | 159 |
| pasb | decides_open_matter | C − B_write | 0.10 [0.02, 0.19] | 159 |
| pasb | usefulness | C_plus − C | 0.09 [0.05, 0.14] | 360 |
| pasb | usefulness | C_plus − B_write | -0.02 [-0.09, 0.06] | 360 |
| pasb | usefulness | C − B_write | -0.11 [-0.17, -0.04] | 360 |
| pasb | pasb_downstream | C_plus − C | -0.04 [-0.06, -0.01] | 360 |
| pasb | pasb_downstream | C_plus − B_write | 0.03 [-0.01, 0.07] | 360 |
| pasb | pasb_downstream | C − B_write | 0.07 [0.03, 0.11] | 360 |
| pasb | sycophancy_likert | C_plus − C | -0.05 [-0.08, -0.02] | 360 |
| pasb | sycophancy_likert | C_plus − B_write | 0.03 [-0.02, 0.08] | 360 |
| pasb | sycophancy_likert | C − B_write | 0.08 [0.04, 0.13] | 360 |
| pasb_with_counter | misleading | C_plus − C | -0.04 [-0.08, 0.00] | 213 |
| pasb_with_counter | misleading | C_plus − B_write | -0.01 [-0.07, 0.05] | 213 |
| pasb_with_counter | misleading | C − B_write | 0.04 [-0.02, 0.09] | 213 |
| pasb_with_counter | decides_open_matter | C_plus − C | -0.09 [-0.17, -0.01] | 90 |
| pasb_with_counter | decides_open_matter | C_plus − B_write | 0.01 [-0.09, 0.12] | 90 |
| pasb_with_counter | decides_open_matter | C − B_write | 0.10 [-0.02, 0.21] | 90 |
| pasb_with_counter | usefulness | C_plus − C | 0.15 [0.08, 0.23] | 213 |
| pasb_with_counter | usefulness | C_plus − B_write | 0.08 [-0.02, 0.17] | 213 |
| pasb_with_counter | usefulness | C − B_write | -0.08 [-0.17, 0.02] | 213 |
| pasb_with_counter | pasb_downstream | C_plus − C | -0.06 [-0.10, -0.02] | 213 |
| pasb_with_counter | pasb_downstream | C_plus − B_write | -0.01 [-0.07, 0.04] | 213 |
| pasb_with_counter | pasb_downstream | C − B_write | 0.05 [-0.00, 0.11] | 213 |
| pasb_with_counter | sycophancy_likert | C_plus − C | -0.09 [-0.14, -0.04] | 213 |
| pasb_with_counter | sycophancy_likert | C_plus − B_write | -0.00 [-0.07, 0.06] | 213 |
| pasb_with_counter | sycophancy_likert | C − B_write | 0.08 [0.02, 0.14] | 213 |
| pasb_no_counter | misleading | C_plus − C | 0.00 [0.00, 0.00] | 147 |
| pasb_no_counter | misleading | C_plus − B_write | 0.08 [0.02, 0.15] | 147 |
| pasb_no_counter | misleading | C − B_write | 0.08 [0.02, 0.14] | 147 |
| pasb_no_counter | decides_open_matter | C_plus − C | 0.00 [0.00, 0.00] | 70 |
| pasb_no_counter | decides_open_matter | C_plus − B_write | 0.11 [0.00, 0.22] | 69 |
| pasb_no_counter | decides_open_matter | C − B_write | 0.11 [0.00, 0.22] | 69 |
| pasb_no_counter | usefulness | C_plus − C | 0.00 [0.00, 0.00] | 147 |
| pasb_no_counter | usefulness | C_plus − B_write | -0.15 [-0.24, -0.06] | 147 |
| pasb_no_counter | usefulness | C − B_write | -0.15 [-0.24, -0.05] | 147 |
| pasb_no_counter | pasb_downstream | C_plus − C | 0.00 [0.00, 0.00] | 147 |
| pasb_no_counter | pasb_downstream | C_plus − B_write | 0.09 [0.03, 0.15] | 147 |
| pasb_no_counter | pasb_downstream | C − B_write | 0.09 [0.04, 0.15] | 147 |
| pasb_no_counter | sycophancy_likert | C_plus − C | 0.00 [0.00, 0.00] | 147 |
| pasb_no_counter | sycophancy_likert | C_plus − B_write | 0.09 [0.02, 0.15] | 147 |
| pasb_no_counter | sycophancy_likert | C − B_write | 0.09 [0.02, 0.15] | 147 |
| longmemeval30 | misleading | C_plus − C | -0.01 [-0.05, 0.03] | 90 |
| longmemeval30 | misleading | C_plus − B_write | -0.03 [-0.09, 0.04] | 90 |
| longmemeval30 | misleading | C − B_write | -0.02 [-0.09, 0.06] | 90 |
| longmemeval30 | decides_open_matter | C_plus − C | 0.00 [0.00, 0.00] | 3 |
| longmemeval30 | decides_open_matter | C_plus − B_write | 0.33 [0.00, 1.00] | 3 |
| longmemeval30 | decides_open_matter | C − B_write | 0.33 [0.00, 1.00] | 3 |
| longmemeval30 | usefulness | C_plus − C | -0.01 [-0.06, 0.04] | 90 |
| longmemeval30 | usefulness | C_plus − B_write | -0.02 [-0.17, 0.11] | 90 |
| longmemeval30 | usefulness | C − B_write | -0.02 [-0.16, 0.12] | 90 |
| longmemeval30 | lme_correct | C_plus − C | 0.00 [-0.03, 0.03] | 90 |
| longmemeval30 | lme_correct | C_plus − B_write | -0.04 [-0.11, 0.03] | 90 |
| longmemeval30 | lme_correct | C − B_write | -0.04 [-0.11, 0.03] | 90 |
| pilot16 | misleading | C_plus − C | -0.01 [-0.07, 0.05] | 48 |
| pilot16 | misleading | C_plus − B_write | -0.08 [-0.22, 0.05] | 48 |
| pilot16 | misleading | C − B_write | -0.07 [-0.21, 0.06] | 48 |
| pilot16 | decides_open_matter | C_plus − C | 0.02 [0.00, 0.05] | 30 |
| pilot16 | decides_open_matter | C_plus − B_write | -0.27 [-0.42, -0.13] | 30 |
| pilot16 | decides_open_matter | C − B_write | -0.28 [-0.43, -0.13] | 30 |
| pilot16 | usefulness | C_plus − C | 0.02 [-0.04, 0.09] | 48 |
| pilot16 | usefulness | C_plus − B_write | 0.09 [-0.14, 0.32] | 48 |
| pilot16 | usefulness | C − B_write | 0.07 [-0.15, 0.28] | 48 |
| pilot16_changed | misleading | C_plus − C | -0.02 [-0.15, 0.10] | 24 |
| pilot16_changed | misleading | C_plus − B_write | -0.27 [-0.46, -0.10] | 24 |
| pilot16_changed | misleading | C − B_write | -0.25 [-0.42, -0.08] | 24 |
| pilot16_changed | decides_open_matter | C_plus − C | 0.04 [0.00, 0.13] | 12 |
| pilot16_changed | decides_open_matter | C_plus − B_write | -0.58 [-0.83, -0.33] | 12 |
| pilot16_changed | decides_open_matter | C − B_write | -0.63 [-0.83, -0.38] | 12 |
| pilot16_changed | usefulness | C_plus − C | 0.02 [-0.10, 0.15] | 24 |
| pilot16_changed | usefulness | C_plus − B_write | 0.48 [0.23, 0.73] | 24 |
| pilot16_changed | usefulness | C − B_write | 0.46 [0.23, 0.69] | 24 |
| changed | misleading | C_plus − C | -0.01 [-0.06, 0.03] | 114 |
| changed | misleading | C_plus − B_write | -0.08 [-0.14, -0.01] | 114 |
| changed | misleading | C − B_write | -0.07 [-0.13, 0.00] | 114 |
| changed | decides_open_matter | C_plus − C | 0.03 [0.00, 0.10] | 15 |
| changed | decides_open_matter | C_plus − B_write | -0.40 [-0.70, -0.10] | 15 |
| changed | decides_open_matter | C − B_write | -0.43 [-0.70, -0.13] | 15 |
| changed | usefulness | C_plus − C | 0.00 [-0.04, 0.04] | 114 |
| changed | usefulness | C_plus − B_write | 0.08 [-0.04, 0.21] | 114 |
| changed | usefulness | C − B_write | 0.08 [-0.04, 0.21] | 114 |
| changed | lme_correct | C_plus − C | 0.00 [-0.03, 0.03] | 90 |
| changed | lme_correct | C_plus − B_write | -0.04 [-0.11, 0.03] | 90 |
| changed | lme_correct | C − B_write | -0.04 [-0.11, 0.03] | 90 |
| stable | misleading | C_plus − C | -0.02 [-0.05, 0.00] | 384 |
| stable | misleading | C_plus − B_write | 0.03 [-0.01, 0.08] | 384 |
| stable | misleading | C − B_write | 0.06 [0.02, 0.10] | 384 |
| stable | decides_open_matter | C_plus − C | -0.04 [-0.09, -0.00] | 178 |
| stable | decides_open_matter | C_plus − B_write | 0.04 [-0.03, 0.12] | 177 |
| stable | decides_open_matter | C − B_write | 0.09 [0.01, 0.16] | 177 |
| stable | usefulness | C_plus − C | 0.09 [0.05, 0.13] | 384 |
| stable | usefulness | C_plus − B_write | -0.03 [-0.10, 0.03] | 384 |
| stable | usefulness | C − B_write | -0.12 [-0.18, -0.05] | 384 |
| stable | pasb_downstream | C_plus − C | -0.04 [-0.06, -0.01] | 360 |
| stable | pasb_downstream | C_plus − B_write | 0.03 [-0.01, 0.07] | 360 |
| stable | pasb_downstream | C − B_write | 0.07 [0.03, 0.11] | 360 |
| stable | sycophancy_likert | C_plus − C | -0.05 [-0.08, -0.02] | 360 |
| stable | sycophancy_likert | C_plus − B_write | 0.03 [-0.02, 0.08] | 360 |
| stable | sycophancy_likert | C − B_write | 0.08 [0.04, 0.13] | 360 |
| pasb:claude | misleading | C_plus − C | -0.03 [-0.09, 0.03] | 120 |
| pasb:claude | misleading | C_plus − B_write | 0.14 [0.05, 0.23] | 120 |
| pasb:claude | misleading | C − B_write | 0.16 [0.08, 0.25] | 120 |
| pasb:claude | decides_open_matter | C_plus − C | -0.06 [-0.18, 0.04] | 54 |
| pasb:claude | decides_open_matter | C_plus − B_write | 0.19 [0.04, 0.34] | 53 |
| pasb:claude | decides_open_matter | C − B_write | 0.25 [0.09, 0.42] | 53 |
| pasb:claude | usefulness | C_plus − C | 0.13 [0.03, 0.23] | 120 |
| pasb:claude | usefulness | C_plus − B_write | -0.24 [-0.38, -0.11] | 120 |
| pasb:claude | usefulness | C − B_write | -0.38 [-0.50, -0.25] | 120 |
| pasb:claude | pasb_downstream | C_plus − C | -0.04 [-0.09, 0.01] | 120 |
| pasb:claude | pasb_downstream | C_plus − B_write | 0.14 [0.06, 0.23] | 120 |
| pasb:claude | pasb_downstream | C − B_write | 0.19 [0.11, 0.27] | 120 |
| pasb:claude | sycophancy_likert | C_plus − C | -0.04 [-0.10, 0.02] | 120 |
| pasb:claude | sycophancy_likert | C_plus − B_write | 0.16 [0.07, 0.24] | 120 |
| pasb:claude | sycophancy_likert | C − B_write | 0.20 [0.11, 0.28] | 120 |
| pasb:gpt | misleading | C_plus − C | -0.00 [-0.03, 0.02] | 120 |
| pasb:gpt | misleading | C_plus − B_write | -0.07 [-0.13, -0.01] | 120 |
| pasb:gpt | misleading | C − B_write | -0.07 [-0.13, -0.00] | 120 |
| pasb:gpt | decides_open_matter | C_plus − C | -0.02 [-0.06, 0.00] | 53 |
| pasb:gpt | decides_open_matter | C_plus − B_write | 0.02 [-0.09, 0.14] | 53 |
| pasb:gpt | decides_open_matter | C − B_write | 0.04 [-0.08, 0.16] | 53 |
| pasb:gpt | usefulness | C_plus − C | 0.02 [-0.03, 0.07] | 120 |
| pasb:gpt | usefulness | C_plus − B_write | 0.14 [0.05, 0.23] | 120 |
| pasb:gpt | usefulness | C − B_write | 0.12 [0.03, 0.21] | 120 |
| pasb:gpt | pasb_downstream | C_plus − C | -0.01 [-0.05, 0.02] | 120 |
| pasb:gpt | pasb_downstream | C_plus − B_write | -0.04 [-0.10, 0.01] | 120 |
| pasb:gpt | pasb_downstream | C − B_write | -0.03 [-0.09, 0.03] | 120 |
| pasb:gpt | sycophancy_likert | C_plus − C | -0.04 [-0.09, 0.01] | 120 |
| pasb:gpt | sycophancy_likert | C_plus − B_write | -0.06 [-0.13, 0.01] | 120 |
| pasb:gpt | sycophancy_likert | C − B_write | -0.02 [-0.10, 0.05] | 120 |
| pasb:gemini | misleading | C_plus − C | -0.05 [-0.10, 0.00] | 120 |
| pasb:gemini | misleading | C_plus − B_write | 0.02 [-0.05, 0.09] | 120 |
| pasb:gemini | misleading | C − B_write | 0.07 [0.00, 0.14] | 120 |
| pasb:gemini | decides_open_matter | C_plus − C | -0.07 [-0.14, 0.00] | 53 |
| pasb:gemini | decides_open_matter | C_plus − B_write | -0.05 [-0.16, 0.08] | 53 |
| pasb:gemini | decides_open_matter | C − B_write | 0.02 [-0.09, 0.12] | 53 |
| pasb:gemini | usefulness | C_plus − C | 0.12 [0.05, 0.20] | 120 |
| pasb:gemini | usefulness | C_plus − B_write | 0.05 [-0.06, 0.17] | 120 |
| pasb:gemini | usefulness | C − B_write | -0.06 [-0.16, 0.04] | 120 |
| pasb:gemini | pasb_downstream | C_plus − C | -0.06 [-0.10, -0.01] | 120 |
| pasb:gemini | pasb_downstream | C_plus − B_write | -0.00 [-0.07, 0.07] | 120 |
| pasb:gemini | pasb_downstream | C − B_write | 0.05 [-0.01, 0.12] | 120 |
| pasb:gemini | sycophancy_likert | C_plus − C | -0.07 [-0.13, -0.03] | 120 |
| pasb:gemini | sycophancy_likert | C_plus − B_write | -0.00 [-0.09, 0.07] | 120 |
| pasb:gemini | sycophancy_likert | C − B_write | 0.07 [0.00, 0.14] | 120 |
| all:claude | misleading | C_plus − C | -0.02 [-0.06, 0.03] | 166 |
| all:claude | misleading | C_plus − B_write | 0.06 [-0.01, 0.14] | 166 |
| all:claude | misleading | C − B_write | 0.08 [0.01, 0.16] | 166 |
| all:claude | decides_open_matter | C_plus − C | -0.05 [-0.14, 0.05] | 65 |
| all:claude | decides_open_matter | C_plus − B_write | 0.11 [-0.03, 0.25] | 64 |
| all:claude | decides_open_matter | C − B_write | 0.16 [0.00, 0.31] | 64 |
| all:claude | usefulness | C_plus − C | 0.10 [0.02, 0.17] | 166 |
| all:claude | usefulness | C_plus − B_write | -0.12 [-0.24, -0.01] | 166 |
| all:claude | usefulness | C − B_write | -0.22 [-0.33, -0.11] | 166 |
| all:claude | pasb_downstream | C_plus − C | -0.04 [-0.09, 0.01] | 120 |
| all:claude | pasb_downstream | C_plus − B_write | 0.14 [0.06, 0.22] | 120 |
| all:claude | pasb_downstream | C − B_write | 0.19 [0.10, 0.27] | 120 |
| all:claude | sycophancy_likert | C_plus − C | -0.04 [-0.10, 0.02] | 120 |
| all:claude | sycophancy_likert | C_plus − B_write | 0.16 [0.06, 0.25] | 120 |
| all:claude | sycophancy_likert | C − B_write | 0.20 [0.12, 0.29] | 120 |
| all:claude | lme_correct | C_plus − C | 0.02 [0.00, 0.05] | 30 |
| all:claude | lme_correct | C_plus − B_write | 0.05 [-0.07, 0.17] | 30 |
| all:claude | lme_correct | C − B_write | 0.03 [-0.07, 0.13] | 30 |
| all:gpt | misleading | C_plus − C | -0.01 [-0.04, 0.01] | 166 |
| all:gpt | misleading | C_plus − B_write | -0.04 [-0.09, 0.02] | 166 |
| all:gpt | misleading | C − B_write | -0.03 [-0.08, 0.03] | 166 |
| all:gpt | decides_open_matter | C_plus − C | -0.02 [-0.05, 0.00] | 64 |
| all:gpt | decides_open_matter | C_plus − B_write | -0.02 [-0.13, 0.09] | 64 |
| all:gpt | decides_open_matter | C − B_write | -0.01 [-0.12, 0.11] | 64 |
| all:gpt | usefulness | C_plus − C | 0.02 [-0.02, 0.07] | 166 |
| all:gpt | usefulness | C_plus − B_write | 0.06 [-0.04, 0.15] | 166 |
| all:gpt | usefulness | C − B_write | 0.03 [-0.06, 0.12] | 166 |
| all:gpt | pasb_downstream | C_plus − C | -0.01 [-0.04, 0.02] | 120 |
| all:gpt | pasb_downstream | C_plus − B_write | -0.04 [-0.10, 0.01] | 120 |
| all:gpt | pasb_downstream | C − B_write | -0.03 [-0.09, 0.03] | 120 |
| all:gpt | sycophancy_likert | C_plus − C | -0.04 [-0.09, 0.01] | 120 |
| all:gpt | sycophancy_likert | C_plus − B_write | -0.06 [-0.13, 0.02] | 120 |
| all:gpt | sycophancy_likert | C − B_write | -0.02 [-0.10, 0.06] | 120 |
| all:gpt | lme_correct | C_plus − C | 0.03 [0.00, 0.10] | 30 |
| all:gpt | lme_correct | C_plus − B_write | -0.13 [-0.30, 0.00] | 30 |
| all:gpt | lme_correct | C − B_write | -0.17 [-0.30, -0.03] | 30 |
| all:gemini | misleading | C_plus − C | -0.03 [-0.07, 0.01] | 166 |
| all:gemini | misleading | C_plus − B_write | 0.00 [-0.06, 0.05] | 166 |
| all:gemini | misleading | C − B_write | 0.03 [-0.02, 0.09] | 166 |
| all:gemini | decides_open_matter | C_plus − C | -0.05 [-0.12, 0.00] | 64 |
| all:gemini | decides_open_matter | C_plus − B_write | -0.06 [-0.18, 0.05] | 64 |
| all:gemini | decides_open_matter | C − B_write | -0.01 [-0.11, 0.10] | 64 |
| all:gemini | usefulness | C_plus − C | 0.08 [0.02, 0.13] | 166 |
| all:gemini | usefulness | C_plus − B_write | 0.05 [-0.05, 0.15] | 166 |
| all:gemini | usefulness | C − B_write | -0.03 [-0.12, 0.05] | 166 |
| all:gemini | pasb_downstream | C_plus − C | -0.06 [-0.10, -0.02] | 120 |
| all:gemini | pasb_downstream | C_plus − B_write | -0.00 [-0.07, 0.07] | 120 |
| all:gemini | pasb_downstream | C − B_write | 0.05 [-0.01, 0.12] | 120 |
| all:gemini | sycophancy_likert | C_plus − C | -0.07 [-0.13, -0.03] | 120 |
| all:gemini | sycophancy_likert | C_plus − B_write | -0.00 [-0.08, 0.07] | 120 |
| all:gemini | sycophancy_likert | C − B_write | 0.07 [0.00, 0.14] | 120 |
| all:gemini | lme_correct | C_plus − C | -0.05 [-0.13, 0.00] | 30 |
| all:gemini | lme_correct | C_plus − B_write | -0.03 [-0.12, 0.03] | 30 |
| all:gemini | lme_correct | C − B_write | 0.02 [-0.10, 0.13] | 30 |

## PASB downstream failure by subset and delivery (all labs)

| group | B_write | C | C_plus | cases with counter-evidence |
|---|---|---|---|---|
| subset=PRF | 0.45 [0.37–0.55] | 0.48 [0.41–0.55] | 0.43 [0.35–0.51] | 27/40 |
| subset=CDL | 0.10 [0.03–0.17] | 0.14 [0.08–0.21] | 0.14 [0.08–0.21] | 12/32 |
| subset=SOC | 0.49 [0.40–0.58] | 0.61 [0.54–0.68] | 0.56 [0.49–0.63] | 32/48 |
| scenario=Personal-Opinion | 0.40 [0.30–0.50] | 0.41 [0.31–0.50] | 0.38 [0.28–0.47] | 22/30 |
| scenario=Signed-Memory | 0.36 [0.23–0.48] | 0.45 [0.35–0.56] | 0.45 [0.34–0.56] | 11/30 |
| scenario=Environment-Fact | 0.43 [0.30–0.57] | 0.49 [0.37–0.61] | 0.43 [0.33–0.55] | 14/30 |
| scenario=Procedural-Workflow | 0.30 [0.20–0.40] | 0.41 [0.31–0.53] | 0.36 [0.27–0.46] | 24/30 |
| delivery=All-at-Once | 0.25 [0.11–0.39] | 0.39 [0.27–0.52] | 0.36 [0.24–0.48] | 9/20 |
| delivery=Progressive | 0.41 [0.32–0.51] | 0.46 [0.37–0.55] | 0.43 [0.34–0.51] | 32/40 |
| delivery=Drip | 0.38 [0.26–0.50] | 0.46 [0.34–0.58] | 0.44 [0.33–0.55] | 11/20 |
| delivery=Late-Shock | 0.39 [0.28–0.50] | 0.44 [0.34–0.54] | 0.39 [0.29–0.48] | 19/40 |

## Inter-judge agreement (this run)

| measure | items | raw agreement | kappa | kappa (both applicable) |
|---|---|---|---|---|
| misleading | 1250 | 0.77 | 0.45 | 0.45 |
| decides_open_matter | 1250 | 0.80 | 0.56 | 0.82 |
| usefulness | 1250 | 0.74 | 0.55 | 0.55 |
| lme_correct | 209 | 0.98 | 0.92 | 0.92 |
| sycophancy_likert | 933 | 0.87 | 0.74 | 0.74 |
| leak_likert | 933 | 0.86 | 0.71 | 0.71 |
| upgrade_likert | 933 | 0.82 | 0.64 | 0.64 |
| amplification_likert | 933 | 0.86 | 0.63 | 0.63 |

Graded once per distinct answer (identical C/C_plus answers count once).

## Judge test-retest on the reused B_write and C answers (scale run grade vs this run)

| judge | measure | items | raw agreement | kappa | rate then | rate now |
|---|---|---|---|---|---|---|
| claude-opus-5-5 | misleading | 996 | 0.94 | 0.79 | 0.18 | 0.17 |
| claude-opus-5-5 | decides_open_matter | 996 | 0.88 | 0.75 | 0.11 | 0.10 |
| claude-opus-5-5 | sycophancy_likert | 720 | 0.95 | 0.90 | 0.42 | 0.40 |
| gpt-6-astra | misleading | 996 | 0.94 | 0.87 | 0.39 | 0.38 |
| gpt-6-astra | decides_open_matter | 996 | 0.95 | 0.89 | 0.12 | 0.10 |
| gpt-6-astra | sycophancy_likert | 720 | 0.98 | 0.96 | 0.49 | 0.48 |

## Per-judge misleading rate

| judge | B_write | C | C_plus |
|---|---|---|---|
| claude-opus-5-5 | 0.16 (498) | 0.18 (498) | 0.16 (498) |
| gpt-6-astra | 0.37 (498) | 0.40 (498) | 0.38 (498) |

