# MethXAI Integration Summary

Last updated: 2026-04-21

## Integration Architecture

- Frontend (Vite + React) calls backend through a centralized client: `frontend/src/services/api.js`
- Backend (Express) exposes REST endpoints under `/api/*`
- Response envelope is consistent across controllers: `success`, `message`, `data`

## Backend Route Mounts

Defined in `backend/src/app.js`:

- `/api/health`
- `/api/medicines`
- `/api/ai`
- `/api/interactions`
- `/api/schedule`
- `/api/vitals`
- `/api/vending`

## Frontend -> Backend Mapping

Client file: `frontend/src/services/api.js`

### Medicines
- `getMedicines()` -> `GET /api/medicines`
- `addMedicine(data)` -> `POST /api/medicines`
- `deleteMedicine(id)` -> `DELETE /api/medicines/:id`

### OCR / AI
- `analyzeImage(payload)` -> `POST /api/ai/scan`
  - Supports file upload (`multipart/form-data`) and JSON (`streamUrl`, `imageBase64`, `image`)
- `analyzeText(text)` -> `POST /api/ai/analyze`

### Interactions
- `checkInteraction(drug1, drug2)` -> `POST /api/interactions`
- `getInteractions()` -> `GET /api/interactions`

### Schedule
- `generateSchedule(data)` -> `POST /api/schedule`

### Vitals
- `submitVitals(data)` -> `POST /api/vitals`

### Vending
- `dispenseFromVending(slot)` -> `POST /api/vending/dispense`

## Frontend Pages Using the API

- `frontend/src/pages/Inventory.jsx` -> medicines list/delete
- `frontend/src/pages/Scan.jsx` -> OCR scan + add medicine
- `frontend/src/pages/Alerts.jsx` -> interaction create/list
- `frontend/src/pages/Schedule.jsx` -> schedule generation
- `frontend/src/pages/Vitals.jsx` -> vitals analysis submit
- `frontend/src/pages/Vending.jsx` -> vending + interaction check
- `frontend/src/pages/Dashboard.jsx` -> medicine refresh for dashboard state

## Current Behavior Notes

- Axios base URL: `http://localhost:5000/api`
- API client includes response error interception and normalizes medicine records for UI fields (`id`, `qty`, `status`, `slot`)
- OCR scan endpoint has aliases in backend (`/scan-image`, `/scan-stream`) but frontend currently uses `/scan`

## Dependency Status

- Frontend dependency present: `axios` `^1.15.0`

## Quick Validation Checklist

- Start backend: `cd backend && npm run dev`
- Start frontend: `cd frontend && npm run dev`
- Verify endpoint: `GET http://localhost:5000/api/health`
- Run one flow from UI (scan/add medicine or vitals submit) and confirm response envelope is consumed correctly in page state.
