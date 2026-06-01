from pydantic import BaseModel
from typing import Optional

class XAIRequest(BaseModel):
    outlet_id: str
    predicted_potential: float
    historical_max: float
    poi_commercial: float
    competitor_density: float
    outlet_type: str
    allocated_budget: float
