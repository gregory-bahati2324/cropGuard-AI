import io
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError

from . import advisory, config, knowledge
from .inference import ModelLoadError, UnsupportedCropError, engine
from .schemas import (
    AdvisoryRequest,
    AdvisoryResponse,
    HealthOut,
    KnowledgeDocsOut,
    KnowledgeVersionOut,
    PredictionOut,
)

logger = logging.getLogger("cropguard")


@asynccontextmanager
async def lifespan(app: FastAPI):
    engine.load()
    missing = engine.errors()
    if missing:
        logger.warning("Some models failed to load: %s", missing)
    yield


app = FastAPI(title="CropGuard AI API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", response_model=HealthOut)
def health() -> HealthOut:
    return HealthOut(
        status="ok",
        models_dir=str(config.MODELS_DIR),
        models_loaded=engine.status(),
        supported_crops=config.SUPPORTED_CROPS,
        llm_available={
            "claude": bool(config.ANTHROPIC_API_KEY),
            "gemini": bool(config.GOOGLE_API_KEY),
        },
    )


@app.post("/predict", response_model=PredictionOut)
async def predict(
    file: UploadFile = File(...),
    confidence: float = Query(config.DEFAULT_CONFIDENCE_THRESHOLD, ge=0.0, le=1.0),
) -> PredictionOut:
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail=f"Expected an image file, got {file.content_type}")

    raw = await file.read()
    try:
        image = Image.open(io.BytesIO(raw)).convert("RGB")
    except UnidentifiedImageError:
        raise HTTPException(status_code=400, detail="Could not decode the uploaded file as an image.")

    try:
        return engine.predict(image, conf=confidence)
    except UnsupportedCropError as e:
        # Structured detail (not just a string) so the frontend — especially
        # the real-time detector, which sees this constantly while a farmer
        # pans the camera around — can render the right state per `reason`
        # without parsing English prose. See inference.UnsupportedCropError.
        raise HTTPException(
            status_code=422,
            detail={"reason": e.reason, "message": str(e), "crop": e.detected_crop},
        )
    except ModelLoadError as e:
        raise HTTPException(
            status_code=503,
            detail={"reason": "model_unavailable", "message": str(e), "crop": None},
        )
    except Exception as e:  # pragma: no cover - defensive
        logger.exception("Inference failed")
        raise HTTPException(status_code=500, detail=f"Inference failed: {e}")


@app.get("/knowledge-version", response_model=KnowledgeVersionOut)
def knowledge_version() -> KnowledgeVersionOut:
    return KnowledgeVersionOut(version=knowledge.KNOWLEDGE_VERSION, updated_at=knowledge.KNOWLEDGE_UPDATED_AT)


@app.get("/knowledge-docs", response_model=KnowledgeDocsOut)
def knowledge_docs() -> KnowledgeDocsOut:
    return KnowledgeDocsOut(
        version=knowledge.KNOWLEDGE_VERSION,
        updated_at=knowledge.KNOWLEDGE_UPDATED_AT,
        docs=knowledge.DOCS,
    )


@app.post("/advisory-chat", response_model=AdvisoryResponse)
async def advisory_chat(payload: AdvisoryRequest) -> AdvisoryResponse:
    label = payload.label
    if "-" not in label:
        raise HTTPException(status_code=400, detail=f"Unrecognized label format: {label!r}")
    crop = label.split("-", 1)[0]
    question = (payload.question or "").strip()

    try:
        answer, model_used = await advisory.get_answer(
            label=label,
            crop=crop,
            question=question or None,
            language=payload.language,
            history=payload.history,
        )
    except advisory.AdvisoryError as e:
        raise HTTPException(status_code=502, detail=str(e))

    return AdvisoryResponse(
        label=label,
        crop=crop,
        question=question,
        answer=answer,
        model_used=model_used,
        language=payload.language,
    )
