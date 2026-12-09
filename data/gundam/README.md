# Gundam Card Game Open Dataset

Maintained automatically from **[Deckodex](https://deckodex.com/gundam)** ([API docs](https://deckodex.com/developers)).

- **Cards:** 1,334
- **Sets:** 22
- **Latest Meta:** GD06 (62 decks)
- **Live API:** `https://deckodex.com/api/v1/gundam/cards`

## Files

- [`cards.json`](./cards.json) — Full structured card & print catalog
- [`cards.csv`](./cards.csv) — Flat spreadsheet-ready card table
- [`cards.jsonl`](./cards.jsonl) — Line-delimited JSON for DuckDB / Pandas / Hugging Face
- [`sets.json`](./sets.json) — Registered sets, release dates and card counts
- [`meta.json`](./meta.json) — Latest tournament tier-list snapshot

## Quick usage

```ts
import { fetchCards } from "@deckodex/tcg-data";
const { cards } = await fetchCards("gundam");
```

```python
from deckodex import fetch_cards
data = fetch_cards("gundam")
print(data["count"])
```

Every card, set and archetype record includes its canonical `url` on Deckodex. Please link back to [Gundam Card Game on Deckodex](https://deckodex.com/gundam) when displaying this data.
