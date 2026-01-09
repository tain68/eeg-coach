from __future__ import annotations
from typing import Any
import time

def clamp01(x: float) -> float:
    return 0.0 if x < 0 else 1.0 if x > 1 else x

def last_event(events: list[dict[str, Any]], event_type: str):
    for e in reversed(events):
        if e["type"] == event_type:
            return e
    return None

def list_events(events: list[dict[str, Any]], event_type: str):
    return [e for e in events if e["type"] == event_type]

def mood_to_volatility(mood: str) -> float:
    mood = (mood or "neutral").lower()
    if mood in ("anxious", "angry", "panic", "stressed"):
        return 1.0
    if mood in ("sad", "tired"):
        return 0.6
    if mood in ("excited",):
        return 0.5
    return 0.2

def sum_caffeine_mg(events: list[dict[str, Any]]) -> int:
    total = 0
    for e in events:
        if e["type"] == "CAFFEINE":
            total += int(e["data"].get("mg", 0))
    return total

def compute_proxy_indexes(events: list[dict[str, Any]], now_ms: int | None = None) -> dict[str, float]:
    now_ms = now_ms or int(time.time() * 1000)
    recent = [e for e in events if now_ms - int(e["ts"]) <= 24 * 3600 * 1000]

    focus = 0.55
    calm = 0.55
    fatigue = 0.45
    volatility = 0.35

    sleep = last_event(recent, "SLEEP")
    if sleep:
        h = float(sleep["data"].get("sleepHours", 7.0))
        q = float(sleep["data"].get("sleepQuality", 3))  # 1~5
        sleep_debt = clamp01((7.0 - h) / 3.0)
        fatigue += 0.50 * sleep_debt
        calm += 0.10 * clamp01((q - 3.0) / 2.0)

    checkins = list_events(recent, "CHECKIN")
    if checkins:
        c = checkins[-1]["data"]
        energy = float(c.get("energy", 3))    # 0~5
        tension = float(c.get("tension", 3))  # 0~5
        mood = str(c.get("mood", "neutral"))

        fatigue += 0.25 * clamp01((3.0 - energy) / 3.0)
        calm    -= 0.35 * clamp01(tension / 5.0)
        volatility += 0.20 * mood_to_volatility(mood)

        if len(checkins) >= 2:
            prev = checkins[-2]["data"]
            prev_t = float(prev.get("tension", tension))
            dv = abs(tension - prev_t) / 5.0
            volatility += 0.35 * clamp01(dv * 2.0)

    caffeine = sum_caffeine_mg(recent)
    if caffeine >= 200:
        calm -= 0.10
        volatility += 0.10

    workload = last_event(recent, "WORKLOAD")
    if workload:
        density = float(workload["data"].get("density", 0.5))  # 0~1
        fatigue += 0.20 * clamp01(density)
        volatility += 0.10 * clamp01(density)

    fatigue = clamp01(fatigue)
    calm = clamp01(calm)
    volatility = clamp01(volatility)

    focus = 0.75 * focus + 0.25 * (0.65 - 0.5 * fatigue - 0.4 * volatility + 0.25 * calm)
    focus = clamp01(focus)

    quality = 0.25
    quality += 0.35 if sleep else 0.0
    quality += 0.35 if checkins else 0.0
    quality += 0.20 if workload else 0.0
    quality = clamp01(quality)

    return {"focus": focus, "calm": calm, "fatigue": fatigue, "volatility": volatility, "quality": quality}
