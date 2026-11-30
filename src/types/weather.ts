export type TemperatureUnit = 'C' | 'F';

export interface GeocodingLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
  population?: number;
}

export interface CurrentWeather {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  precipitation: number;
  weather_code: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  is_day: number;
}

export interface HourlyForecastPoint {
  time: string;
  temperature_2m: number;
  precipitation_probability: number;
  weather_code: number;
}

export interface DailyForecastDay {
  date: string;
  weather_code: number;
  temperature_2m_max: number;
  temperature_2m_min: number;
  precipitation_sum: number;
  precipitation_probability_max: number;
  wind_speed_10m_max: number;
  uv_index_max: number;
  sunrise: string;
  sunset: string;
}

export interface WeatherData {
  location: GeocodingLocation;
  timezone: string;
  timezoneAbbreviation: string;
  utcOffsetSeconds: number;
  current: CurrentWeather;
  hourly: HourlyForecastPoint[];
  daily: DailyForecastDay[];
  fetchedAt: string;
}

export type RecommendationTone = 'nominal' | 'advisory' | 'alert';

export interface PlanningRecommendation {
  id: 'umbrella' | 'outdoor' | 'heat';
  title: string;
  statusLabel: string;
  tone: RecommendationTone;
  headline: string;
  description: string;
  metricSummary: string;
}
