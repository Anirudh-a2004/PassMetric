"""Password analysis utilities using zxcvbn with a simple fallback."""
from __future__ import annotations
from typing import Dict, Any

try:
    from zxcvbn import zxcvbn
    _HAS_ZXCVBN = True
except Exception:
    _HAS_ZXCVBN = False

import math


def entropy_estimate(password: str) -> float:
    # very simple entropy estimate: assume charset size based on categories present
    charset = 0
    if any(c.islower() for c in password):
        charset += 26
    if any(c.isupper() for c in password):
        charset += 26
    if any(c.isdigit() for c in password):
        charset += 10
    if any(not c.isalnum() for c in password):
        charset += 32
    if charset == 0:
        return 0.0
    return math.log2(charset) * len(password)


def analyze(password: str, user_inputs: list[str] | None = None) -> Dict[str, Any]:
    """Return analysis dict. If zxcvbn is available, return its full output.
    Otherwise, return a minimal analysis with entropy and score-like guidance.
    """
    if _HAS_ZXCVBN:
        try:
            res = zxcvbn(password, user_inputs or [])
            return res
        except Exception:
            pass

    e = entropy_estimate(password)
    # crude score mapping
    if e < 28:
        score = 0
    elif e < 36:
        score = 1
    elif e < 60:
        score = 2
    elif e < 90:
        score = 3
    else:
        score = 4

    return {
        "password": password,
        "entropy": e,
        "score": score,
        "feedback": {
            "warning": "zxcvbn not installed, using a simple entropy estimate." if not _HAS_ZXCVBN else "",
            "suggestions": ["Use longer passphrases", "Avoid predictable personal data"],
        }
    }
