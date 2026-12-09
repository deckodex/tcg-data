from __future__ import annotations

from typing import List, Optional, TypedDict


class PublicGameEndpoints(TypedDict, total=False):
    cards: str
    sets: str
    meta: str


class PublicGameEntry(TypedDict):
    id: str
    name: str
    unreleased: bool
    url: str
    endpoints: PublicGameEndpoints


class PublicGamesResponse(TypedDict):
    version: str
    attribution: str
    docs: str
    games: List[PublicGameEntry]


class PublicPrint(TypedDict):
    cardId: str
    rarity: Optional[str]
    setCode: Optional[str]
    setName: Optional[str]
    isAltArt: bool
    imageUrl: Optional[str]


class _PublicCardOptional(TypedDict, total=False):
    lv: int
    ap: int
    hp: int
    zone: str
    trait: str
    link: str
    sourceTitle: str
    block: str
    aliases: List[str]
    dmg: int
    pow: int
    life: int
    supportCost: int
    ram: int
    power: int
    isEddiable: bool
    traits: List[str]


class PublicCard(_PublicCardOptional):
    cardNumber: str
    name: str
    type: str
    color: Optional[str]
    cost: Optional[int]
    url: str
    isSpoiler: bool
    hasFaq: bool
    effect: Optional[str]
    keywords: List[str]
    triggers: List[str]
    prints: List[PublicPrint]


class PublicCardsResponse(TypedDict):
    version: str
    attribution: str
    game: str
    count: int
    cards: List[PublicCard]


class PublicSet(TypedDict):
    code: str
    name: str
    type: str
    releaseDate: str
    cardCount: int
    url: str


class PublicSetsResponse(TypedDict):
    version: str
    attribution: str
    game: str
    count: int
    sets: List[PublicSet]


class PublicMetaArchetype(TypedDict):
    name: str
    slug: str
    tier: Optional[str]
    deckCount: int
    metaSharePct: float
    topCutSharePct: float
    firstPlaceCount: int
    top8Count: int
    avgPlacing: Optional[float]
    colors: List[str]
    url: str


class PublicMetaResponse(TypedDict):
    version: str
    attribution: str
    game: str
    format: str
    availableFormats: List[str]
    snapshotDate: str
    deckTotal: int
    url: str
    archetypes: List[PublicMetaArchetype]
