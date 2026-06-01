# Outlet Intelligence Web Application

A web application for outlet intelligence analysis and optimization. The system consists of a FastAPI backend providing APIs and explainable AI insights, paired with a modern Next.js frontend dashboard.

## Tech Stack

Backend:
- FastAPI (Python web framework)
- Google Gemini (Explainable AI)
- Pandas, scikit-learn, LightGBM (ML/Data processing)
- PuLP (Optimization)

Frontend:
- Next.js 16 (React framework)
- TypeScript
- Tailwind CSS (styling)
- Recharts (data visualization)
- Leaflet (maps)
- Shadcn UI (component library)

## Project Structure

```
backend/
  - main.py: FastAPI application entry point
  - requirements.txt: Python dependencies
  - api/: API routes and dependencies
    - routes/outlets.py: Outlet data endpoints
    - routes/xai.py: Explainable AI endpoints
  - services/: Business logic
  - models/: Data schemas
  - core/: Configuration

frontend/
  - package.json: Node dependencies
  - src/app/: Next.js pages and layouts
  - src/components/: React components
  - src/lib/: Utility functions
  - tailwind.config.js: Tailwind configuration
```

## Setup and Running

You will need two terminal windows to run both services simultaneously.

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install Python dependencies (one-time setup):
   ```bash
   pip install -r requirements.txt
   ```

3. Start the FastAPI server:
   ```bash
   python -m uvicorn main:app --port 8000 --reload
   ```

The backend will be available at http://localhost:8000. View API documentation at http://localhost:8000/docs.

### Frontend Setup

1. Navigate to the frontend directory in a new terminal:
   ```bash
   cd frontend
   ```

2. Install Node dependencies (one-time setup):
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will be available at http://localhost:3000.

## Building for Production

### Backend
```bash
python -m uvicorn main:app --port 8000
```

### Frontend
```bash
npm run build
npm start
```

