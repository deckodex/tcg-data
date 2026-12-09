"""Zero-dependency typed Python client for https://deckodex.com/developers."""

from .client import (
    DEFAULT_BASE_URL,
    DeckodexApiError,
    DeckodexClient,
    fetch_cards,
    fetch_games,
    fetch_meta,
    fetch_sets,
)
from .types import (
    PublicCard,
    PublicCardsResponse,
    PublicGameEndpoints,
    PublicGameEntry,
    PublicGamesResponse,
    PublicMetaArchetype,
    PublicMetaResponse,
    PublicPrint,
    PublicSet,
    PublicSetsResponse,
)

__all__ = [
    "DEFAULT_BASE_URL",
    "DeckodexApiError",
    "DeckodexClient",
    "fetch_games",
    "fetch_cards",
    "fetch_sets",
    "fetch_meta",
    "PublicGameEndpoints",
    "PublicGameEntry",
    "PublicGamesResponse",
    "PublicPrint",
    "PublicCard",
    "PublicCardsResponse",
    "PublicSet",
    "PublicSetsResponse",
    "PublicMetaArchetype",
    "PublicMetaResponse",
]
__version__ = "0.1.0"
