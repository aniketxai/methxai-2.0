# MethXAI API Reference

## Base URL

- Local backend base: `http://localhost:5000/api`

## Response Format

### Success

```json
{
  "success": true,
  "message": "Human readable message",
  "data": {}
}
```

### Error

```json
{
  "success": false,
  "message": "Error message",
  "error": {
    "code": 400
  }
}
```

## Endpoints

### Health

#### GET `/health`
Returns service health metadata.

---

### Medicines

#### GET `/medicines`
Returns all medicines.

#### POST `/medicines`
Creates a medicine.

Required body:

```json
{
  "name": "Paracetamol",
  "dosage": "500mg",
  "expiry": "2027-01-31",
  "quantity": 20,
  "status": "safe"
}
```

#### DELETE `/medicines/:id`
Deletes a medicine by MongoDB ObjectId.

---

### AI/OCR

#### POST `/ai/analyze`
Analyzes OCR text using the AI service.

Body:

```json
{
  "text": "OCR extracted label text"
}
```

#### POST `/ai/scan`
Scans a medicine label from one of the following:

- `multipart/form-data` image file field: `image`
- JSON `imageBase64`
- JSON `image` (base64 string)
- JSON `streamUrl`

Aliases also available:

- POST `/ai/scan-image`
- POST `/ai/scan-stream`

---

### Interactions

#### GET `/interactions`
Returns recent interaction checks.

#### POST `/interactions`
Checks a drug interaction and stores result.

Body:

```json
{
  "drug1": "Aspirin",
  "drug2": "Warfarin"
}
```

---

### Schedule

#### GET `/schedule`
Returns normalized daily schedule blocks.

#### POST `/schedule`
Creates schedule from `instruction` or generates fallback schedule from medicines when not provided.

Optional body:

```json
{
  "instruction": "Take Paracetamol twice daily after food"
}
```

---

### Vitals

#### GET `/vitals`
Returns vitals history.

#### POST `/vitals`
Analyzes and stores vitals.

Body (at least one required):

```json
{
  "temperature": 37.4,
  "spo2": 97,
  "heart_rate": 84
}
```

---

### Vending

#### POST `/vending/dispense`
Sends dispense command.

Body:

```json
{
  "slot": "A"
}
```

`slot` can be string or numeric index.

## Frontend Client Mapping

Implemented in `frontend/src/services/api.js`:

- `getMedicines()` -> GET `/medicines`
- `addMedicine(data)` -> POST `/medicines`
- `deleteMedicine(id)` -> DELETE `/medicines/:id`
- `analyzeImage(payload)` -> POST `/ai/scan`
- `analyzeText(text)` -> POST `/ai/analyze`
- `checkInteraction(drug1, drug2)` -> POST `/interactions`
- `getInteractions()` -> GET `/interactions`
- `generateSchedule(data)` -> POST `/schedule`
- `submitVitals(data)` -> POST `/vitals`
- `dispenseFromVending(slot)` -> POST `/vending/dispense`
