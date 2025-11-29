import requests
from typing import Dict, Any, Optional

def fetch_environmental_data(lat: float, lon: float) -> Optional[Dict[str, Any]]:
    """
    Fetches weather and air quality data from OpenMeteo APIs.
    """
    try:
        # Fetch Weather Data
        weather_url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current_weather=true"
        weather_res = requests.get(weather_url)
        weather_data = weather_res.json()
        
        # Fetch Air Quality Data
        # pm10, pm2_5, carbon_monoxide (CO), nitrogen_dioxide (NO2), sulphur_dioxide (SO2), ozone (O3), us_aqi
        aq_url = f"https://air-quality-api.open-meteo.com/v1/air-quality?latitude={lat}&longitude={lon}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi"
        aq_res = requests.get(aq_url)
        aq_data = aq_res.json()

        result = {}

        if "current_weather" in weather_data:
            result["temperature"] = weather_data["current_weather"].get("temperature")
            # OpenMeteo current_weather doesn't give humidity, need hourly or current=relative_humidity_2m
            # Let's try to get humidity from hourly if needed, or just stick to temp for now.
            # Actually, let's update the URL to get humidity
        
        # Refetch weather with humidity
        weather_url_full = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m"
        weather_res_full = requests.get(weather_url_full)
        weather_data_full = weather_res_full.json()
        
        if "current" in weather_data_full:
            result["temperature"] = weather_data_full["current"].get("temperature_2m")
            result["humidity"] = weather_data_full["current"].get("relative_humidity_2m")

        if "current" in aq_data:
            current_aq = aq_data["current"]
            result["pm10"] = current_aq.get("pm10")
            result["pm25"] = current_aq.get("pm2_5")
            result["co"] = current_aq.get("carbon_monoxide")
            result["no2"] = current_aq.get("nitrogen_dioxide")
            result["so2"] = current_aq.get("sulphur_dioxide")
            result["o3"] = current_aq.get("ozone")
            result["aqi"] = current_aq.get("us_aqi")

        return result

    except Exception as e:
        print(f"Error fetching environmental data: {e}")
        return None
