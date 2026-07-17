# main.py
import os
import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Dict, Any

from backend.config import LINKEDIN_PROFILE_URL
from backend.extractor.linkedin_extractor import extract_linkedin_profile
from backend.ai.nim_client import generate_profile_intelligence

app = FastAPI(title="LinkedIn Profile Intelligence API")

# Add CORS Middleware to communicate with Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow any for local development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# File paths to persist the last generated files
RAW_JSON_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "last_raw_profile.json")
REPORT_JSON_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "last_ai_report.json")

class ProfileRequest(BaseModel):
    url: str

@app.get("/api/config")
def get_config():
    """Returns the current configured LinkedIn URL."""
    return {"url": LINKEDIN_PROFILE_URL}

@app.post("/api/generate")
def generate_summary():
    """
    1. Reads the configured LinkedIn URL.
    2. Extracts info.
    3. Converts it into structured JSON and saves it.
    4. Sends it to DeepSeek NIM API.
    5. Returns AI report and saves it.
    """
    if not LINKEDIN_PROFILE_URL:
        raise HTTPException(status_code=400, detail="LinkedIn Profile URL not configured in config.py")
        
    try:
        # Step 1 & 2: Extract info
        extracted_data = extract_linkedin_profile(LINKEDIN_PROFILE_URL)
        
        # Step 3: Save raw JSON locally
        with open(RAW_JSON_PATH, "w", encoding="utf-8") as f:
            json.dump(extracted_data, f, indent=2)
            
        # Step 4 & 5: AI analysis
        ai_analysis = generate_profile_intelligence(extracted_data)
        
        # Save AI report JSON locally
        with open(REPORT_JSON_PATH, "w", encoding="utf-8") as f:
            json.dump(ai_analysis, f, indent=2)
            
        return {
            "success": True,
            "raw": extracted_data,
            "analysis": ai_analysis
        }
        
    except Exception as e:
        print(f"Error generating summary: {e}")
        # Always return structured error response matching specifications
        raise HTTPException(
            status_code=500, 
            detail="Unable to analyze this LinkedIn profile."
        )

@app.get("/api/raw-json")
def get_raw_json():
    """Downloads the last generated raw extracted JSON."""
    if not os.path.exists(RAW_JSON_PATH):
        raise HTTPException(status_code=404, detail="No extracted profile data found. Please generate summary first.")
    
    with open(RAW_JSON_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    return JSONResponse(content=data, headers={"Content-Disposition": "attachment; filename=raw_profile.json"})

@app.get("/api/ai-report")
def get_ai_report():
    """Downloads the last generated AI Report JSON."""
    if not os.path.exists(REPORT_JSON_PATH):
        raise HTTPException(status_code=404, detail="No AI report found. Please generate summary first.")
    
    with open(REPORT_JSON_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    return JSONResponse(content=data, headers={"Content-Disposition": "attachment; filename=ai_report.json"})

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
