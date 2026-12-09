#!/usr/bin/env python3
"""Upload synced per-game cards.jsonl + Dataset Card to Hugging Face Datasets.

Requires:
  pip install huggingface_hub
  HF_TOKEN=<write token> python3 scripts/sync-hf.py [deckodex/tcg-cards]
"""
from __future__ import annotations

import os
import sys
from pathlib import Path

from huggingface_hub import HfApi

ROOT = Path(__file__).resolve().parent.parent
REPO_ID = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("HF_DATASET_REPO", "deckodex/tcg-cards")


def main() -> None:
    token = os.environ.get("HF_TOKEN")
    if not token:
        raise SystemExit("HF_TOKEN is required")

    api = HfApi(token=token)
    api.create_repo(repo_id=REPO_ID, repo_type="dataset", exist_ok=True)

    api.upload_file(
        path_or_fileobj=str(ROOT / "huggingface" / "README.md"),
        path_in_repo="README.md",
        repo_id=REPO_ID,
        repo_type="dataset",
        commit_message="Update Deckodex TCG dataset card",
    )

    data_dir = ROOT / "data"
    for jsonl in sorted(data_dir.glob("*/cards.jsonl")):
        rel = jsonl.relative_to(ROOT).as_posix()
        api.upload_file(
            path_or_fileobj=str(jsonl),
            path_in_repo=rel,
            repo_id=REPO_ID,
            repo_type="dataset",
            commit_message=f"Sync {rel}",
        )
        print(f"[hf] uploaded {rel} -> {REPO_ID}")


if __name__ == "__main__":
    main()
