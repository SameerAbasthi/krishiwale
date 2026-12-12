"""Load only models that have passed the configured expert validation gate."""
from __future__ import annotations
from dataclasses import dataclass
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
@dataclass(frozen=True)
class ModelEntry:
    path: str
    labels: list[str]
    temperature: float
    escalation_threshold: float
    version: str

def load_registry():
    file = ROOT / "models" / "registry.json"
    raw = json.loads(file.read_text(encoding="utf-8"))
    enabled: dict[str, ModelEntry] = {}
    rejected: list[dict] = []
    for item in raw.get("models", []):
        crop = str(item.get("crop", ""))
        model_path = (ROOT / item.get("path", "")).resolve()
        try:
            model_path.relative_to(ROOT.resolve())
        except ValueError:
            rejected.append({"crop": crop, "reason": "model_path_outside_ai_service"})
            continue
        labels = item.get("labels")
        if (not crop or not model_path.is_file() or not isinstance(labels, list)
                or len(labels) < 2 or item.get("validated") is not True
                or not item.get("validation_report")
                or not 0.0 < float(item.get("escalation_threshold", 0)) < 1.0):
            rejected.append({"crop": crop, "reason": "missing_model_or_validation"})
            continue
        enabled[crop] = ModelEntry(
            path=str(model_path), labels=labels,
            temperature=float(item.get("temperature", 1.0)),
            escalation_threshold=float(item["escalation_threshold"]),
            version=str(item.get("version", "unversioned")),
        )
    return enabled, rejected
