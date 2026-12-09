# Cyberpunk TCG Open Dataset

Maintained automatically from **[Deckodex](https://deckodex.com/cyberpunk)** ([API docs](https://deckodex.com/developers)).

- **Cards:** 153
- **Sets:** 3
- **Latest Meta:** MS01 (119 decks)
- **Live API:** `https://deckodex.com/api/v1/cyberpunk/cards`

## Files

- [`cards.json`](./cards.json) — Full structured card & print catalog
- [`cards.csv`](./cards.csv) — Flat spreadsheet-ready card table
- [`cards.jsonl`](./cards.jsonl) — Line-delimited JSON for DuckDB / Pandas / Hugging Face
- [`sets.json`](./sets.json) — Registered sets, release dates and card counts
- [`meta.json`](./meta.json) — Latest tournament tier-list snapshot

## Quick usage

```ts
import { fetchCards } from "@deckodex/tcg-data";
const { cards } = await fetchCards("cyberpunk");
```

```python
from deckodex import fetch_cards
data = fetch_cards("cyberpunk")
print(data["count"])
```

Every card, set and archetype record includes its canonical `url` on Deckodex. Please link back to [Cyberpunk TCG on Deckodex](https://deckodex.com/cyberpunk) when displaying this data.
