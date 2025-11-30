from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import json
import asyncio
from dotenv import load_dotenv

from .models import TopologyConfig
from .presets import PRESETS
from .simulation import SanSimulation
from .ai_service import AIService

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ai_service = AIService()

class AIAnalyzeRequest(BaseModel):
    topology: TopologyConfig
    user_query: Optional[str] = ""

@app.get("/presets")
def get_presets():
    # Convert Pydantic models to dict for JSON response
    return {k: v.dict() for k, v in PRESETS.items()}

@app.post("/ai/analyze")
def analyze_topology(request: AIAnalyzeRequest):
    return {"analysis": ai_service.analyze_topology(request.topology, request.user_query)}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if message.get("type") == "INIT":
                config_data = message.get("config")
                try:
                    config = TopologyConfig(**config_data)
                    
                    async def send_update(update_data):
                        await websocket.send_json(update_data)

                    sim = SanSimulation(config, send_update)
                    # Run simulation in a background task or loop here
                    # For simplicity, we run it directly, but in production we might want better control
                    await sim.run()
                    
                    await websocket.send_json({"type": "DONE", "data": {}})
                    
                except Exception as e:
                    await websocket.send_json({"type": "ERROR", "data": str(e)})
                    
    except WebSocketDisconnect:
        print("Client disconnected")
