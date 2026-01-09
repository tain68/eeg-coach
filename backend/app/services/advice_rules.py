def one_line_coach(features: dict) -> str:
    calm = float(features.get("calm", 0.5))
    focus = float(features.get("focus", 0.5))
    fatigue = float(features.get("fatigue", 0.5))
    volatility = float(features.get("volatility", 0.5))

    if calm < 0.35:
        return "조금 긴장 중이에요 → 호흡 2번(4초 들숨/6초 날숨)."
    if focus < 0.35 and fatigue > 0.6:
        return "지금은 효율이 낮아요 → 2분 쉬고 다시 시작해요."
    if volatility > 0.7:
        return "흔들림이 커졌어요 → 속도를 낮춰도 좋아요."
    if focus > 0.65:
        return "집중이 올라오고 있어요 → 지금 진행해도 좋아요."
    return "상태가 무난해요 → 루틴을 작게 유지해요."
