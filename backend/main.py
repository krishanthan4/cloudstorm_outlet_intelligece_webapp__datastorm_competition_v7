from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from api.routes import outlets, xai

app = FastAPI(
    title="Data Storm v7.0 Outlet Intelligence API",
    description="Backend API for the Final Round Decision Engine",
    version="1.0.0"
)

# Enable CORS for the Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(outlets.router, prefix="/api/outlets", tags=["outlets"])
app.include_router(xai.router, prefix="/api/xai", tags=["xai"])

@app.get("/")
def read_root():
    return {"message": "Welcome to the Outlet Intelligence API"}
