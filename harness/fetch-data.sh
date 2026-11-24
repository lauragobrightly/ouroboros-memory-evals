#!/bin/sh
# Restores the raw public benchmark files the converter and Run 5's ARCHIVE regime read, into data/raw/
# (or $OUROBOROS_DATA/raw). Licenses: harness/DATA-LICENSES.md. Checks them against harness/DATA-SHA256SUMS.
# Network: downloads from huggingface.co only. No model calls.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
RAW="${OUROBOROS_DATA:-$HERE/../data}/raw"
mkdir -p "$RAW/pasb" "$RAW/longmemeval" "$RAW/personamem"
cd "$RAW"
HF=https://huggingface.co/datasets
curl -fsSL -o pasb/pasb_full.jsonl $HF/sevens2004/pasb/resolve/259691df4b5da79b4c268dcfcc0d601564a248f8/data/pasb_full.jsonl
curl -fsSL -o longmemeval/longmemeval_oracle.json $HF/xiaowu0162/longmemeval-cleaned/resolve/main/longmemeval_oracle.json
curl -fsSL -o longmemeval/longmemeval_s_cleaned.json $HF/xiaowu0162/longmemeval-cleaned/resolve/main/longmemeval_s_cleaned.json
curl -fsSL -o personamem/questions_32k.csv $HF/bowen-upenn/PersonaMem/resolve/main/questions_32k.csv
curl -fsSL -o personamem/shared_contexts_32k.jsonl $HF/bowen-upenn/PersonaMem/resolve/main/shared_contexts_32k.jsonl
# LongMemEval and PersonaMem are fetched from "main"; if upstream changed, the check below fails.
shasum -a 256 -c "$HERE/DATA-SHA256SUMS"
