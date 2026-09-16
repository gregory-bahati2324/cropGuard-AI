from typing import Optional

from pydantic import BaseModel, Field


class PredictionOut(BaseModel):
    """Flat prediction shape the frontend expects: POST /predict response."""
    label: str = Field(..., description='e.g. "Maize-streak-virus-leaf"')
    crop: str = Field(..., description='e.g. "Maize"')
    confidence: float = Field(..., ge=0.0, le=1.0)


class KnowledgeVersionOut(BaseModel):
    version: int
    updated_at: str


class KnowledgeDocsOut(BaseModel):
    version: int
    updated_at: str
    docs: dict[str, str]


class ChatTurn(BaseModel):
    """One earlier turn in the conversation, sent up by the frontend so the
    LLM has memory of what's already been discussed in this chat session."""
    role: str = Field(..., description='"user" or "assistant"')
    content: str


class AdvisoryRequest(BaseModel):
    label: str
    question: Optional[str] = None
    language: str = "en"
    # Prior turns of this same chat conversation, oldest first. Empty/omitted
    # for the initial diagnosis explanation and for a brand-new chat.
    history: list[ChatTurn] = Field(default_factory=list)


class AdvisoryResponse(BaseModel):
    label: str
    crop: str
    question: str
    answer: str
    model_used: str
    language: str


class HealthOut(BaseModel):
    status: str
    models_dir: str
    models_loaded: dict[str, bool]
    supported_crops: list[str]
    llm_available: dict[str, bool]
