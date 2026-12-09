# Naruto Card Game Open Dataset

Updated weekly from [Naruto Card Game on Deckodex](https://deckodex.com/naruto) ([API docs](https://deckodex.com/developers)).

- **Cards:** 25
- **API:** `https://deckodex.com/api/v1/naruto/cards`

## Files

- [`cards.json`](./cards.json): cards and prints
- [`cards.csv`](./cards.csv): flat CSV card table
- [`cards.jsonl`](./cards.jsonl): line-delimited JSON

## Quick usage

```ts
import { fetchCards } from "@deckodex/tcg-data";
const { cards } = await fetchCards("naruto");
```

```python
from deckodex import fetch_cards
data = fetch_cards("naruto")
print(data["count"])
```

Every card, set and archetype record includes its canonical `url` on Deckodex. Please link back to [Naruto Card Game on Deckodex](https://deckodex.com/naruto) when displaying this data.
