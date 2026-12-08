# Pixomaps Admin Console & Spatial Operations Platform

Unified repository containing the FastAPI backend spatial control plane and the React + Tailwind admin web console frontend.

## Project Structure
- `backend/`: FastAPI Python backend, PostGIS models, SQLite prototype DB, and calibration/triage APIs.
- `frontend/`: React 18 + Vite + Tailwind CSS admin console web studio.

## Getting Started

### 1. Run the Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### 2. Run the Frontend
```bash
cd frontend
npm install
npm run dev
```
Admin Web UI: [http://localhost:3000](http://localhost:3000)
