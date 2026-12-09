import json
import unittest

from deckodex import DeckodexApiError, DeckodexClient, fetch_cards, fetch_games, fetch_meta, fetch_sets


def make_transport(routes: dict[str, object]):
    def _transport(url: str, _timeout: float) -> tuple[int, bytes]:
        if url not in routes:
            return 404, json.dumps({"error": "Not found"}).encode("utf-8")
        return 200, json.dumps(routes[url]).encode("utf-8")

    return _transport


class DeckodexClientTests(unittest.TestCase):
    def test_endpoints_and_query_encoding(self) -> None:
        transport = make_transport(
            {
                "https://deckodex.com/api/v1/games": {
                    "version": "v1",
                    "attribution": "Deckodex",
                    "docs": "https://deckodex.com/developers",
                    "games": [
                        {
                            "id": "cyberpunk",
                            "name": "Cyberpunk TCG",
                            "unreleased": False,
                            "url": "https://deckodex.com/cyberpunk",
                            "endpoints": {"cards": "https://deckodex.com/api/v1/cyberpunk/cards"},
                        }
                    ],
                },
                "https://deckodex.com/api/v1/cyberpunk/cards?set=MS01&type=Legend&q=smasher": {
                    "version": "v1",
                    "attribution": "Deckodex",
                    "game": "cyberpunk",
                    "count": 1,
                    "cards": [{"cardNumber": "MS01-001", "name": "Adam Smasher"}],
                },
                "https://deckodex.com/api/v1/cyberpunk/sets": {
                    "version": "v1",
                    "attribution": "Deckodex",
                    "game": "cyberpunk",
                    "count": 1,
                    "sets": [{"code": "MS01", "name": "Welcome to Night City"}],
                },
                "https://deckodex.com/api/v1/cyberpunk/meta?format=MS01": {
                    "version": "v1",
                    "attribution": "Deckodex",
                    "game": "cyberpunk",
                    "format": "MS01",
                    "availableFormats": ["MS01"],
                    "snapshotDate": "2026-12-09",
                    "deckTotal": 15,
                    "url": "https://deckodex.com/cyberpunk/meta/MS01",
                    "archetypes": [],
                },
            }
        )

        self.assertEqual(fetch_games(transport=transport)["games"][0]["id"], "cyberpunk")
        cards = fetch_cards("cyberpunk", set="MS01", card_type="Legend", q="smasher", transport=transport)
        self.assertEqual(cards["count"], 1)
        self.assertEqual(fetch_sets("cyberpunk", transport=transport)["sets"][0]["code"], "MS01")

        client = DeckodexClient(transport=transport)
        self.assertEqual(client.meta("cyberpunk", format="MS01")["format"], "MS01")

    def test_404_raises_api_error(self) -> None:
        with self.assertRaises(DeckodexApiError) as ctx:
            fetch_sets("naruto", transport=make_transport({}))
        self.assertEqual(ctx.exception.status, 404)


if __name__ == "__main__":
    unittest.main()
