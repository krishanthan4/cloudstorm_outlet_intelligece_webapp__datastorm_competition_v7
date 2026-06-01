from fastapi import APIRouter
from models.schemas import XAIRequest
from services.xai_service import generate_explanation_for_outlet

router = APIRouter()

@router.post("/{outlet_id}/explain")
def generate_explanation(outlet_id: str, request: XAIRequest):
    explanation = generate_explanation_for_outlet(outlet_id, request)
    return {"explanation": explanation}
