import {
  Droplets,
  Gauge,
  MapPin,
  RefreshCw,
  Search,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ErrorState } from './components/ErrorState';
import { ForecastCards } from './components/ForecastCards';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { PlanningCards } from './components/PlanningCards';
import { TemperatureTrendChart } from './components/TemperatureTrendChart';
import { WeatherIcon } from './components/WeatherIcon';
import { fetchWeatherForecast, searchCities } from './services/openMeteo';
import type { GeocodingLocation, TemperatureUnit, WeatherData } from './types/weather';
import {
  computePlanningRecommendations,
  formatCoords,
  formatTemp,
  formatTempShort,
  formatWindDirection,
  formatWindSpeed,
  getWeatherCondition,
} from './utils/weatherHelpers';

const DEFAULT_CITY = 'San Francisco';
const QUICK_CITIES = ['San Francisco', 'London', 'Tokyo', 'New York', 'Dubai', 'Reykjavik'];

interface AppError {
  type: 'not-found' | 'network' | 'validation';
  query: string;
  message: string;
}

export default function App() {
  const [searchInput, setSearchInput] = useState(DEFAULT_CITY);
  const [unit, setUnit] = useState<TemperatureUnit>('C');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [matchedLocations, setMatchedLocations] = useState<GeocodingLocation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<AppError | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const loadCityWeather = useCallback(async (cityName: string, preferredLocation?: GeocodingLocation) => {
    const trimmed = cityName.trim();

    if (!trimmed) {
      setError({
        type: 'validation',
        query: '',
        message: 'Please type a city name such as Tokyo, London, or Chicago to view its forecast.',
      });
      setLoading(false);
      return;
    }

    if (trimmed.length < 2) {
      setError({
        type: 'validation',
        query: trimmed,
        message: 'Please enter at least 2 characters so we can accurately locate the city.',
      });
      setLoading(false);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      let targetLocation = preferredLocation;
      let candidates: GeocodingLocation[] = [];

      if (!targetLocation) {
        candidates = await searchCities(trimmed, controller.signal);

        if (candidates.length === 0) {
          setMatchedLocations([]);
          setWeather(null);
          setError({
            type: 'not-found',
            query: trimmed,
            message:
              'Check the spelling or try searching for a larger nearby city (for example, "Paris" or "Austin").',
          });
          setLoading(false);
          return;
        }

        setMatchedLocations(candidates);
        targetLocation = candidates[0];
      }

      const forecast = await fetchWeatherForecast(targetLocation, controller.signal);
      setWeather(forecast);
      setError(null);
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        return;
      }
      setError({
        type: 'network',
        query: trimmed,
        message:
          err instanceof Error
            ? `${err.message}. Verify your connection and try again.`
            : 'An unexpected network error occurred while fetching weather data.',
      });
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadCityWeather(DEFAULT_CITY);
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [loadCityWeather]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    loadCityWeather(searchInput);
  };

  const handleQuickCity = (city: string) => {
    setSearchInput(city);
    loadCityWeather(city);
  };

  const handleSelectCandidate = (loc: GeocodingLocation) => {
    setSearchInput(loc.name);
    loadCityWeather(loc.name, loc);
  };

  const handleRefresh = () => {
    if (weather) {
      loadCityWeather(weather.location.name, weather.location);
    } else {
      loadCityWeather(searchInput || DEFAULT_CITY);
    }
  };

  const recommendations = useMemo(() => {
    if (!weather) return [];
    return computePlanningRecommendations(weather, unit);
  }, [weather, unit]);

  const currentCondition = weather
    ? getWeatherCondition(weather.current.weather_code)
    : null;
  const todaySummary = weather?.daily[0];

  const locationSubline = useMemo(() => {
    if (!weather) return '';
    const parts: string[] = [];
    if (weather.location.admin1) parts.push(weather.location.admin1);
    if (weather.location.country) parts.push(weather.location.country);
    const regionStr = parts.join(', ');
    const coordStr = formatCoords(weather.location.latitude, weather.location.longitude);
    const localTime = weather.current.time.split('T')[1] ?? '';
    return [regionStr, coordStr, localTime ? `Local ${localTime} ${weather.timezoneAbbreviation}` : weather.timezoneAbbreviation]
      .filter(Boolean)
      .join(' · ');
  }, [weather]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] text-slate-900">
      {/* Top Bar: Clean 3-Zone Contract */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Meridian Weather
          </a>

          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
            aria-label="Primary sections"
          >
            <a
              href="#current"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Current
            </a>
            <a
              href="#planning"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Planning
            </a>
            <a
              href="#trend"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Trend
            </a>
            <a
              href="#forecast"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Forecast
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh Forecast
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Search & Unit Control Workspace Toolbar */}
        <section
          className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4"
          aria-label="City weather search"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 max-w-2xl"
              role="search"
            >
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <label htmlFor="city-search" className="sr-only">
                  City name
                </label>
                <input
                  ref={inputRef}
                  id="city-search"
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Enter a city name (e.g. Tokyo, London, Denver)..."
                  autoComplete="off"
                  className="w-full h-11 pl-10 pr-9 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear city input"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="h-11 px-5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Search City
              </button>
            </form>

            {/* Unit Segmented Switcher */}
            <div className="flex items-center justify-between sm:justify-end gap-3">
              <span className="text-xs font-medium text-slate-500">Display Units</span>
              <div
                className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
                role="group"
                aria-label="Temperature unit toggle"
              >
                <button
                  type="button"
                  onClick={() => setUnit('C')}
                  aria-pressed={unit === 'C'}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    unit === 'C'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Celsius (°C)
                </button>
                <button
                  type="button"
                  onClick={() => setUnit('F')}
                  aria-pressed={unit === 'F'}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    unit === 'F'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Fahrenheit (°F)
                </button>
              </div>
            </div>
          </div>

          {/* Quick Cities & Disambiguation Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-500 mr-1.5">Quick lookup:</span>
              {QUICK_CITIES.map((city) => {
                const isActive =
                  weather?.location.name.toLowerCase() === city.toLowerCase();
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => handleQuickCity(city)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {city}
                  </button>
                );
              })}
            </div>

            {matchedLocations.length > 1 && !error && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-slate-500">Matches:</span>
                {matchedLocations.slice(0, 4).map((loc) => {
                  const isCurrent = weather?.location.id === loc.id;
                  const label = [loc.name, loc.admin1, loc.country_code]
                    .filter(Boolean)
                    .join(', ');
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => handleSelectCandidate(loc)}
                      className={`px-2 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isCurrent
                          ? 'bg-slate-900 text-white font-medium'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Main Content States */}
        {loading ? (
          <LoadingSkeleton />
        ) : error ? (
          <ErrorState
            type={error.type}
            query={error.query}
            message={error.message}
            onSelectSuggestedCity={handleQuickCity}
            onRetry={handleRefresh}
          />
        ) : weather && currentCondition ? (
          <>
            {/* Current Weather Overview + Atmospheric Metric Cards */}
            <section
              id="current"
              className="grid grid-cols-1 lg:grid-cols-12 gap-4"
              aria-label="Current weather conditions"
            >
              {/* Primary Current Weather Card */}
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 text-slate-900">
                    <MapPin className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                      {weather.location.name}
                    </h1>
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
                    {locationSubline}
                  </p>
                </div>

                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div className="font-mono text-5xl sm:text-6xl font-semibold tracking-tight text-slate-900 tabular-nums">
                      {formatTemp(weather.current.temperature_2m, unit)}
                    </div>
                    <p className="text-base font-medium text-slate-700 mt-2">
                      {currentCondition.label}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                      <WeatherIcon
                        code={weather.current.weather_code}
                        isDay={weather.current.is_day}
                        className="w-9 h-9"
                      />
                    </div>
                    {todaySummary && (
                      <span className="text-xs font-mono text-slate-500 tabular-nums">
                        H {formatTempShort(todaySummary.temperature_2m_max, unit)} · L{' '}
                        {formatTempShort(todaySummary.temperature_2m_min, unit)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* 4 Weather Metric Cards */}
              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {/* Wind Speed Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-medium">Wind Speed</span>
                    <Wind className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                      {formatWindSpeed(weather.current.wind_speed_10m, unit)}
                    </div>
                    <p className="text-xs text-slate-500 mt-1 tabular-nums">
                      Direction {formatWindDirection(weather.current.wind_direction_10m)} (
                      {Math.round(weather.current.wind_direction_10m)}°)
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 tabular-nums">
                    Peak today {todaySummary ? formatWindSpeed(todaySummary.wind_speed_10m_max, unit) : '—'}
                  </div>
                </div>

                {/* Feels Like Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-medium">Feels Like</span>
                    <Thermometer className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                      {formatTemp(weather.current.apparent_temperature, unit)}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Apparent thermal index
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 tabular-nums">
                    Air temp {formatTemp(weather.current.temperature_2m, unit)}
                  </div>
                </div>

                {/* Humidity Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-medium">Humidity</span>
                    <Gauge className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                      {Math.round(weather.current.relative_humidity_2m)}%
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {weather.current.relative_humidity_2m >= 75
                        ? 'Humid air mass'
                        : weather.current.relative_humidity_2m <= 30
                        ? 'Dry air conditions'
                        : 'Comfortable moisture'}
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 tabular-nums">
                    {weather.current.is_day ? 'Daytime observation' : 'Nighttime observation'}
                  </div>
                </div>

                {/* Precipitation & UV Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-medium">Precipitation</span>
                    <Droplets className="w-4 h-4 text-blue-500" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                      {weather.current.precipitation.toFixed(1)} mm
                    </div>
                    <p className="text-xs text-slate-500 mt-1 tabular-nums">
                      Today rain chance {todaySummary?.precipitation_probability_max ?? 0}%
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 tabular-nums">
                    Daily total {todaySummary ? `${todaySummary.precipitation_sum.toFixed(1)} mm` : '—'}
                  </div>
                </div>
              </div>
            </section>

            {/* Planning Recommendations */}
            <PlanningCards recommendations={recommendations} />

            {/* Temperature Trend Line Chart */}
            <TemperatureTrendChart
              hourly={weather.hourly}
              daily={weather.daily}
              currentTime={weather.current.time}
              unit={unit}
            />

            {/* 7-Day Forecast Cards */}
            <ForecastCards daily={weather.daily} unit={unit} />
          </>
        ) : null}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Meridian Weather Intelligence</span>
          <span>Forecast and geocoding data provided by Open-Meteo</span>
        </div>
      </footer>
    </div>
  );
}
