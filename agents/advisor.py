"""
Advisor agent – generates multilingual treatment advice from analyst zones.
Guardrails:
- No invented pesticide dosages (no numbers followed by mg, ml, etc.).
- Mention confidence; if < 0.6, advise "verify with agronomist".
"""
import re
from typing import List
from agents.state import MissionState, Zone
from agents.llm import get_llm

# Simple language templates – in a real system LLM would be used.
_TEMPLATES = {
    "en": {
        "high_conf": "Zone {idx}: Detected {cls} with confidence {conf:.0%}. Recommended action: {action}.",
        "low_conf": "Zone {idx}: Detected {cls} with low confidence ({conf:.0%}). Please verify with a local agronomist before action.",
    },
    "te": {
        "high_conf": "జోన్ {idx}: {cls} గుర్తించబడింది, విశ్వాసం {conf:.0%}. సిఫార్సు చర్య: {action}.",
        "low_conf": "జోన్ {idx}: {cls} తక్కువ విశ్వాసంతో ({conf:.0%}) గుర్తించబడింది. చర్యకు ముందు స్థానిక వ్యవసాయ నిపుణుడితో నిర్ధారించండి.",
    },
    "hi": {
        "high_conf": "ज़ोन {idx}: {cls} पहचाना गया, भरोसा {conf:.0%}. अनुशंसित कार्रवाई: {action}.",
        "low_conf": "ज़ोन {idx}: कम भरोसे ({conf:.0%}) के साथ {cls} पहचाना गया। कार्रवाई से पहले स्थानीय कृषि विशेषज्ञ से पुष्टि करें।",
    },
}

# Very simple action map based on classification
_ACTION_MAP = {
    "healthy": "monitor",
    "stress": "apply water stress mitigation",
    "disease": "apply disease‑specific treatment",
}

# Regex to detect prohibited dosage patterns (e.g., numbers followed by mg/ml/etc.)
_DOSAGE_REGEX = re.compile(r"\d+\s*(mg|ml|g|l)", re.IGNORECASE)


def _guardrails(text: str) -> bool:
    """Return True if text passes guardrails (no dosage patterns)."""
    return not bool(_DOSAGE_REGEX.search(text))


def generate_advice(state: MissionState, lang: str = "en") -> List[str]:
    """Create advice strings for each zone.
    If a zone's confidence < 0.6 we fallback to a low‑confidence template.
    The function returns a list of strings in the requested language.
    """
    if not state.zones:
        raise RuntimeError("No zones to advise on")
    tmpl = _TEMPLATES.get(lang.lower(), _TEMPLATES["en"])
    advices: List[str] = []
    for idx, zone in enumerate(state.zones, start=1):
        action = _ACTION_MAP.get(zone.classification, "monitor")
        if zone.confidence >= 0.6:
            txt = tmpl["high_conf"].format(idx=idx, cls=zone.classification, conf=zone.confidence, action=action)
        else:
            txt = tmpl["low_conf"].format(idx=idx, cls=zone.classification, conf=zone.confidence)
        if not _guardrails(txt):
            raise ValueError("Advice violated guardrails (dosage detected)")
        advices.append(txt)
    return advices
