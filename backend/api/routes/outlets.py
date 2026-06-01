from fastapi import APIRouter, HTTPException
from services.data_service import get_outlets_data, get_outlet_by_id

router = APIRouter()

@router.get("/")
def get_all_outlets(limit: int = 100, skip: int = 0, province: str = None, distributor: str = None):
    data, total_or_err = get_outlets_data(limit, skip, province, distributor)
    if data is None:
        raise HTTPException(status_code=404, detail=total_or_err)
    
    return {
        "total": total_or_err,
        "outlets": data.to_dict(orient="records")
    }

@router.get("/{outlet_id}")
def get_outlet(outlet_id: str):
    outlet = get_outlet_by_id(outlet_id)
    if not outlet:
        raise HTTPException(status_code=404, detail="Outlet not found")
    return outlet
