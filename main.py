from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import time
import pymupdf
import spacy
from typing import Dict, Optional

app = FastAPI()
nlp = spacy.load("en_core_web_sm")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

async def upload_file(file: UploadFile = File(...)) -> str:
    timestamp = int(time.time())
    filename = f"{timestamp}_{file.filename}"
    filepath = os.path.join(UPLOAD_DIR, filename)

    with open(filepath, "wb") as f:
        f.write(file.file.read())

    return filepath

def extract_text(filepath: str) -> str:
    doc = pymupdf.open(filepath)
    text = "\n".join([page.get_text("text") for page in doc])
    doc.close()
    os.remove(filepath)
    return text.strip()

class ResumeAndJobDescription(BaseModel):
    resume: UploadFile = File(...),
    job_description: str = '',

@app.post("/analyze/")
async def analyze(
        form_data: ResumeAndJobDescription = Form(...),
) -> Dict:
    resume = form_data.resume
    job_description = form_data.job_description
    resume_path = await upload_file(resume)
    resume_text = extract_text(resume_path)

    job_text = job_description.strip()
    resume_keywords = [token.text for token in nlp(resume_text) if token.pos_ in ["NOUN", "PROPN"]]
    job_keywords = [token.text for token in nlp(job_text) if token.pos_ in ["NOUN", "PROPN"]]

    matched_keywords = set(resume_keywords) & set(job_keywords)
    ats_score = round((len(matched_keywords) / len(job_keywords)) * 100, 2)

    return {
        "ATS Score": ats_score,
        "Matched Keywords": list(matched_keywords),
    }
