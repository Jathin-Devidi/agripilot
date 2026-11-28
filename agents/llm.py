"""
LLM abstraction.
Provides a provider-agnostic ``generate_structured`` method that returns a Pydantic model.
Only the ``fake`` provider is implemented for offline testing.
"""
import json
from typing import Type
from pydantic import BaseModel

DEFAULT_POLYGON = [
    [17.3850, 78.4867],
    [17.3850, 78.4880],
    [17.3863, 78.4880],
    [17.3863, 78.4867],
    [17.3850, 78.4867],
]


class LLMBase:
    def generate_structured(self, prompt: str, schema: Type[BaseModel]) -> BaseModel:
        raise NotImplementedError


class FakeLLM(LLMBase):
    """Deterministic parser used for unit tests and offline mode.

    Expects the prompt to optionally contain a JSON object matching ``schema``.
    If JSON cannot be parsed or is absent, returns ``schema`` instantiated with
    sensible defaults (including a default field polygon for MissionParams).
    """

    def generate_structured(self, prompt: str, schema: Type[BaseModel]) -> BaseModel:
        try:
            start = prompt.find("{")
            end = prompt.rfind("}") + 1
            if start != -1 and end > start:
                data = json.loads(prompt[start:end])
                return schema(**data)
        except Exception:
            pass
        if schema.__name__ == "MissionParams":
            return schema(field={"polygon": DEFAULT_POLYGON})
        return schema()


def get_llm(provider: str | None = None) -> LLMBase:
    """Factory returning the requested LLM implementation.
    ``provider`` can be ``"fake"`` (default) or a real provider name.
    """
    if not provider or provider.lower() == "fake":
        return FakeLLM()
    raise ValueError(f"LLM provider '{provider}' not available in offline mode")
