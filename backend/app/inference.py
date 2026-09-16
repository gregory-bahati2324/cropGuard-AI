"""
CropGuard prediction engine: crop detector -> matching disease detector,
collapsed into the flat {label, crop, confidence} shape the frontend
expects (see schemas.PredictionOut).
"""
from pathlib import Path

from PIL import Image

from . import config
from .schemas import PredictionOut


class ModelLoadError(RuntimeError):
    pass


class UnsupportedCropError(ValueError):
    """Raised when the photo is confidently NOT one of the supported crops
    (e.g. it's a banana leaf, or nothing recognizable at all).

    `reason` is a stable machine-readable code — used by the frontend to
    render an appropriate state (especially in the live/real-time detector,
    where a raw error message on every frame would be unusable). Keep this
    set small and stable; the frontend switches on it directly."""

    def __init__(self, message: str, reason: str, detected_crop: str | None = None):
        super().__init__(message)
        self.reason = reason
        self.detected_crop = detected_crop


class CropGuardEngine:
    def __init__(self, models_dir: Path = config.MODELS_DIR):
        self.models_dir = Path(models_dir)
        self._models: dict[str, "YOLO"] = {}  # noqa: F821 (lazy import below)
        self._load_errors: dict[str, str] = {}

    def load(self) -> None:
        """Load the crop detector plus every supported crop's disease
        model. Missing files (or a missing `ultralytics` install) are
        recorded, not raised, so the server can still start and report
        status via /health rather than refusing to boot because a model
        or dependency hasn't been set up yet."""
        try:
            from ultralytics import YOLO
        except ImportError as e:
            wanted = ["crop", *config.SUPPORTED_CROPS]
            for key in wanted:
                self._load_errors[key] = f"ultralytics not installed: {e}"
            return

        wanted = ["crop", *config.SUPPORTED_CROPS]
        for key in wanted:
            filename = config.MODEL_FILENAMES[key]
            path = self.models_dir / filename
            if not path.exists():
                self._load_errors[key] = f"missing weight file: {path}"
                continue
            try:
                self._models[key] = YOLO(str(path))
            except Exception as e:  # pragma: no cover - defensive
                self._load_errors[key] = f"failed to load {path}: {e}"

    def status(self) -> dict[str, bool]:
        wanted = ["crop", *config.SUPPORTED_CROPS]
        return {key: key in self._models for key in wanted}

    def errors(self) -> dict[str, str]:
        return dict(self._load_errors)

    def _require(self, key: str):
        if key not in self._models:
            reason = self._load_errors.get(key, "not loaded")
            raise ModelLoadError(f"Model '{key}' is unavailable ({reason}).")
        return self._models[key]

    @staticmethod
    def _top_class(model, image, class_names: dict[int, str], conf: float):
        """Runs one YOLO classifier/detector and returns (label, confidence)
        for the single highest-confidence class, or (None, 0.0) if nothing
        cleared the confidence threshold."""
        result = model.predict(image, conf=conf, verbose=False)[0]
        if len(result.boxes) == 0:
            return None, 0.0

        confs = result.boxes.conf.cpu().numpy()
        classes = result.boxes.cls.cpu().numpy().astype(int)

        best_per_class: dict[int, float] = {}
        for c, cf in zip(classes, confs):
            best_per_class[c] = max(best_per_class.get(c, 0.0), float(cf))

        best_id = max(best_per_class, key=best_per_class.get)
        return class_names.get(best_id, str(best_id)), best_per_class[best_id]

    def predict(self, image: Image.Image, conf: float = config.DEFAULT_CONFIDENCE_THRESHOLD) -> PredictionOut:
        crop_model = self._require("crop")
        detected_crop, crop_confidence = self._top_class(crop_model, image, config.CROP_CLASS_NAMES, conf)

        if detected_crop is None:
            raise UnsupportedCropError(
                "We couldn't recognize a leaf in this photo. Try a closer, "
                "well-lit photo of a single leaf.",
                reason="no_leaf",
            )

        if detected_crop not in config.SUPPORTED_CROPS:
            # Banana is currently unreliable in the crop detector. Treat it
            # exactly like any other unknown/unsupported result and do not
            # expose "banana" as a diagnosis to the farmer.
            supported = " or ".join(c.capitalize() for c in config.SUPPORTED_CROPS)
            raise UnsupportedCropError(
                f"We couldn't confidently identify a supported crop in this photo. "
                f"CropGuard currently checks {supported} leaves. "
                "Try a clear, well-lit photo of a single leaf.",
                reason="unsupported_crop",
                detected_crop=None,
            )

        disease_model = self._require(detected_crop)
        disease_class_names = config.DISEASE_CLASS_NAMES[detected_crop]
        disease_label, disease_confidence = self._top_class(disease_model, image, disease_class_names, conf)

        if disease_label is None:
            raise UnsupportedCropError(
                f"We recognized a {detected_crop} leaf, but couldn't confidently tell "
                "its condition from this photo. Try a clearer, closer photo.",
                reason="condition_unclear",
                detected_crop=detected_crop,
            )

        code = config.LABEL_CODES[detected_crop][disease_label]
        label = f"{detected_crop.capitalize()}-{code}-leaf"

        return PredictionOut(
            label=label,
            crop=detected_crop.capitalize(),
            confidence=disease_confidence,
        )


engine = CropGuardEngine()
