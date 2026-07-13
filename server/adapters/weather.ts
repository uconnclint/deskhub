import type { DashboardSettings, WeatherPayload } from "../../shared/types.js";

type FetchLike = typeof fetch;

const WEATHER_CODES: Record<number, string> = {
  0: "Clear",
  1: "Mostly Clear",
  2: "Partly Cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Rime Fog",
  51: "Light Drizzle",
  53: "Drizzle",
  55: "Heavy Drizzle",
  61: "Light Rain",
  63: "Rain",
  65: "Heavy Rain",
  71: "Light Snow",
  73: "Snow",
  75: "Heavy Snow",
  80: "Rain Showers",
  81: "Showers",
  82: "Heavy Showers",
  95: "Thunderstorm"
};

export async function getWeather(settings: DashboardSettings, fetcher: FetchLike = fetch): Promise<WeatherPayload> {
  const unit = settings.location.temperatureUnit === "fahrenheit" ? "fahrenheit" : "celsius";
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(settings.location.latitude));
  url.searchParams.set("longitude", String(settings.location.longitude));
  url.searchParams.set("timezone", settings.location.timezone);
  url.searchParams.set("temperature_unit", unit);
  url.searchParams.set("wind_speed_unit", "mph");
  url.searchParams.set("current", "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m");

  try {
    const response = await fetcher(url);
    if (!response.ok) {
      throw new Error(`Open-Meteo returned ${response.status}`);
    }

    const data = (await response.json()) as {
      current?: {
        temperature_2m?: number;
        relative_humidity_2m?: number;
        weather_code?: number;
        wind_speed_10m?: number;
      };
    };

    const code = data.current?.weather_code ?? 0;
    return {
      ok: true,
      updatedAt: new Date().toISOString(),
      location: settings.location.label,
      temperature: Math.round(data.current?.temperature_2m ?? 0),
      unit: unit === "fahrenheit" ? "F" : "C",
      condition: WEATHER_CODES[code] ?? "Unknown",
      windMph: Math.round(data.current?.wind_speed_10m ?? 0),
      humidity: data.current?.relative_humidity_2m ?? null
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Weather unavailable",
      updatedAt: new Date().toISOString(),
      location: settings.location.label,
      temperature: null,
      unit: unit === "fahrenheit" ? "F" : "C",
      condition: "Unavailable",
      windMph: null,
      humidity: null
    };
  }
}
