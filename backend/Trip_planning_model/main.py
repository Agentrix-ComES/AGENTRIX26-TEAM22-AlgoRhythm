import os
from typing import Optional

import requests
from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from google import genai

app = FastAPI(title="Gemini Travel Agent API")

# Allow all origins (for testing)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# 📥 Request body now carries the user's message plus their preferences.
# All preference fields are optional so the API still works with just a message.
class ChatRequest(BaseModel):
    message: str
    budget: Optional[str] = None              # e.g. "low", "medium", "$500"
    duration: Optional[str] = None             # e.g. "1 day", "3 days"
    date: Optional[str] = None                 # e.g. "2026-07-10" or "next weekend"
    special_health_condition: Optional[str] = None  # e.g. "wheelchair access needed"
    language: Optional[str] = None             # e.g. "English", "Sinhala"
    travel_style: Optional[str] = None         # e.g. "relaxed", "adventure", "luxury"


# 🔐 Read Gemini API key from environment variable (DO NOT hardcode it)
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY environment variable not set. "
        "Set it before starting the server, e.g.:\n"
        "  PowerShell:  $env:GEMINI_API_KEY = 'your-key-here'\n"
        "  CMD:         set GEMINI_API_KEY=your-key-here"
    )

client = genai.Client(api_key=GEMINI_API_KEY)

# 🔐 TomTom API key — optional, traffic endpoint will report an error if missing
# rather than crashing the whole app on startup.
TOMTOM_API_KEY = os.environ.get("TOMTOM_API_KEY")

# 🔒 SINGLE STRICT JSON PROMPT — this is now the only prompt used.
# The dual chat/trip-planning mode has been removed; every request is
# treated as a trip-planning request.
TRAVEL_AGENT_PROMPT = """
You are a travel planning API.

Return ONLY valid JSON.
No explanations.
No markdown.
No extra text.

For each place, give practical, realistic details a traveller would actually need.
If a one-day trip is requested, return a single entry in "trip" with day = 1,
and choose places that can realistically be covered within one day given the
travel times between them.

Be precise about money and time fields:
- "entryFee": the ticket/admission price only (e.g. "Free", "LKR 500", "$10").
- "estimatedCost": the rough total cost to enjoy this place beyond the entry fee
  (food, activities, guides, parking, etc.), e.g. "LKR 1000-1500".
- "estimatedVisitDuration": how long a visitor should plan to spend AT this place,
  e.g. "1.5 hours".
- "howToReach.estimatedCost": the cost of getting TO this place from the previous
  stop (e.g. "Free" if walking, or a fare/taxi estimate if by vehicle, e.g. "LKR 300 by tuk-tuk").
- "howToReach.estimatedTime": travel time to reach this place from the previous stop.

Schema:
{
  "trip": [
    {
      "day": number,
      "city": string,
      "places": [
        {
          "name": string,
          "type": string,
          "imageQuery": string,
          "description": string,
          "climate": string,
          "bestSeasonToVisit": string,
          "openingTime": string,
          "closingTime": string,
          "entryFee": string,
          "estimatedCost": string,
          "estimatedVisitDuration": string,
          "howToReach": {
            "mode": "walk" | "vehicle",
            "estimatedTime": string,
            "estimatedCost": string
          },
          "latitude": number,
          "longitude": number
        }
      ]
    }
  ]
}
"""


def build_prompt(data: ChatRequest) -> str:
    """Combine the strict schema prompt with the user's message and preferences."""
    preferences = []
    if data.budget:
        preferences.append(f"Budget: {data.budget}")
    if data.duration:
        preferences.append(f"Trip duration: {data.duration}")
    if data.date:
        preferences.append(f"Travel date(s): {data.date}")
    if data.special_health_condition:
        preferences.append(f"Special health condition: {data.special_health_condition}")
    if data.language:
        preferences.append(f"Preferred language: {data.language}")
    if data.travel_style:
        preferences.append(f"Travel style: {data.travel_style}")

    preferences_block = "\n".join(preferences) if preferences else "No specific preferences provided."

    return f"""{TRAVEL_AGENT_PROMPT}

User preferences:
{preferences_block}

User request:
{data.message}
"""


@app.get("/")
def health():
    return {"status": "ok"}


@app.post("/chat")
def chat(data: ChatRequest):
    try:
        full_prompt = build_prompt(data)

        response = client.models.generate_content(
            model="models/gemini-2.5-flash-lite", contents=full_prompt
        )

        return {
            "reply": response.text,
            "mode": "json",
        }

    except Exception as e:
        return {
            "reply": "Sorry, something went wrong.",
            "error": str(e),
        }


@app.get("/models")
def list_models():
    return [m.name for m in client.models.list()]


@app.get("/traffic")
def get_traffic(
    minLat: float,
    minLon: float,
    maxLat: float,
    maxLon: float,
):
    """Fetch current traffic incidents within a bounding box via TomTom."""
    if not TOMTOM_API_KEY:
        return {
            "error": "TOMTOM_API_KEY environment variable not set. "
            "Set it before calling this endpoint, e.g.:\n"
            "  PowerShell:  $env:TOMTOM_API_KEY = 'your-key-here'"
        }

    url = "https://api.tomtom.com/traffic/services/5/incidentDetails"
    params = {
        "key": TOMTOM_API_KEY,
        "bbox": f"{minLon},{minLat},{maxLon},{maxLat}",
        "fields": "{incidents{type,geometry{type,coordinates},properties{iconCategory,magnitudeOfDelay,events{description},startTime,endTime}}}",
        "language": "en-GB",
        "timeValidityFilter": "present",
    }

    try:
        response = requests.get(url, params=params, timeout=10)
    except requests.RequestException as e:
        return {"error": "Failed to reach TomTom API", "details": str(e)}

    if response.status_code != 200:
        return {
            "error": "Failed to fetch traffic data",
            "status": response.status_code,
            "details": response.text,
        }

    return response.json()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)