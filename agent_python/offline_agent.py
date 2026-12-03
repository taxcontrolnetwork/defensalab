import os
from typing import Any, Dict, List, Optional
import requests
from fastapi import FastAPI
from pydantic import BaseModel

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen3.5:4b")
AGENT_HOST = os.getenv("AGENT_HOST", "127.0.0.1")
AGENT_PORT = int(os.getenv("AGENT_PORT", "8001"))

app = FastAPI(title="DefensaLab Offline AI Agent", version="1.0.0")


class ChatRequest(BaseModel):
    prompt: str
    context: Optional[str] = ""
    history: Optional[List[Dict[str, str]]] = None
    model: Optional[str] = None


def check_ollama_status() -> Dict[str, Any]:
    try:
        resp = requests.get(f"{OLLAMA_URL}/api/tags", timeout=3)
        resp.raise_for_status()
        data = resp.json()
        models = [m.get("name") for m in data.get("models", []) if m.get("name")]
        return {"online": True, "models": models, "ollama_url": OLLAMA_URL}
    except Exception as exc:
        return {
            "online": False,
            "models": [],
            "ollama_url": OLLAMA_URL,
            "error": str(exc),
        }


@app.get("/health")
def health() -> Dict[str, Any]:
    status = check_ollama_status()
    return {
        "service": "defensalab-python-agent",
        "mode": "offline-ollama",
        "default_model": OLLAMA_MODEL,
        "ollama": status,
    }


@app.post("/api/chat")
def chat(req: ChatRequest) -> Dict[str, Any]:
    selected_model = req.model or OLLAMA_MODEL
    system_prompt = (
        "Eres el agente IA offline de DefensaLab. Responde de forma clara, "
        "técnica, concisa y en español."
    )
    if req.context:
        system_prompt += f"\n\nContexto del laboratorio/defensa:\n{req.context}"

    messages: List[Dict[str, str]] = [{"role": "system", "content": system_prompt}]
    if req.history:
        for item in req.history:
            role = item.get("role", "user")
            content = item.get("content", "")
            if content:
                messages.append({"role": role, "content": content})
    messages.append({"role": "user", "content": req.prompt})

    payload = {
        "model": selected_model,
        "messages": messages,
        "stream": False,
    }

    try:
        resp = requests.post(f"{OLLAMA_URL}/api/chat", json=payload, timeout=120)
        resp.raise_for_status()
        body = resp.json()
        reply = body.get("message", {}).get("content", "")
        return {
            "ok": True,
            "offline": True,
            "model": selected_model,
            "reply": reply,
        }
    except requests.ConnectionError:
        return {
            "ok": False,
            "offline": True,
            "model": selected_model,
            "reply": (
                f"No se pudo conectar con Ollama en {OLLAMA_URL}. "
                "Verifica que Ollama esté instalado y ejecutándose ('ollama serve') "
                f"y que el modelo '{selected_model}' esté descargado ('ollama pull {selected_model}')."
            ),
        }
    except Exception as exc:
        return {
            "ok": False,
            "offline": True,
            "model": selected_model,
            "reply": f"Error al consultar el modelo local en Ollama: {exc}",
        }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host=AGENT_HOST, port=AGENT_PORT)