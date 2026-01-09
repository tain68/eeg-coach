SAFETY = "의료 목적이 아닌 자기관리용 조언입니다. 심한 증상이 있으면 운동을 중단하고 전문가 도움을 받으세요."

def golf_cards(features: dict) -> list[dict]:
    focus = float(features.get("focus", 0.5))
    calm = float(features.get("calm", 0.5))
    fatigue = float(features.get("fatigue", 0.5))
    volatility = float(features.get("volatility", 0.5))

    cards: list[dict] = []

    if calm < 0.35:
        cards.append({
            "title": "프리샷 루틴",
            "severity": "medium",
            "why": "긴장 신호가 있어요.",
            "doNow": ["4초 들이마시고 6초 내쉬기 2회", "템포 80%로 스윙"],
            "durationSec": 60,
            "safety": SAFETY,
        })

    if volatility > 0.65:
        cards.append({
            "title": "흔들림 낮추기",
            "severity": "medium",
            "why": "흔들림이 커졌어요.",
            "doNow": ["루틴을 1단계만(그립-어드레스)", "다음 3샷은 '느린 백스윙'만"],
            "durationSec": 90,
            "safety": SAFETY,
        })

    if fatigue > 0.70:
        cards.append({
            "title": "2분 리셋",
            "severity": "high",
            "why": "피로가 높아 효율이 떨어질 수 있어요.",
            "doNow": ["물 2모금", "어깨/등 10초 풀기", "샷 수를 줄이고 반복 퀄리티에 집중"],
            "durationSec": 120,
            "safety": SAFETY,
        })

    if focus > 0.65 and calm >= 0.40 and fatigue < 0.75:
        cards.append({
            "title": "진행 OK",
            "severity": "low",
            "why": "집중이 올라오고 있어요.",
            "doNow": ["지금 루틴 그대로", "타겟을 '작게' 잡고 동일 템포 유지"],
            "durationSec": 30,
            "safety": SAFETY,
        })

    if not cards:
        cards.append({
            "title": "가벼운 정렬",
            "severity": "low",
            "why": "현재 상태는 무난해요.",
            "doNow": ["그립 압력 1단계만 약하게", "목표 1개만: '센터'"],
            "durationSec": 30,
            "safety": SAFETY,
        })

    return cards
