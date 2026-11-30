import { useMemo, useState } from 'react';
import type { DailyForecastDay, HourlyForecastPoint, TemperatureUnit } from '../types/weather';
import {
  convertTemp,
  formatDayLabel,
  formatHourlyTime,
  getWeatherCondition,
} from '../utils/weatherHelpers';

interface TemperatureTrendChartProps {
  hourly: HourlyForecastPoint[];
  daily: DailyForecastDay[];
  currentTime: string;
  unit: TemperatureUnit;
}

type ChartMode = '24h' | '7d';

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
}

export function TemperatureTrendChart({
  hourly,
  daily,
  currentTime,
  unit,
}: TemperatureTrendChartProps) {
  const [mode, setMode] = useState<ChartMode>('24h');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const hourlyWindow = useMemo(() => {
    const currentPrefix = currentTime.slice(0, 13);
    const startIdx = Math.max(
      0,
      hourly.findIndex((h) => h.time.slice(0, 13) >= currentPrefix)
    );
    return hourly.slice(startIdx, startIdx + 24);
  }, [hourly, currentTime]);

  const width = 820;
  const height = 270;
  const pad = { top: 24, right: 24, bottom: 38, left: 46 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const chartData = useMemo(() => {
    if (mode === '24h') {
      const vals = hourlyWindow.map((h) => convertTemp(h.temperature_2m, unit));
      const rawMin = vals.length ? Math.min(...vals) : 0;
      const rawMax = vals.length ? Math.max(...vals) : 20;
      const span = Math.max(4, rawMax - rawMin);
      const yMin = Math.floor(rawMin - span * 0.18);
      const yMax = Math.ceil(rawMax + span * 0.18);

      const points = hourlyWindow.map((item, idx) => {
        const x =
          hourlyWindow.length > 1
            ? pad.left + (idx / (hourlyWindow.length - 1)) * plotW
            : pad.left + plotW / 2;
        const val = convertTemp(item.temperature_2m, unit);
        const y = pad.top + ((yMax - val) / (yMax - yMin || 1)) * plotH;
        return {
          x,
          y,
          val,
          label: formatHourlyTime(item.time),
          rainProb: item.precipitation_probability,
          condition: getWeatherCondition(item.weather_code).label,
        };
      });

      return { yMin, yMax, primaryPoints: points, secondaryPoints: [] as typeof points };
    } else {
      const highs = daily.map((d) => convertTemp(d.temperature_2m_max, unit));
      const lows = daily.map((d) => convertTemp(d.temperature_2m_min, unit));
      const rawMin = lows.length ? Math.min(...lows) : 0;
      const rawMax = highs.length ? Math.max(...highs) : 25;
      const span = Math.max(6, rawMax - rawMin);
      const yMin = Math.floor(rawMin - span * 0.16);
      const yMax = Math.ceil(rawMax + span * 0.16);

      const highPoints = daily.map((day, idx) => {
        const x =
          daily.length > 1
            ? pad.left + (idx / (daily.length - 1)) * plotW
            : pad.left + plotW / 2;
        const val = convertTemp(day.temperature_2m_max, unit);
        const y = pad.top + ((yMax - val) / (yMax - yMin || 1)) * plotH;
        const { day: dayName, shortDate } = formatDayLabel(day.date, idx);
        return {
          x,
          y,
          val,
          label: `${dayName} (${shortDate})`,
          shortLabel: dayName,
          rainProb: day.precipitation_probability_max,
          condition: getWeatherCondition(day.weather_code).label,
        };
      });

      const lowPoints = daily.map((day, idx) => {
        const x =
          daily.length > 1
            ? pad.left + (idx / (daily.length - 1)) * plotW
            : pad.left + plotW / 2;
        const val = convertTemp(day.temperature_2m_min, unit);
        const y = pad.top + ((yMax - val) / (yMax - yMin || 1)) * plotH;
        return {
          x,
          y,
          val,
          label: '',
          shortLabel: '',
          rainProb: day.precipitation_probability_max,
          condition: '',
        };
      });

      return { yMin, yMax, primaryPoints: highPoints, secondaryPoints: lowPoints };
    }
  }, [mode, hourlyWindow, daily, unit, pad.left, pad.top, plotW, plotH]);

  const yTicks = useMemo(() => {
    const count = 4;
    const step = (chartData.yMax - chartData.yMin) / count;
    return Array.from({ length: count + 1 }, (_, i) => {
      const value = chartData.yMin + step * i;
      const y = pad.top + ((chartData.yMax - value) / (chartData.yMax - chartData.yMin || 1)) * plotH;
      return { value: Math.round(value), y };
    });
  }, [chartData.yMin, chartData.yMax, pad.top, plotH]);

  const primaryLinePath = buildSmoothPath(chartData.primaryPoints);
  const secondaryLinePath = buildSmoothPath(chartData.secondaryPoints);

  const areaPath = useMemo(() => {
    const pts = chartData.primaryPoints;
    if (pts.length === 0) return '';
    if (mode === '24h') {
      const bottomY = pad.top + plotH;
      return `${primaryLinePath} L ${pts[pts.length - 1].x.toFixed(2)} ${bottomY} L ${pts[0].x.toFixed(2)} ${bottomY} Z`;
    }
    const lowPts = [...chartData.secondaryPoints].reverse();
    if (lowPts.length === 0) return '';
    const lowReversedPath = buildSmoothPath(lowPts).replace(/^M/, 'L');
    return `${primaryLinePath} ${lowReversedPath} Z`;
  }, [chartData.primaryPoints, chartData.secondaryPoints, mode, primaryLinePath, pad.top, plotH]);

  const safeActiveIdx =
    activeIndex !== null && activeIndex < chartData.primaryPoints.length ? activeIndex : null;
  const activePoint = safeActiveIdx !== null ? chartData.primaryPoints[safeActiveIdx] : null;
  const activeLowPoint =
    safeActiveIdx !== null && mode === '7d' ? chartData.secondaryPoints[safeActiveIdx] : null;

  const summaryStats = useMemo(() => {
    if (mode === '24h' && chartData.primaryPoints.length > 0) {
      const vals = chartData.primaryPoints.map((p) => p.val);
      return {
        high: Math.round(Math.max(...vals)),
        low: Math.round(Math.min(...vals)),
        caption: 'Next 24 hours hourly curve',
      };
    }
    if (mode === '7d' && chartData.primaryPoints.length > 0) {
      const highs = chartData.primaryPoints.map((p) => p.val);
      const lows = chartData.secondaryPoints.map((p) => p.val);
      return {
        high: Math.round(Math.max(...highs)),
        low: Math.round(Math.min(...lows)),
        caption: '7-day daily high and low envelope',
      };
    }
    return { high: 0, low: 0, caption: '' };
  }, [mode, chartData]);

  return (
    <section
      id="trend"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
      aria-label="Temperature trend line chart"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
            Temperature Trend
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {summaryStats.caption} · High {summaryStats.high}°{unit} / Low {summaryStats.low}°{unit}
          </p>
        </div>

        <div className="flex items-center gap-4 self-start sm:self-auto">
          {mode === '7d' && (
            <div className="hidden md:flex items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-blue-600 inline-block" aria-hidden="true" />
                Day High
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-slate-400 inline-block" aria-hidden="true" />
                Night Low
              </span>
            </div>
          )}

          <div
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
            role="tablist"
            aria-label="Temperature trend timeframe"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === '24h'}
              onClick={() => {
                setMode('24h');
                setActiveIndex(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === '24h'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              24-Hour Trend
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === '7d'}
              onClick={() => {
                setMode('7d');
                setActiveIndex(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === '7d'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              7-Day Range
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Inspection Readout */}
      <div className="mt-4 min-h-7 flex items-center justify-between text-xs text-slate-600 tabular-nums">
        {activePoint ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold text-slate-900">{activePoint.label}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            {mode === '24h' ? (
              <span className="font-mono font-semibold text-blue-700">
                {Math.round(activePoint.val)}°{unit}
              </span>
            ) : (
              <span className="font-mono font-semibold text-blue-700">
                High {Math.round(activePoint.val)}°{unit} / Low{' '}
                {activeLowPoint ? Math.round(activeLowPoint.val) : '—'}°{unit}
              </span>
            )}
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>{activePoint.condition}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>Rain {activePoint.rainProb}%</span>
          </div>
        ) : (
          <span className="text-slate-400">
            Hover or tap any point along the curve to inspect temperature and rain probability.
          </span>
        )}
      </div>

      {/* Responsive SVG Line Chart */}
      <div className="mt-2 w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label={
            mode === '24h'
              ? '24-hour temperature line chart'
              : '7-day high and low temperature trend line chart'
          }
          onMouseLeave={() => setActiveIndex(null)}
        >
          <defs>
            <linearGradient id="tempAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Y-axis horizontal gridlines and labels */}
          {yTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={pad.left}
                y1={tick.y}
                x2={width - pad.right}
                y2={tick.y}
                stroke="#E2E8F0"
                strokeWidth="1"
                strokeDasharray={i === 0 ? undefined : '3 3'}
              />
              <text
                x={pad.left - 10}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[11px] font-mono tabular-nums"
              >
                {tick.value}°
              </text>
            </g>
          ))}

          {/* Shaded area under curve */}
          {areaPath && <path d={areaPath} fill="url(#tempAreaGradient)" />}

          {/* Secondary line (7-Day Low) */}
          {mode === '7d' && secondaryLinePath && (
            <path
              d={secondaryLinePath}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Primary temperature line */}
          {primaryLinePath && (
            <path
              d={primaryLinePath}
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Active crosshair vertical guide */}
          {activePoint && (
            <line
              x1={activePoint.x}
              y1={pad.top}
              x2={activePoint.x}
              y2={pad.top + plotH}
              stroke="#94A3B8"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}

          {/* Data point markers and X-axis labels */}
          {chartData.primaryPoints.map((pt, idx) => {
            const is24hTick = mode === '24h' && (idx === 0 || idx % 3 === 0 || idx === chartData.primaryPoints.length - 1);
            const showXAxisLabel = mode === '7d' || is24hTick;
            const isSelected = safeActiveIdx === idx;
            const lowPt = mode === '7d' ? chartData.secondaryPoints[idx] : null;
            const sliceWidth =
              chartData.primaryPoints.length > 1
                ? plotW / (chartData.primaryPoints.length - 1)
                : plotW;

            return (
              <g key={idx}>
                {showXAxisLabel && (
                  <text
                    x={pt.x}
                    y={height - 10}
                    textAnchor="middle"
                    className="fill-slate-500 text-[11px] font-mono tabular-nums"
                  >
                    {mode === '7d' ? (pt as { shortLabel?: string }).shortLabel : pt.label}
                  </text>
                )}

                {/* Visible dot on key intervals or hover */}
                {(mode === '7d' || isSelected || idx % 3 === 0) && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 5 : mode === '7d' ? 3.5 : 2.5}
                    fill={isSelected ? '#1D4ED8' : '#FFFFFF'}
                    stroke="#2563EB"
                    strokeWidth={isSelected ? 2.5 : 2}
                  />
                )}

                {lowPt && (
                  <circle
                    cx={lowPt.x}
                    cy={lowPt.y}
                    r={isSelected ? 4.5 : 3}
                    fill={isSelected ? '#475569' : '#FFFFFF'}
                    stroke="#64748B"
                    strokeWidth="2"
                  />
                )}

                {/* Value labels on 7-day mode or active point */}
                {(isSelected || mode === '7d') && (
                  <text
                    x={pt.x}
                    y={pt.y - 10}
                    textAnchor="middle"
                    className={`text-[11px] font-mono tabular-nums ${
                      isSelected ? 'fill-blue-700 font-semibold' : 'fill-slate-600'
                    }`}
                  >
                    {Math.round(pt.val)}°
                  </text>
                )}

                {lowPt && (isSelected || mode === '7d') && (
                  <text
                    x={lowPt.x}
                    y={lowPt.y + 16}
                    textAnchor="middle"
                    className="fill-slate-500 text-[11px] font-mono tabular-nums"
                  >
                    {Math.round(lowPt.val)}°
                  </text>
                )}

                {/* Wide invisible hit target for easy hover/tap */}
                <rect
                  x={pt.x - sliceWidth / 2}
                  y={pad.top}
                  width={sliceWidth}
                  height={plotH + 10}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
