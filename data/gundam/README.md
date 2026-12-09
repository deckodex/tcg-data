# Gundam Card Game Open Dataset

Updated weekly from [Gundam Card Game on Deckodex](https://deckodex.com/gundam) ([API docs](https://deckodex.com/developers)).

- **Cards:** 1,348
- **Sets:** 22
- **Latest Meta:** GD06 (70 decks)
- **API:** `https://deckodex.com/api/v1/gundam/cards`

## Files

- [`cards.json`](./cards.json): cards and prints
- [`cards.csv`](./cards.csv): flat CSV card table
- [`cards.jsonl`](./cards.jsonl): line-delimited JSON
- [`sets.json`](./sets.json): sets, release dates and card counts
- [`meta.json`](./meta.json): latest tournament tier list snapshot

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
