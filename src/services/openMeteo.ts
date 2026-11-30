import type {
  DailyForecastDay,
  GeocodingLocation,
  HourlyForecastPoint,
  WeatherData,
} from '../types/weather';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

interface OpenMeteoGeocodingResponse {
  results?: GeocodingLocation[];
  error?: boolean;
  reason?: string;
}

interface OpenMeteoForecastResponse {
  latitude: number;
  longitude: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    is_day: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: (number | null)[];
    weather_code: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    precipitation_probability_max: (number | null)[];
    wind_speed_10m_max: number[];
    uv_index_max: number[];
    sunrise: string[];
    sunset: string[];
  };
  error?: boolean;
  reason?: string;
}

export async function searchCities(
  cityName: string,
  signal?: AbortSignal
): Promise<GeocodingLocation[]> {
  const trimmed = cityName.trim();
  if (!trimmed) {
    return [];
  }

  const url = new URL(GEOCODING_URL);
  url.searchParams.set('name', trimmed);
  url.searchParams.set('count', '6');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new Error(`Geocoding service responded with status ${response.status}`);
  }

  const data: OpenMeteoGeocodingResponse = await response.json();
  if (data.error) {
    throw new Error(data.reason || 'Unable to look up city coordinates.');
  }

  return data.results ?? [];
}

export async function fetchWeatherForecast(
  location: GeocodingLocation,
  signal?: AbortSignal
): Promise<WeatherData> {
  const url = new URL(FORECAST_URL);
  url.searchParams.set('latitude', location.latitude.toString());
  url.searchParams.set('longitude', location.longitude.toString());
  url.searchParams.set(
    'current',
    [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
      'wind_direction_10m',
      'is_day',
    ].join(',')
  );
  url.searchParams.set(
    'hourly',
    ['temperature_2m', 'precipitation_probability', 'weather_code'].join(',')
  );
  url.searchParams.set(
    'daily',
    [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'uv_index_max',
      'sunrise',
      'sunset',
    ].join(',')
  );
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', '7');

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new Error(`Forecast service responded with status ${response.status}`);
  }

  const data: OpenMeteoForecastResponse = await response.json();
  if (data.error) {
    throw new Error(data.reason || 'Unable to retrieve forecast data.');
  }

  const hourly: HourlyForecastPoint[] = data.hourly.time.map((time, idx) => ({
    time,
    temperature_2m: data.hourly.temperature_2m[idx],
    precipitation_probability: data.hourly.precipitation_probability[idx] ?? 0,
    weather_code: data.hourly.weather_code[idx],
  }));

  const daily: DailyForecastDay[] = data.daily.time.map((date, idx) => ({
    date,
    weather_code: data.daily.weather_code[idx],
    temperature_2m_max: data.daily.temperature_2m_max[idx],
    temperature_2m_min: data.daily.temperature_2m_min[idx],
    precipitation_sum: data.daily.precipitation_sum[idx] ?? 0,
    precipitation_probability_max: data.daily.precipitation_probability_max[idx] ?? 0,
    wind_speed_10m_max: data.daily.wind_speed_10m_max[idx],
    uv_index_max: data.daily.uv_index_max[idx] ?? 0,
    sunrise: data.daily.sunrise[idx],
    sunset: data.daily.sunset[idx],
  }));

  return {
    location,
    timezone: data.timezone,
    timezoneAbbreviation: data.timezone_abbreviation,
    utcOffsetSeconds: data.utc_offset_seconds,
    current: data.current,
    hourly,
    daily,
    fetchedAt: new Date().toISOString(),
  };
}
