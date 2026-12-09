# Cyberpunk TCG Open Dataset

Updated weekly from [Cyberpunk TCG on Deckodex](https://deckodex.com/cyberpunk) ([API docs](https://deckodex.com/developers)).

- **Cards:** 153
- **Sets:** 3
- **Latest Meta:** MS01 (144 decks)
- **API:** `https://deckodex.com/api/v1/cyberpunk/cards`

## Files

- [`cards.json`](./cards.json): cards and prints
- [`cards.csv`](./cards.csv): flat CSV card table
- [`cards.jsonl`](./cards.jsonl): line-delimited JSON
- [`sets.json`](./sets.json): sets, release dates and card counts
- [`meta.json`](./meta.json): latest tournament tier list snapshot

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
