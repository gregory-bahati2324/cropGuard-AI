"""
Configuration for the CropGuard backend.

Everything here is overridable with environment variables (put them in a
.env file, or export them before running uvicorn) so the same code works
unchanged across dev machines and a real deployment.
"""
import os
from pathlib import Path


def _split_csv(value: str) -> list[str]:
    return [v.strip() for v in value.split(",") if v.strip()]


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------

# Directory containing the trained weight files. Copy your models here:
#   crop_detector.pt          (3-class: banana / bean / maize)
#   maize_disease_detector.pt (healthy / lethal_necrosis / streak_virus)
#   bean_disease_detector.pt  (healthy / anthracnose / rust)
#
# Banana isn't wired up yet on purpose — see SUPPORTED_CROPS below. Drop
# banana_disease_detector.pt in here whenever it's ready and add "banana"
# back to SUPPORTED_CROPS + BANANA_CLASS_NAMES to turn it back on.
MODELS_DIR = Path(os.environ.get("CROPGUARD_MODELS_DIR", "./models")).resolve()

DEFAULT_CONFIDENCE_THRESHOLD = float(os.environ.get("CROPGUARD_CONF_THRESHOLD", "0.50"))

# Crops the disease-detection pipeline currently supports end to end.
# The crop detector may still classify some images as banana, but banana is
# intentionally treated as unknown/unsupported until its model is reliable.
SUPPORTED_CROPS = _split_csv(os.environ.get("CROPGUARD_SUPPORTED_CROPS", "maize,bean"))

CROP_CLASS_NAMES = {0: "banana", 1: "bean", 2: "maize"}
MAIZE_CLASS_NAMES = {0: "healthy", 1: "lethal_necrosis", 2: "streak_virus"}
BEAN_CLASS_NAMES = {0: "healthy", 1: "anthracnose", 2: "rust"}

DISEASE_CLASS_NAMES = {
    "maize": MAIZE_CLASS_NAMES,
    "bean": BEAN_CLASS_NAMES,
}

# Disease codes used to build the flat "Crop-code-leaf" label the frontend
# expects (e.g. "Maize-streak-virus-leaf", "Bean-anthra-leaf"). Keep the
# "anthra" abbreviation for anthracnose — the frontend expands it back to
# the full word for display, matching the original app's label scheme.
LABEL_CODES = {
    "maize": {"healthy": "healthy", "lethal_necrosis": "lethal-necrosis", "streak_virus": "streak-virus"},
    "bean": {"healthy": "healthy", "anthracnose": "anthra", "rust": "rust"},
}

MODEL_FILENAMES = {
    "crop": "crop_detector.pt",
    "maize": "maize_disease_detector.pt",
    "bean": "bean_disease_detector.pt",
    "banana": "banana_disease_detector.pt",
}

# ---------------------------------------------------------------------------
# CORS
# ---------------------------------------------------------------------------

CORS_ORIGINS = _split_csv(
    os.environ.get(
        "CROPGUARD_CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173",
    )
)

# ---------------------------------------------------------------------------
# Advisory chat (LLM)
# ---------------------------------------------------------------------------

ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")
ANTHROPIC_MODEL = os.environ.get("CROPGUARD_ANTHROPIC_MODEL", "claude-3-5-sonnet-latest")

GOOGLE_API_KEY = os.environ.get("GOOGLE_API_KEY", "")
GEMINI_MODEL = os.environ.get("CROPGUARD_GEMINI_MODEL", "gemini-3.1-flash-lite")

LLM_TIMEOUT_SECONDS = float(os.environ.get("CROPGUARD_LLM_TIMEOUT", "20"))
