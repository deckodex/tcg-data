# deckodex (Python)

Zero-dependency typed Python client for the **[Deckodex Public TCG API](https://deckodex.com/developers)** — covering Cyberpunk TCG, Gundam Card Game, Naruto Card Game, and every future game added to Deckodex.

## Install

```bash
pip install deckodex
```

## Quick Start

```python
from deckodex import fetch_games, fetch_cards, fetch_sets, fetch_meta

games = fetch_games()
print([g["id"] for g in games["games"]])

cyberpunk_cards = fetch_cards("cyberpunk", set="MS01")
gundam_sets = fetch_sets("gundam")
meta = fetch_meta("cyberpunk")
```

Or reuse a client instance:

```python
from deckodex import DeckodexClient

client = DeckodexClient(timeout=15.0)
legends = client.cards("cyberpunk", card_type="Legend")
```

## Attribution & License

MIT-licensed client. API docs: [https://deckodex.com/developers](https://deckodex.com/developers). Card names, game text and art belong to their respective publishers.
