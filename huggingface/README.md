---
license: mit
task_categories:
  - tabular-classification
  - text-retrieval
  - question-answering
language:
  - en
tags:
  - tcg
  - trading-card-game
  - card-games
  - cyberpunk-tcg
  - gundam-card-game
  - naruto-card-game
  - deckodex
pretty_name: Deckodex Open TCG Card Database
configs:
  - config_name: gundam
    data_files:
      - split: cards
        path: data/gundam/cards.jsonl
  - config_name: cyberpunk
    data_files:
      - split: cards
        path: data/cyberpunk/cards.jsonl
  - config_name: naruto
    data_files:
      - split: cards
        path: data/naruto/cards.jsonl
---

# Deckodex Open TCG Card Database

Structured card catalogs for every trading card game tracked on **[Deckodex](https://deckodex.com)**, automatically updated weekly from the public [Deckodex API](https://deckodex.com/developers).

## Splits (3 games)

| Game | Config | Cards | Path |
|---|---|---:|---|
| [Gundam Card Game](https://deckodex.com/gundam) | `gundam` | 1,334 | `data/gundam/cards.jsonl` |
| [Cyberpunk TCG](https://deckodex.com/cyberpunk) | `cyberpunk` | 153 | `data/cyberpunk/cards.jsonl` |
| [Naruto Card Game](https://deckodex.com/naruto) | `naruto` | 25 | `data/naruto/cards.jsonl` |

## Load with `datasets`

```python
from datasets import load_dataset

cyberpunk = load_dataset("Deckodex/tcg-cards", "cyberpunk", split="cards")
gundam = load_dataset("Deckodex/tcg-cards", "gundam", split="cards")
```

## Attribution & Notice

Maintained by [Deckodex](https://deckodex.com) ([GitHub](https://github.com/deckodex/tcg-data) · [API docs](https://deckodex.com/developers)). Unofficial fan-maintained datasets; card names, game text and artwork remain the property of their respective publishers.
