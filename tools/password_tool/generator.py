"""Wordlist generator for custom user inputs.
Produces combinatorial and variant wordlists with leetspeak and year appends.
"""
from __future__ import annotations
import itertools
import re
from typing import Iterable, List, Set

_LEET_MAP = {
    "a": ["4", "@"],
    "b": ["8"],
    "e": ["3"],
    "i": ["1", "!", "|"],
    "l": ["1", "|"],
    "o": ["0"],
    "s": ["5", "$"],
    "t": ["7"],
    "g": ["9"]
}

COMMON_SEPARATORS = ["", "", "", "-", "_", ".", ""]  # bias to no-sep
COMMON_SUFFIXES = ["!", "?", "#", "@", "123", "2023", "2024"]


def normalize_token(token: str) -> str:
    return token.strip()


def leet_variants(word: str, max_variants: int = 2000) -> Set[str]:
    """Generate leetspeak variants for a single word.
    Simple approach: for each replaceable char, create variants; limit output.
    """
    word = word.strip()
    indices = [i for i, ch in enumerate(word.lower()) if ch in _LEET_MAP]
    variants = set()
    variants.add(word)

    # Generate combinations but cap to avoid explosion
    for r in range(1, min(len(indices) + 1, 5)):
        for combo in itertools.combinations(indices, r):
            choices = []
            for i, ch in enumerate(word):
                low = ch.lower()
                if i in combo and low in _LEET_MAP:
                    choices.append([ch] + _LEET_MAP[low])
                else:
                    choices.append([ch])
            for prod in itertools.product(*choices):
                variants.add("".join(prod))
                if len(variants) >= max_variants:
                    return variants
    return variants


def case_variants(word: str) -> Set[str]:
    """Return simple case variants: lower, upper, capitalized, title, camel.
    """
    return {word.lower(), word.upper(), word.capitalize(), word.title()}


def append_years(word: str, years: Iterable[int]) -> Set[str]:
    out = set()
    for y in years:
        out.add(f"{word}{y}")
        out.add(f"{word}_{y}")
        out.add(f"{word}-{y}")
    return out


def generate_candidates(tokens: List[str],
                        include_leet: bool = True,
                        years: Iterable[int] | None = None,
                        max_results: int = 200000) -> List[str]:
    """Produce a list of candidate words from provided tokens.

    Strategy:
    - normalize tokens
    - produce permutations of tokens (length 1..len)
    - for each produced token, produce case and leet variants
    - append common suffixes and years
    - deduplicate and limit
    """
    years = years or []
    toks = [normalize_token(t) for t in tokens if normalize_token(t)]
    pool: List[str] = []

    # produce concatenations using separators
    for L in range(1, min(len(toks), 4) + 1):
        for combo in itertools.permutations(toks, L):
            for sep in COMMON_SEPARATORS:
                pool.append(sep.join(combo))

    # add single tokens explicitly
    pool.extend(toks)

    results: List[str] = []
    seen: Set[str] = set()

    for base in pool:
        if len(results) >= max_results:
            break
        # case variants
        for cv in case_variants(base):
            if cv not in seen:
                seen.add(cv)
                results.append(cv)
                if len(results) >= max_results:
                    break
        # leet variants
        if include_leet:
            for lv in leet_variants(base):
                if lv not in seen:
                    seen.add(lv)
                    results.append(lv)
                    if len(results) >= max_results:
                        break
        # years
        for y in years:
            for s in append_years(base, [y]):
                if s not in seen:
                    seen.add(s)
                    results.append(s)
                    if len(results) >= max_results:
                        break
        # suffixes
        for suf in COMMON_SUFFIXES:
            s = base + suf
            if s not in seen:
                seen.add(s)
                results.append(s)
                if len(results) >= max_results:
                    break

    return results


def generate_from_inputs(name: str | None = None,
                         birthdate: str | None = None,
                         pet: str | None = None,
                         extra: Iterable[str] | None = None,
                         include_leet: bool = True,
                         year_range: tuple[int,int] = (1970, 2025),
                         max_results: int = 200000) -> List[str]:
    """High-level generator: builds tokens from the user inputs and returns candidates.
    birthdate can be like YYYY-MM-DD or DD/MM/YYYY; we try to extract year and day/month combos.
    """
    tokens = []
    if name:
        tokens.extend(re.split(r"\s+|,", name))
    if pet:
        tokens.append(pet)
    if extra:
        tokens.extend(extra)

    years = []
    start, end = year_range
    years.extend(range(start, end + 1))

    # try to parse a year from birthdate
    if birthdate:
        m = re.search(r"(19|20)\d{2}", birthdate)
        if m:
            try:
                y = int(m.group(0))
                if y not in years:
                    years.insert(0, y)
            except Exception:
                pass
        # also add day and month combos
        dm = re.findall(r"(\d{1,2})[\/-](\d{1,2})", birthdate)
        for tup in dm:
            tokens.append("".join(tup))

    # sanitize tokens
    tokens = [t for t in tokens if t and not re.match(r"^\W+$", t)]

    return generate_candidates(tokens, include_leet=include_leet, years=years, max_results=max_results)
