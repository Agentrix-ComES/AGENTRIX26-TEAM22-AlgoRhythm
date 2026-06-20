import json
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


# 📥 Request body for /suggest — just needs a city/current-location name.
class SuggestRequest(BaseModel):
    city: str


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

# 🔐 OpenWeatherMap API key — same pattern, non-fatal if missing.
OPENWEATHER_API_KEY = os.environ.get("OPENWEATHER_API_KEY")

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

# 🔒 PROMPT for /suggest — places around a single city, no day/itinerary wrapper.
SUGGEST_PROMPT = """
You are a travel planning API.

Return ONLY valid JSON.
No explanations.
No markdown.
No extra text.

Given a city or current location name, suggest notable places to visit in or
near that city. Give practical, realistic details a traveller would actually
need.

You MUST return at least 3 places in the "places" array. If you are unsure
about a less famous location, include well-known nearby landmarks, parks,
markets, viewpoints, or cultural sites instead so the minimum of 3 is always met.

Be precise about money and time fields:
- "entryFee": the ticket/admission price only (e.g. "Free", "LKR 500", "$10").
- "estimatedCost": the rough total cost to enjoy this place beyond the entry fee
  (food, activities, guides, parking, etc.), e.g. "LKR 1000-1500".
- "estimatedVisitDuration": how long a visitor should plan to spend AT this place,
  e.g. "1.5 hours".
- "howToReach.estimatedCost": the cost of getting TO this place from the city
  center (e.g. "Free" if walking, or a fare/taxi estimate if by vehicle).
- "howToReach.estimatedTime": travel time to reach this place from the city center.

Schema:
{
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


def parse_model_json(text: str) -> dict:
    """Parse the model's text response as JSON, tolerating ```json fences."""
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")
        if cleaned.lower().startswith("json"):
            cleaned = cleaned[4:]
        cleaned = cleaned.strip()
    return json.loads(cleaned)


@app.post("/suggest")
def suggest(data: SuggestRequest):
    """
    Given a city/current-location name, suggest nearby places to visit.
    Guarantees at least 3 places by retrying if the model returns fewer
    (or an unparsable response) on the first attempt.
    """
    MIN_PLACES = 3
    MAX_ATTEMPTS = 3

    last_reply_text = None
    last_issue = None

    for attempt in range(1, MAX_ATTEMPTS + 1):
        try:
            full_prompt = f"{SUGGEST_PROMPT}\n\nCity / current location: {data.city}"
            if attempt > 1:
                full_prompt += (
                    f"\n\nIMPORTANT: Your previous response had fewer than "
                    f"{MIN_PLACES} places. You MUST return at least {MIN_PLACES}."
                )

            response = client.models.generate_content(
                model="models/gemini-2.5-flash-lite", contents=full_prompt
            )
            reply_text = response.text
            last_reply_text = reply_text

            parsed = parse_model_json(reply_text)
            places = parsed.get("places", [])

            if len(places) >= MIN_PLACES:
                return {
                    "reply": reply_text,
                    "mode": "json",
                }

            last_issue = f"Got {len(places)} places, need at least {MIN_PLACES}."

        except (json.JSONDecodeError, AttributeError) as e:
            last_issue = f"Could not parse model response as JSON: {e}"
        except Exception as e:
            return {
                "reply": "Sorry, something went wrong.",
                "error": str(e),
            }

    # All attempts exhausted — return the last response anyway, with a warning,
    # rather than failing outright.
    return {
        "reply": last_reply_text or "Sorry, something went wrong.",
        "mode": "json",
        "warning": f"Could not guarantee at least {MIN_PLACES} places after "
        f"{MAX_ATTEMPTS} attempts. {last_issue}",
    }


@app.get("/traffic")
def get_traffic(
    minLat: float,
    minLon: float,
    maxLat: float,
    maxLon: float,
    category: Optional[str] = None,
):
    """
    Fetch current traffic incidents within a bounding box via TomTom.

    `category` is optional and filters incident type, e.g.:
      Accident, Jam, LaneRestriction, RoadClosed, RoadWorks, Flooding,
      Wind, BrokenDownVehicle, Construction, Weather
    Leave it out to get all incident types in the bbox.
    """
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
    if category:
        params["categoryFilter"] = category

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


@app.get("/weather")
def get_weather(city: str):
    """Fetch current weather for a city via OpenWeatherMap."""
    if not OPENWEATHER_API_KEY:
        return {
            "error": "OPENWEATHER_API_KEY environment variable not set. "
            "Set it before calling this endpoint, e.g.:\n"
            "  PowerShell:  $env:OPENWEATHER_API_KEY = 'your-key-here'"
        }

    url = "https://api.openweathermap.org/data/2.5/weather"
    params = {
        "q": city,
        "appid": OPENWEATHER_API_KEY,
        "units": "metric",
    }

    try:
        response = requests.get(url, params=params, timeout=10)
    except requests.RequestException as e:
        return {"error": "Failed to reach OpenWeatherMap API", "details": str(e)}

    if response.status_code != 200:
        return {
            "error": "Failed to fetch weather",
            "status": response.status_code,
            "details": response.text,
        }

    data = response.json()
    return {
        "city": data["name"],
        "country": data["sys"]["country"],
        "temperature": data["main"]["temp"],
        "feels_like": data["main"]["feels_like"],
        "humidity": data["main"]["humidity"],
        "weather": data["weather"][0]["main"],
        "description": data["weather"][0]["description"],
        "wind_speed": data["wind"]["speed"],
    }


def assess_travel_risk(forecast_entries: list) -> dict:
    """Scan forecast entries (3-hour steps) and flag travel-disrupting conditions."""
    disruptions = set()
    flagged_times = []

    for entry in forecast_entries:
        pop = entry.get("pop", 0)  # probability of precipitation, 0-1
        wind_speed = entry.get("wind", {}).get("speed", 0)  # m/s (units=metric)
        weather_list = entry.get("weather", [])
        weather_main = weather_list[0]["main"] if weather_list else ""
        dt_txt = entry.get("dt_txt", "")

        hit = False
        if pop > 0.8:
            disruptions.add("Heavy Rain Risk")
            hit = True
        if wind_speed > 15:
            disruptions.add("Strong Wind Risk")
            hit = True
        if weather_main == "Thunderstorm":
            disruptions.add("Thunderstorm Risk")
            hit = True
        if hit and dt_txt:
            flagged_times.append(dt_txt)

    if "Thunderstorm Risk" in disruptions or "Heavy Rain Risk" in disruptions:
        travel_risk = "HIGH"
    elif disruptions:
        travel_risk = "MEDIUM"
    else:
        travel_risk = "LOW"

    return {
        "travelRisk": travel_risk,
        "disruptions": sorted(disruptions),
        "flaggedTimes": flagged_times,
    }


@app.get("/weather-risk")
def get_weather_risk(city: str, hours: int = 24):
    """
    Assess travel-disrupting weather risk for a city using the OpenWeatherMap
    Forecast API (3-hour interval steps).

    `hours`: how far ahead to look (default 24h = 8 forecast steps).
    """
    if not OPENWEATHER_API_KEY:
        return {
            "error": "OPENWEATHER_API_KEY environment variable not set. "
            "Set it before calling this endpoint, e.g.:\n"
            "  PowerShell:  $env:OPENWEATHER_API_KEY = 'your-key-here'"
        }

    url = "https://api.openweathermap.org/data/2.5/forecast"
    params = {
        "q": city,
        "appid": OPENWEATHER_API_KEY,
        "units": "metric",
    }

    try:
        response = requests.get(url, params=params, timeout=10)
    except requests.RequestException as e:
        return {"error": "Failed to reach OpenWeatherMap API", "details": str(e)}

    if response.status_code != 200:
        return {
            "error": "Failed to fetch forecast",
            "status": response.status_code,
            "details": response.text,
        }

    data = response.json()
    forecast_list = data.get("list", [])

    # Each forecast entry covers a 3-hour window
    steps_to_check = max(1, hours // 3)
    relevant_entries = forecast_list[:steps_to_check]

    risk = assess_travel_risk(relevant_entries)

    return {
        "city": data.get("city", {}).get("name", city),
        "country": data.get("city", {}).get("country", ""),
        "hoursAhead": hours,
        "travelRisk": risk["travelRisk"],
        "disruptions": risk["disruptions"],
        "flaggedTimes": risk["flaggedTimes"],
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)