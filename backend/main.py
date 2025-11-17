import os
import json
from typing import List

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

from groq import Groq

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise RuntimeError("GROQ_API_KEY not set in environment")

client = Groq(api_key=GROQ_API_KEY)

app = FastAPI()

# Allow local frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ProcessTextRequest(BaseModel):
    text: str


class Sentiment(BaseModel):
    label: str   # "positive" | "neutral" | "negative"
    score: float # 0.0 - 1.0
    energy: float # 0.0 - 1.0


class ProcessTextResponse(BaseModel):
    sentiment: Sentiment
    keywords: List[str]


SYSTEM_PROMPT = """
You are a JSON generator for real-time sentiment and topic analysis.

Given a short snippet of human speech text, respond ONLY with valid JSON in this schema:

{
  "sentiment": {
    "label": "positive" | "neutral" | "negative",
    "score": 0.0-1.0,
    "energy": 0.0-1.0
  },
  "keywords": ["word1", "word2", ...]
}

Rules:
- "score" is confidence in the sentiment label.
- "energy" is how intense the emotion feels (0.0 calm, 1.0 very intense).
- "keywords" should be 2-5 short words or phrases.
- Do not include explanations or any extra keys, only JSON.
"""


@app.post("/process_text", response_model=ProcessTextResponse)
def process_text(payload: ProcessTextRequest):
    text = payload.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    try:
        chat_completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": text},
            ],
            temperature=0.2,
        )

        raw_content = chat_completion.choices[0].message.content

        try:
            data = json.loads(raw_content)
        except json.JSONDecodeError:
            start = raw_content.find("{")
            end = raw_content.rfind("}")
            if start == -1 or end == -1:
                raise
            data = json.loads(raw_content[start : end + 1])

        sentiment = data.get("sentiment", {})
        keywords = data.get("keywords", [])

        return ProcessTextResponse(
            sentiment=Sentiment(
                label=str(sentiment.get("label", "neutral")),
                score=float(sentiment.get("score", 0.5)),
                energy=float(sentiment.get("energy", 0.5)),
            ),
            keywords=[str(k) for k in keywords],
        )
    except Exception as e:
        print("Error in /process_text:", e)
        raise HTTPException(status_code=500, detail="Error processing text")


@app.get("/health")
def health():
    return {"status": "ok"}