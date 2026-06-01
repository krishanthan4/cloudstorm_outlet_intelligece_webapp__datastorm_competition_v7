import os
from dotenv import load_dotenv

# Load .env file explicitly so os.getenv can find GEMINI_API_KEY
load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

class Settings:
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    PROJECT_NAME: str = "Data Storm v7.0 Outlet Intelligence API"

settings = Settings()
