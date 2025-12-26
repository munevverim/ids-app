from pydantic import BaseModel, Field
from typing import List, Optional

class PredictRequest(BaseModel):
    features: List[float] = Field(..., min_length=42, max_length=42)

class PredictResponse(BaseModel):
    prediction: int
    proba_attack: Optional[float] = None
    latency_ms: float
