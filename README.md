# Sentiment Aura

Sentiment Aura is a full-stack real-time speech understanding app built for the Memory Machines take-home assignment.

The application listens through the microphone, streams audio to Deepgram for transcription, sends finalized text to a FastAPI backend for sentiment + keyword analysis using Groq, and renders a p5.js “aura” that visually reacts to emotional polarity and intensity.

The goal is to demonstrate end-to-end orchestration of real-time audio streaming, backend LLM processing, and dynamic UI visualization.

## Demo Video

A walkthrough demo is included below

(turn up the volume!)

https://github.com/user-attachments/assets/aabf5450-986e-47e6-b509-fd0b786088e9




## Features

- Live transcription with Deepgram’s streaming WebSocket API  
- Sentiment analysis (positive / neutral / negative)  
- Confidence score + energy estimation  
- Keyword extraction based on spoken text  
- Generative p5.js visualization driven by sentiment  
- Real-time transcript with partial & final updates  
- Keyword panel with deduplicated rolling tags  
- Start/Stop microphone control with connection status  



## Tech Stack

### Frontend
- React (Vite)
- p5.js / react-p5
- Axios
- WebRTC + MediaRecorder

### Backend
- FastAPI
- Groq Python client
- Pydantic

### APIs
- Deepgram (Streaming STT)
- Groq (LLM sentiment + keywords)



## Project Structure

```txt

├── backend
│   ├── main.py
│   ├── requirements.txt
│   └── .env                 # to be created locally
├── frontend
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── styles.css
│   │   ├── hooks/
│   │   ├── components/
│   │   └── services/
│   └── .env                 # to be created locally
└── demo
    └── SentimentAura.mp4       # optional
```



## Prerequisites


- Python 3.10+
- Node.js 18+
- Deepgram API key
- Groq API key


## Backend Setup (FastAPI + venv)

```bash
cd backend
```

### Create and activate a virtual environment

**macOS / Linux**
```bash
python -m venv venv
```
```bash
source ./venv/bin/activate
```

**Windows (PowerShell)**
```bash
python -m venv venv
```
```bash
.\venv\Scripts\Activate.ps1
```

### Install backend dependencies

```bash
pip install -r requirements.txt
```

### Create backend `.env`

```env
GROQ_API_KEY=your_groq_api_key_here
```

### Start the backend

```bash
uvicorn main:app --reload --port 8000
```

Check health:

```txt
http://localhost:8000/health
```

---

## Frontend Setup (React + Vite)

```bash
cd frontend
npm install
```

### Create frontend `.env`

```env
VITE_BACKEND_URL=http://localhost:8000
VITE_DEEPGRAM_API_KEY=your_deepgram_api_key_here
```

### Start the frontend

```bash
npm run dev
```

Visit the app:

```txt
http://localhost:5173
```

## How the System Works


1. Audio is captured with getUserMedia() and encoded as audio/webm chunks.
2. Chunks are streamed via WebSocket to Deepgram’s /v1/listen endpoint.
3. Deepgram returns interim and final transcripts.
4. Final transcripts are sent to FastAPI’s /process_text.
5. FastAPI calls Groq with a structured prompt to extract:
   - sentiment label
   - confidence score
   - energy score
   - keywords list
6. The frontend updates the transcript, keyword chips, sentiment bar,
   and the p5.js generative background based on sentiment + energy.




---
