import { Droplets, Sunrise, Sunset, SunMedium, Wind } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { DailyForecastDay, TemperatureUnit } from '../types/weather';
import {
  formatDayLabel,
  formatSunTime,
  formatTempShort,
  formatWindSpeed,
  getWeatherCondition,
} from '../utils/weatherHelpers';
import { WeatherIcon } from './WeatherIcon';

interface ForecastCardsProps {
  daily: DailyForecastDay[];
  unit: TemperatureUnit;
}

export function ForecastCards({ daily, unit }: ForecastCardsProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const { weekMin, weekSpan } = useMemo(() => {
    if (daily.length === 0) return { weekMin: 0, weekSpan: 1 };
    const min = Math.min(...daily.map((d) => d.temperature_2m_min));
    const max = Math.max(...daily.map((d) => d.temperature_2m_max));
    return { weekMin: min, weekSpan: Math.max(1, max - min) };
  }, [daily]);

  const activeDay = daily[selectedIdx] ?? daily[0];
  const activeDayLabel = activeDay ? formatDayLabel(activeDay.date, selectedIdx) : null;
  const activeCondition = activeDay ? getWeatherCondition(activeDay.weather_code) : null;

  return (
    <section id="forecast" aria-label="7-day weather forecast">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
            7-Day Forecast
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select any day card to inspect UV index, rainfall volume, and daylight hours.
          </p>
        </div>

        {activeDay && activeDayLabel && activeCondition && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 tabular-nums">
            <span className="font-semibold text-slate-900">
              {activeDayLabel.day} ({activeDayLabel.shortDate})
            </span>
            <span className="inline-flex items-center gap-1">
              <Sunrise className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
              {formatSunTime(activeDay.sunrise)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Sunset className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              {formatSunTime(activeDay.sunset)}
            </span>
            <span className="inline-flex items-center gap-1">
              <SunMedium className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
              UV {activeDay.uv_index_max.toFixed(1)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
              {activeDay.precipitation_sum.toFixed(1)} mm
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        {daily.map((day, idx) => {
          const { day: dayName, shortDate } = formatDayLabel(day.date, idx);
          const condition = getWeatherCondition(day.weather_code);
          const isSelected = idx === selectedIdx;

          const leftPct = ((day.temperature_2m_min - weekMin) / weekSpan) * 100;
          const widthPct = Math.max(
            8,
            ((day.temperature_2m_max - day.temperature_2m_min) / weekSpan) * 100
          );

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              aria-pressed={isSelected}
              className={`text-left rounded-xl p-4 transition-colors border flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isSelected
                  ? 'bg-blue-50/40 border-blue-600'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              {/* Header: Day & Date */}
              <div className="flex lg:flex-col items-baseline lg:items-start justify-between gap-1">
                <span className="text-sm font-semibold text-slate-900">{dayName}</span>
                <span className="text-xs text-slate-500 tabular-nums">{shortDate}</span>
              </div>

              {/* Weather Icon & Condition */}
              <div className="flex lg:flex-col items-center lg:items-start gap-3 lg:gap-2">
                <WeatherIcon code={day.weather_code} className="w-7 h-7 shrink-0" />
                <span className="text-xs font-medium text-slate-700 leading-snug line-clamp-2">
                  {condition.label}
                </span>
              </div>

              {/* Temperature Range & Metrics */}
              <div className="space-y-2.5 w-full">
                <div className="flex items-center justify-between text-sm tabular-nums">
                  <span className="font-mono font-semibold text-slate-900">
                    {formatTempShort(day.temperature_2m_max, unit)}
                  </span>
                  <span className="font-mono text-slate-500">
                    {formatTempShort(day.temperature_2m_min, unit)}
                  </span>
                </div>

                {/* Week-relative range bar */}
                <div
                  className="h-1.5 w-full bg-slate-100 rounded-full relative overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-blue-600"
                    style={{
                      left: `${Math.max(0, Math.min(92, leftPct))}%`,
                      width: `${Math.min(100 - leftPct, widthPct)}%`,
                    }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums pt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <Droplets className="w-3 h-3 text-blue-500" aria-hidden="true" />
                    {day.precipitation_probability_max}%
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Wind className="w-3 h-3 text-slate-400" aria-hidden="true" />
                    {formatWindSpeed(day.wind_speed_10m_max, unit)}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
