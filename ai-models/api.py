# api.py
# FastAPI backend for the AI-powered rural healthcare triage platform.
# Run with:  uvicorn api:app --host 0.0.0.0 --port 8000 --reload
# Docs at:   http://<your-ip>:8000/docs

from __future__ import annotations

import json
import logging
import importlib
import os
from importlib.util import module_from_spec, spec_from_file_location
import sys
from pathlib import Path
from typing import Any

PROJECT_DIR = Path(__file__).resolve().parent
VENV_PYTHON = PROJECT_DIR / ".venv" / "bin" / "python"

# ── Prefer the project virtual environment when the file is launched directly ─
if __name__ == "__main__" and VENV_PYTHON.exists():
    current_executable = Path(sys.executable).resolve()
    if current_executable != VENV_PYTHON.resolve():
        os.execv(str(VENV_PYTHON), [str(VENV_PYTHON), str(Path(__file__).resolve()), *sys.argv[1:]])

from fastapi import FastAPI, HTTPException, Request
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel


def _load_local_module(module_filename: str, module_name: str):
    module_path = PROJECT_DIR / "AI MODULES" / module_filename
    spec = spec_from_file_location(f"ai_models.{module_name}", module_path)
    if spec is None or spec.loader is None:
        raise ImportError(f"Could not load local module: {module_path}")
    module = module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


speech_module = _load_local_module("speech.py", "speech")
recommendation_module = _load_local_module("recommendation_model.py", "recommendation_model")
report_module = _load_local_module("structured_report_and_queue.py", "structured_report_and_queue")
tts_module = _load_local_module("tts.py", "tts")

generate_transcript = speech_module.generate_transcript
generate_recommendations = recommendation_module.generate_recommendations
generate_structured_report = report_module.generate_structured_report
generate_tts = tts_module.generate_tts

# ── Logging setup ──────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler("api.log", encoding="utf-8"),
    ],
)
log = logging.getLogger("api")

# ── FastAPI app ────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Rural Healthcare Triage API",
    description=(
        "AI-powered triage and teleconsultation platform. "
        "Orchestrates speech transcription, structured report generation, "
        "and medicine recommendations in a single pipeline call."
    ),
    version="1.0.0",
)

# ── File paths (project-relative) ─────────────────────────────────────────────
BASE_DIR        = Path(__file__).parent
VITALS_PATH     = BASE_DIR / "vitals.json"
TRANSCRIPT_PATH = BASE_DIR / "transcript.txt"
MEDICINES_PATH  = BASE_DIR / "data" / "medicines.json"
REPORTS_DIR     = BASE_DIR / "reports"
STATIC_DIR      = BASE_DIR / "static"             # serves all WAV files
TTS_OUTPUT_PATH = STATIC_DIR / "patient_summary.wav"

# Ensure output directories exist at startup
REPORTS_DIR.mkdir(parents=True, exist_ok=True)
STATIC_DIR.mkdir(parents=True, exist_ok=True)

# ── Static file serving — WAV reachable at /static/<filename> ─────────────────
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


# ── Pydantic models ────────────────────────────────────────────────────────────

# ── Default vitals (used when no body is sent) ─────────────────────────────────
DEFAULT_VITALS: dict[str, Any] = {
    "heart_rate"      : 95,
    "blood_pressure"  : "120/80",
    "temperature"     : 37.5,
    "spo2"            : 97,
    "respiratory_rate": 18,
}


class VitalsPayload(BaseModel):
    """
    Hardware sensor vitals submitted by the IoT device.
    All fields are optional — omitted fields fall back to DEFAULT_VITALS.
    Send an empty body `{}` or no body at all to use all defaults.

    Example
    -------
    {
        "vitals": {
            "heart_rate": 95,
            "blood_pressure": "120/80",
            "temperature": 37.5,
            "spo2": 97,
            "respiratory_rate": 18
        }
    }
    """
    vitals: dict[str, Any] = DEFAULT_VITALS


class TriageResponse(BaseModel):
    """Unified response returned after the full pipeline completes."""
    transcript     : str
    report         : dict[str, Any]
    recommendations: dict[str, Any]
    tts_audio_path : str   # absolute path on server
    tts_audio_url  : str   # downloadable URL e.g. http://192.168.1.x:8000/static/patient_summary.wav


def _is_hindi_text(text: str) -> bool:
    """Detect whether input text is primarily Hindi (Devanagari script)."""
    if not text:
        return False
    devanagari_chars = sum(1 for ch in text if "\u0900" <= ch <= "\u097F")
    alpha_chars = sum(1 for ch in text if ch.isalpha())
    if alpha_chars == 0:
        return False
    return (devanagari_chars / alpha_chars) >= 0.20


def _is_romanized_hindi_text(text: str) -> bool:
    """Heuristic detection for Hindi spoken in Latin script (e.g., 'mujhe bukhar hai')."""
    if not text:
        return False
    tl = text.lower()
    hints = [
        "mujhe", "mera", "meri", "bukhar", "khansi", "gala", "sar dard",
        "pet dard", "ulti", "chakkar", "saans", "dawai", "theek", "nahi",
        "hai", "ho raha", "din se", "raat se", "kamjori",
    ]
    hits = sum(1 for h in hints if h in tl)
    return hits >= 2


def _to_hindi_term(text: str) -> str:
    """Translate common clinical English terms to simple Hindi equivalents."""
    if not text:
        return ""
    mapping = {
        "fever": "बुखार",
        "cough": "खांसी",
        "headache": "सिरदर्द",
        "vomiting": "उल्टी",
        "dizziness": "चक्कर",
        "weakness": "कमजोरी",
        "chest pain": "छाती में दर्द",
        "breathing difficulty": "सांस लेने में तकलीफ़",
        "normal": "सामान्य",
        "urgent": "तत्काल",
        "highly urgent": "अत्यंत तत्काल",
    }
    out = text
    for en, hi in mapping.items():
        out = out.replace(en, hi)
        out = out.replace(en.title(), hi)
        out = out.replace(en.upper(), hi)
    return out


def _localize_recommendations_hindi(recommendations: dict[str, Any]) -> dict[str, Any]:
    """Ensure recommendation text is Hindi-first for vending response."""
    recs = recommendations.get("recommendations", [])
    if not isinstance(recs, list):
        recommendations["recommendations"] = []
        return recommendations

    localized: list[dict[str, Any]] = []
    for rec in recs:
        if not isinstance(rec, dict):
            continue
        name = str(rec.get("name", "")).strip()
        score = rec.get("confidence_score", 0.0)
        try:
            score_f = float(score)
        except (TypeError, ValueError):
            score_f = 0.0

        reason = str(rec.get("reason", "")).strip()
        # Keep Hindi reason if already Hindi; otherwise replace with Hindi clinical phrasing.
        if _is_hindi_text(reason):
            reason_hi = reason
        else:
            reason_hi = f"यह दवा आपके लक्षणों और सुरक्षा जाँच के आधार पर सुझाई गई है।"

        localized.append(
            {
                "name": name,
                "reason": reason_hi,
                "confidence_score": round(max(0.0, min(1.0, score_f)), 4),
            }
        )

    recommendations["recommendations"] = localized
    return recommendations


def _compose_patient_summary(
    report: dict[str, Any],
    recommendations: dict[str, Any],
    transcript_text: str = "",
    transcript_language: str = "",
) -> str:
    """Build a detailed doctor-style summary with assessment and medicine guidance."""
    base_summary = str(report.get("patient_summary", "")).strip()

    symptoms = report.get("reported_symptoms", [])
    if not isinstance(symptoms, list):
        symptoms = [str(symptoms)] if symptoms else []
    symptoms_text = ", ".join(str(s).strip() for s in symptoms if str(s).strip()) or "non-specific symptoms"

    duration = str(report.get("symptom_duration", "unknown")).strip() or "unknown"

    vitals = report.get("vitals", {})
    if not isinstance(vitals, dict):
        vitals = {}
    hr = vitals.get("heart_rate", "N/A")
    bp = vitals.get("blood_pressure", "N/A")
    temp = vitals.get("temperature", "N/A")
    spo2 = vitals.get("spo2", "N/A")
    rr = vitals.get("respiratory_rate", "N/A")

    priority_raw = str(report.get("triage_priority", "normal")).strip().lower()
    priority = priority_raw.replace("_", " ").title()
    reason_for_priority = str(report.get("reason_for_priority", "")).strip()
    confidence = report.get("confidence", 0.0)
    try:
        confidence_text = f"{float(confidence) * 100:.0f}%"
    except (TypeError, ValueError):
        confidence_text = "N/A"

    flags = report.get("clinical_flags", [])
    if not isinstance(flags, list):
        flags = [str(flags)] if flags else []
    flags_text = "; ".join(str(f).strip() for f in flags if str(f).strip()) or "No major danger signs detected from current inputs"

    meds = recommendations.get("recommendations", [])
    if not isinstance(meds, list):
        meds = []

    top = [m for m in meds[:5] if isinstance(m, dict) and str(m.get("name", "")).strip()]
    # Force Hindi for all patient-facing responses.
    use_hindi = True

    if top:
        med_lines = []
        for idx, med in enumerate(top, start=1):
            name = str(med.get("name", "")).strip()
            why = str(med.get("reason", "")).strip() or "Selected based on symptom pattern and safety rules"
            score = med.get("confidence_score", 0.0)
            try:
                score_text = f"{float(score) * 100:.0f}%"
            except (TypeError, ValueError):
                score_text = "N/A"
            if use_hindi:
                med_lines.append(f"{idx}) {name} (मिलान भरोसा: {score_text})")
            else:
                med_lines.append(f"{idx}) {name} (match confidence: {score_text}) — {why}.")
        medicine_plan = ("दवा योजना: " if use_hindi else "Medicine Plan: ") + " ".join(med_lines)
    else:
        medicine_plan = (
            "दवा योजना: वर्तमान लक्षणों और वाइटल्स के आधार पर किसी दवा की भरोसेमंद सिफारिश नहीं बन सकी। "
            "यदि लक्षण बने रहें या बढ़ें, तो डॉक्टर से सीधे परामर्श लें।"
            if use_hindi
            else
            "Medicine Plan: No medicine could be confidently recommended from current transcript and vitals. "
            "A direct clinician review is advised if symptoms persist or worsen."
        )

    if use_hindi:
        priority_map_hi = {
            "normal": "सामान्य",
            "urgent": "तत्काल",
            "highly_urgent": "अत्यंत तत्काल",
        }
        priority_hi = priority_map_hi.get(priority_raw, "सामान्य")

        danger_advice = (
            "जरूरी सलाह: यदि सांस में तकलीफ़, छाती में दर्द, SpO2 94% से कम, बार-बार उल्टी, "
            "या लगातार तेज बुखार हो तो तुरंत अस्पताल जाएँ।"
        )

        summary_parts = [
            "MethXai में आपका स्वागत है। मैं आपका AI स्वास्थ्य सहायक हूँ और आपको चरण-दर-चरण मार्गदर्शन दूँगा।",
            f"मुख्य समस्या: {_to_hindi_term(symptoms_text)} (अवधि: {duration})।",
            f"अभी के वाइटल्स: HR {hr}, BP {bp}, Temp {temp}°C, SpO2 {spo2}%, RR {rr}/मिनट।",
            f"जोखिम स्तर: {priority_hi}।",
            medicine_plan,
            danger_advice,
        ]
    else:
        summary_parts = [
            "Welcome to MethXai. I am your AI health assistant and I will guide you step by step.",
            f"Clinical Summary: {base_summary}" if base_summary else "Clinical Summary: Patient assessment generated from current transcript and vitals.",
            f"Presenting Symptoms: {symptoms_text}. Reported duration: {duration}.",
            f"Current Vitals: Heart rate {hr} bpm, Blood pressure {bp}, Temperature {temp}°C, SpO2 {spo2}%, Respiratory rate {rr}/min.",
            f"Risk Stratification: {priority}. {reason_for_priority}".strip(),
            f"Clinical Flags: {flags_text}.",
            medicine_plan,
            f"Overall AI confidence for this triage impression: {confidence_text}.",
            "Follow-up Advice: Take medicines exactly as directed, maintain hydration and rest, and seek urgent in-person care for chest pain, breathing difficulty, SpO2 below 94%, persistent high fever, repeated vomiting, or worsening weakness.",
        ]

    return " ".join(part for part in summary_parts if part).strip()


# ── Health check ───────────────────────────────────────────────────────────────

@app.get("/health", tags=["System"])
def health_check() -> dict[str, str]:
    """
    Simple liveness probe.
    Returns {"status": "ok"} when the server is running.
    """
    return {"status": "ok"}


# ── Main triage endpoint ───────────────────────────────────────────────────────

@app.post("/triage", response_model=TriageResponse, tags=["Triage"])
def triage(payload: VitalsPayload, request: Request) -> TriageResponse:
    """
    End-to-end triage pipeline.

    **Steps executed in order:**
    1. Receive vitals from the hardware sensor and persist to `vitals.json`.
    2. Record patient audio via microphone and transcribe with Whisper → `transcript.txt`.
    3. Generate a structured triage report (qwen2.5:7b via Ollama, rule-based fallback).
    4. Generate medicine recommendations (phi3 via Ollama).
    5. Generate TTS as WAV and return a URL to download/stream it.

    **Request body:**
    ```json
    {
        "vitals": {
            "heart_rate": 95,
            "blood_pressure": "120/80",
            "temperature": 37.5,
            "spo2": 97,
            "respiratory_rate": 18
        }
    }
    ```
    """
    log.info("POST /triage — vitals received: %s", payload.vitals)

    # ── Step 1: Persist vitals ─────────────────────────────────────────────────
    try:
        with VITALS_PATH.open("w", encoding="utf-8") as fh:
            json.dump(payload.vitals, fh, indent=2, ensure_ascii=False)
        log.info("Vitals saved → %s", VITALS_PATH)
    except OSError as exc:
        log.error("Failed to save vitals: %s", exc)
        raise HTTPException(
            status_code=500,
            detail=f"Could not write vitals.json: {exc}",
        ) from exc

    # ── Step 2: Record audio and transcribe ────────────────────────────────────
    try:
        log.info("Starting speech recording …")
        transcript_text = generate_transcript(
            wav_path  = BASE_DIR / "recorded_audio.wav",
            txt_path  = TRANSCRIPT_PATH,
            json_path = BASE_DIR / "transcript.json",
        )
        log.info("Transcription complete (%d chars)", len(transcript_text))

        transcript_language = ""
        transcript_json_path = BASE_DIR / "transcript.json"
        if transcript_json_path.exists():
            try:
                transcript_json = json.loads(transcript_json_path.read_text(encoding="utf-8"))
                transcript_language = str(transcript_json.get("language", "")).strip().lower()
                if transcript_language:
                    log.info("Detected speech language: %s", transcript_language)
            except Exception as parse_exc:
                log.warning("Could not parse transcript language from transcript.json: %s", parse_exc)
    except Exception as exc:
        log.error("Speech pipeline failed: %s", exc)
        raise HTTPException(
            status_code=500,
            detail=f"Speech pipeline error: {exc}",
        ) from exc

    # ── Step 3: Generate structured report ────────────────────────────────────
    try:
        log.info("Generating structured triage report …")
        report = generate_structured_report(
            transcript_file = str(TRANSCRIPT_PATH),
            vitals_file     = str(VITALS_PATH),
            medicines_file  = str(MEDICINES_PATH),
            report_dir      = str(REPORTS_DIR),
        )
        log.info(
            "Report generated — priority: %s",
            report.get("triage_priority", "N/A").upper(),
        )
    except FileNotFoundError as exc:
        log.error("Report generation — input file missing: %s", exc)
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except Exception as exc:
        log.error("Report generation failed: %s", exc)
        raise HTTPException(
            status_code=500,
            detail=f"Report generation error: {exc}",
        ) from exc

    # ── Step 4: Generate medicine recommendations ──────────────────────────────
    try:
        log.info("Generating medicine recommendations …")
        recommendations = generate_recommendations(
            transcript_file = str(TRANSCRIPT_PATH),
            vitals_file     = str(VITALS_PATH),
            medicines_file  = str(MEDICINES_PATH),
            output_file     = str(BASE_DIR / "recommendations.json"),
        )
        log.info(
            "Recommendations generated — %d medicines matched",
            len(recommendations.get("recommendations", [])),
        )
    except FileNotFoundError as exc:
        log.error("Recommendations — input file missing: %s", exc)
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except Exception as exc:
        log.error("Recommendations generation failed: %s", exc)
        raise HTTPException(
            status_code=500,
            detail=f"Recommendations error: {exc}",
        ) from exc

    # Force Hindi recommendation phrasing.
    recommendations = _localize_recommendations_hindi(recommendations)

    # Add Hindi priority label for UI use while preserving existing enum value.
    priority_map_hi = {
        "normal": "सामान्य",
        "urgent": "तत्काल",
        "highly_urgent": "अत्यंत तत्काल",
    }
    report["triage_priority_hi"] = priority_map_hi.get(
        str(report.get("triage_priority", "normal")).strip().lower(),
        "सामान्य",
    )

    # Enrich summary with medicine advice so response and TTS are more useful.
    report["patient_summary"] = _compose_patient_summary(
        report,
        recommendations,
        transcript_text,
        transcript_language,
    )

    # ── Step 5: Text-to-speech — generate WAV and build download URL ───────────
    tts_audio_path = ""
    tts_audio_url  = ""
    try:
        patient_summary = report.get("patient_summary", "")
        if patient_summary:
            log.info("Generating TTS WAV for patient summary …")
            tts_audio_path = generate_tts(
                text        = patient_summary,
                output_path = str(TTS_OUTPUT_PATH),
                auto_play   = True,   # plays automatically on the server device
            )

            # Build a URL the calling device can use to fetch the WAV file.
            # request.base_url reflects the host:port the client actually hit,
            # so it works on any IP — localhost or LAN.
            base_url      = str(request.base_url).rstrip("/")
            filename      = Path(tts_audio_path).name
            tts_audio_url = f"{base_url}/static/{filename}"

            log.info("TTS complete → %s | URL → %s", tts_audio_path, tts_audio_url)
        else:
            log.warning("No patient_summary found in report — skipping TTS.")
    except Exception as exc:
        # TTS failure must never crash the pipeline
        log.warning("TTS generation failed (non-fatal): %s", exc)

    # ── Step 6: Return unified response ───────────────────────────────────────
    log.info("POST /triage — pipeline complete")
    return TriageResponse(
        transcript      = transcript_text,
        report          = report,
        recommendations = recommendations,
        tts_audio_path  = tts_audio_path,
        tts_audio_url   = tts_audio_url,
    )


# ── Dev entrypoint ─────────────────────────────────────────────────────────────
if __name__ == "__main__":
    uvicorn = importlib.import_module("uvicorn")
    uvicorn.run("api:app", host="0.0.0.0", port=8000, reload=True)