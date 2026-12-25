"""Checks on everything visitors send. Each function returns clean data or raises Bad with a message to show them."""
import re
from datetime import date

PLACES = ["syd", "blue", "snow", "reef", "kaka", "red", "ning", "marg", "kang", "road", "melb", "tas"]
CITIES = ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide", "Darwin", "Hobart", "Canberra"]
LIKES = ["beach", "wildlife", "hike", "food", "culture", "snow"]


class Bad(Exception):
    pass


def _object(value):
    if not isinstance(value, dict):
        raise Bad("We could not read that request.")
    return value


def _text(value, label, longest):
    text = value.strip() if isinstance(value, str) else ""
    if not text:
        raise Bad(f"Please fill in your {label}.")
    if len(text) > longest:
        raise Bad(f"Your {label} is too long. Keep it under {longest:,} characters.")
    return text


def _pick(value, allowed):
    if not isinstance(value, str) or value not in allowed:
        raise Bad("That trip has a setting we do not recognise.")
    return value


def _whole(value, low, high):
    if type(value) is not int or not low <= value <= high:
        raise Bad("That trip has a number out of range.")
    return value


def _list(value, allowed):
    if not isinstance(value, list) or len(value) > len(allowed):
        raise Bad("That trip has a list we cannot read.")
    picked = [_pick(v, allowed) for v in value]
    if len(set(picked)) != len(picked):
        raise Bad("That trip has a list we cannot read.")
    return picked


def _date(value):
    try:
        if not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", value):
            raise ValueError
        return date.fromisoformat(value).isoformat()
    except (TypeError, ValueError):
        raise Bad("That trip has a date we cannot read.") from None


def enquiry(data):
    d = _object(data)
    email = _text(d.get("email"), "email", 254)
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
        raise Bad("Please check your email address.")
    return {
        "name": _text(d.get("name"), "name", 100),
        "email": email,
        "country": _text(d.get("country"), "country", 60),
        "topic": _text(d.get("topic"), "topic", 60),
        "message": _text(d.get("message"), "message", 20000),
    }


def trip(data):
    d = _object(data)
    stops = _list(d.get("stops"), PLACES)
    if not stops:
        raise Bad("Add at least one place before saving.")
    hotel = _object(d.get("hotel") or {})
    for place, name in hotel.items():
        _pick(place, PLACES)
        if not isinstance(name, str) or not name or len(name) > 80:
            raise Bad("That trip has a hotel we cannot read.")
    return {
        "who": _pick(d.get("who"), ["solo", "couple", "family", "friends"]),
        "pace": _pick(d.get("pace"), ["easy", "full"]),
        "tier": _pick(d.get("tier"), ["low", "mid", "top"]),
        "from": _pick(d.get("from"), CITIES),
        "start": _date(d.get("start")),
        "days": _whole(d.get("days"), 1, 28),
        "bud": _whole(d.get("bud"), 0, 100000),
        "nocar": d.get("nocar") is True,
        "like": _list(d.get("like"), LIKES),
        "first": None if d.get("first") is None else _pick(d["first"], PLACES),
        "stops": stops,
        "hotel": hotel,
    }
