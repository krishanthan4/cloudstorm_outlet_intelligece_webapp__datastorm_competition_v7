from google import genai
from core.config import settings
from models.schemas import XAIRequest

def get_gemini_client():
    key = settings.GEMINI_API_KEY
    if not key or key == "your_api_key_here":
        raise ValueError("GEMINI_API_KEY is not configured correctly.")
    return genai.Client(api_key=key)

def generate_explanation_for_outlet(outlet_id: str, request: XAIRequest) -> str:
    try:
        client = get_gemini_client()
    except ValueError as e:
        return f"[MOCK XAI] Outlet {outlet_id} is a {request.outlet_type}. It has a high potential of {request.predicted_potential:,.0f}L due to local signals, but faces competition. We allocated LKR {request.allocated_budget:,.0f} to capture the lift."
        
    prompt = f"""
    You are an expert FMCG Business Analyst. I need you to explain a machine learning prediction to a non-technical C-suite executive.
    
    Data for Outlet {outlet_id}:
    - Type: {request.outlet_type}
    - Historical Maximum Monthly Sales: {request.historical_max:,.0f} Liters
    - Model's Predicted Latent Potential: {request.predicted_potential:,.0f} Liters
    - Commercial POI Density Score (Distance-Decayed): {request.poi_commercial:.2f}
    - Competitor Density Score: {request.competitor_density:.2f}
    - Recommended Trade Marketing Budget: LKR {request.allocated_budget:,.0f}
    
    Based on these numbers, write a short, compelling 3-sentence narrative explaining:
    1. Why this outlet has high or low potential (referencing the POI and competitor data).
    2. What the gap between Historical Max and Potential means (the latent demand).
    3. How the recommended budget will help capture this demand.
    
    Do not use complex math jargon. Keep it strictly business-focused, professional, and insightful.
    """
    
    try:
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt,
        )
        return response.text
    except Exception as e:
        return f"Failed to generate AI explanation: {str(e)}"
