import type {
  PlanningRecommendation,
  TemperatureUnit,
  WeatherData,
} from '../types/weather';

export type WeatherCategory =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunderstorm';

export interface WeatherConditionMeta {
  label: string;
  category: WeatherCategory;
  isWet: boolean;
  isSevere: boolean;
}

export function getWeatherCondition(code: number): WeatherConditionMeta {
  switch (code) {
    case 0:
      return { label: 'Clear Sky', category: 'clear', isWet: false, isSevere: false };
    case 1:
      return { label: 'Mainly Clear', category: 'clear', isWet: false, isSevere: false };
    case 2:
      return { label: 'Partly Cloudy', category: 'partly-cloudy', isWet: false, isSevere: false };
    case 3:
      return { label: 'Overcast', category: 'cloudy', isWet: false, isSevere: false };
    case 45:
    case 48:
      return { label: 'Fog', category: 'fog', isWet: false, isSevere: false };
    case 51:
      return { label: 'Light Drizzle', category: 'drizzle', isWet: true, isSevere: false };
    case 53:
      return { label: 'Moderate Drizzle', category: 'drizzle', isWet: true, isSevere: false };
    case 55:
      return { label: 'Dense Drizzle', category: 'drizzle', isWet: true, isSevere: false };
    case 56:
    case 57:
      return { label: 'Freezing Drizzle', category: 'drizzle', isWet: true, isSevere: true };
    case 61:
      return { label: 'Light Rain', category: 'rain', isWet: true, isSevere: false };
    case 63:
      return { label: 'Moderate Rain', category: 'rain', isWet: true, isSevere: false };
    case 65:
      return { label: 'Heavy Rain', category: 'rain', isWet: true, isSevere: true };
    case 66:
    case 67:
      return { label: 'Freezing Rain', category: 'rain', isWet: true, isSevere: true };
    case 71:
      return { label: 'Light Snow', category: 'snow', isWet: true, isSevere: false };
    case 73:
      return { label: 'Moderate Snow', category: 'snow', isWet: true, isSevere: false };
    case 75:
      return { label: 'Heavy Snow', category: 'snow', isWet: true, isSevere: true };
    case 77:
      return { label: 'Snow Grains', category: 'snow', isWet: true, isSevere: false };
    case 80:
      return { label: 'Light Showers', category: 'rain', isWet: true, isSevere: false };
    case 81:
      return { label: 'Moderate Showers', category: 'rain', isWet: true, isSevere: false };
    case 82:
      return { label: 'Violent Showers', category: 'rain', isWet: true, isSevere: true };
    case 85:
    case 86:
      return { label: 'Snow Showers', category: 'snow', isWet: true, isSevere: true };
    case 95:
      return { label: 'Thunderstorm', category: 'thunderstorm', isWet: true, isSevere: true };
    case 96:
    case 99:
      return { label: 'Thunderstorm & Hail', category: 'thunderstorm', isWet: true, isSevere: true };
    default:
      return { label: 'Variable Conditions', category: 'partly-cloudy', isWet: false, isSevere: false };
  }
}

export function convertTemp(celsius: number, unit: TemperatureUnit): number {
  if (unit === 'F') {
    return (celsius * 9) / 5 + 32;
  }
  return celsius;
}

export function formatTemp(celsius: number, unit: TemperatureUnit, decimals = 0): string {
  const val = convertTemp(celsius, unit);
  return `${val.toFixed(decimals)}°${unit}`;
}

export function formatTempShort(celsius: number, unit: TemperatureUnit): string {
  const val = Math.round(convertTemp(celsius, unit));
  return `${val}°`;
}

export function formatWindSpeed(kmh: number, unit: TemperatureUnit): string {
  if (unit === 'F') {
    const mph = kmh * 0.621371;
    return `${Math.round(mph)} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function formatWindDirection(degrees: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round((((degrees % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

export function formatCoords(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`;
}

export function formatDayLabel(dateStr: string, index: number): { day: string; shortDate: string } {
  if (index === 0) {
    const date = new Date(`${dateStr}T12:00:00`);
    const shortDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return { day: 'Today', shortDate };
  }
  const date = new Date(`${dateStr}T12:00:00`);
  return {
    day: date.toLocaleDateString('en-US', { weekday: 'short' }),
    shortDate: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  };
}

export function formatHourlyTime(isoLocal: string): string {
  const timePart = isoLocal.split('T')[1] ?? '00:00';
  const [hourStr] = timePart.split(':');
  const hour = Number(hourStr);
  if (Number.isNaN(hour)) return timePart;
  if (hour === 0) return '12 AM';
  if (hour === 12) return '12 PM';
  return hour > 12 ? `${hour - 12} PM` : `${hour} AM`;
}

export function formatSunTime(isoLocal: string): string {
  const timePart = isoLocal.split('T')[1] ?? '';
  if (!timePart) return '—';
  const [hStr, mStr] = timePart.split(':');
  const hour = Number(hStr);
  const minute = mStr ?? '00';
  if (Number.isNaN(hour)) return timePart;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${minute} ${suffix}`;
}

export function computePlanningRecommendations(
  weather: WeatherData,
  unit: TemperatureUnit
): PlanningRecommendation[] {
  const { current, hourly, daily } = weather;
  const today = daily[0];
  const currentMeta = getWeatherCondition(current.weather_code);

  // Next 24h hourly window starting from current time
  const currentHourPrefix = current.time.slice(0, 13);
  const startIdx = Math.max(
    0,
    hourly.findIndex((h) => h.time.slice(0, 13) >= currentHourPrefix)
  );
  const next12Hours = hourly.slice(startIdx, startIdx + 12);
  const next12hMaxRainProb = next12Hours.reduce(
    (max, h) => Math.max(max, h.precipitation_probability),
    0
  );

  const todayRainProb = Math.max(
    today?.precipitation_probability_max ?? 0,
    next12hMaxRainProb
  );
  const todayRainSum = today?.precipitation_sum ?? 0;
  const isSnow = currentMeta.category === 'snow';
  const needsUmbrella =
    (!isSnow && currentMeta.isWet) ||
    current.precipitation > 0 ||
    todayRainProb >= 40 ||
    todayRainSum >= 1.0;

  let umbrellaRec: PlanningRecommendation;
  if (needsUmbrella) {
    umbrellaRec = {
      id: 'umbrella',
      title: 'Carry Umbrella',
      statusLabel: 'Recommended',
      tone: 'advisory',
      headline:
        current.precipitation > 0 || (currentMeta.isWet && !isSnow)
          ? 'Active precipitation in area'
          : 'High chance of rain today',
      description:
        current.precipitation > 0
          ? `${currentMeta.label} observed now with ${todayRainSum.toFixed(1)} mm total expected today.`
          : `Rain probability reaches ${todayRainProb}% over the next 12 hours (${todayRainSum.toFixed(1)} mm forecast).`,
      metricSummary: `Rain Prob ${todayRainProb}% · Total ${todayRainSum.toFixed(1)} mm`,
    };
  } else if (todayRainProb >= 20) {
    umbrellaRec = {
      id: 'umbrella',
      title: 'Carry Umbrella',
      statusLabel: 'Optional Backup',
      tone: 'nominal',
      headline: 'Low shower risk today',
      description: `Mostly dry skies with a slight ${todayRainProb}% chance of passing showers.`,
      metricSummary: `Rain Prob ${todayRainProb}% · Total ${todayRainSum.toFixed(1)} mm`,
    };
  } else {
    umbrellaRec = {
      id: 'umbrella',
      title: 'Carry Umbrella',
      statusLabel: 'Not Needed',
      tone: 'nominal',
      headline: 'Dry conditions expected',
      description: `Minimal precipitation expected today (${todayRainProb}% peak chance).`,
      metricSummary: `Rain Prob ${todayRainProb}% · Total ${todayRainSum.toFixed(1)} mm`,
    };
  }

  // 2. Good for Outdoor Activities
  const tempC = current.temperature_2m;
  const windKmh = current.wind_speed_10m;
  const comfortableTemp = tempC >= 12 && tempC <= 28;
  const tolerableTemp = tempC >= 5 && tempC <= 32;
  const lowWind = windKmh < 28;
  const dryEnough = !currentMeta.isWet && todayRainProb < 35;

  let outdoorRec: PlanningRecommendation;
  if (!currentMeta.isSevere && comfortableTemp && lowWind && dryEnough) {
    outdoorRec = {
      id: 'outdoor',
      title: 'Good for Outdoor Activities',
      statusLabel: 'Ideal Conditions',
      tone: 'nominal',
      headline: 'Favorable for outdoor plans',
      description: `Comfortable ${formatTemp(tempC, unit)} air temperature, ${currentMeta.label.toLowerCase()}, and light ${formatWindSpeed(windKmh, unit)} winds.`,
      metricSummary: `${formatTemp(tempC, unit)} · Wind ${formatWindSpeed(windKmh, unit)} · UV ${Math.round(today?.uv_index_max ?? 0)}`,
    };
  } else if (!currentMeta.isSevere && tolerableTemp && windKmh < 40 && todayRainProb < 60) {
    const reasons: string[] = [];
    if (!comfortableTemp) {
      reasons.push(tempC < 12 ? 'cool temperatures' : 'warm afternoon heat');
    }
    if (todayRainProb >= 35 || currentMeta.isWet) {
      reasons.push('possible showers');
    }
    if (windKmh >= 28) {
      reasons.push('breezy gusts');
    }
    outdoorRec = {
      id: 'outdoor',
      title: 'Good for Outdoor Activities',
      statusLabel: 'Fair with Caution',
      tone: 'advisory',
      headline: 'Manageable with preparation',
      description: `Plan around ${reasons.join(' and ') || 'shifting conditions'} before heading out.`,
      metricSummary: `${formatTemp(tempC, unit)} · Wind ${formatWindSpeed(windKmh, unit)} · Rain ${todayRainProb}%`,
    };
  } else {
    outdoorRec = {
      id: 'outdoor',
      title: 'Good for Outdoor Activities',
      statusLabel: 'Indoor Preferred',
      tone: 'alert',
      headline: 'Challenging outdoor weather',
      description: `${currentMeta.label} at ${formatTemp(tempC, unit)} with ${formatWindSpeed(windKmh, unit)} wind makes indoor activities more comfortable.`,
      metricSummary: `${formatTemp(tempC, unit)} · Wind ${formatWindSpeed(windKmh, unit)} · Rain ${todayRainProb}%`,
    };
  }

  // 3. High Temperature Alert
  const peakMaxC = Math.max(current.temperature_2m, today?.temperature_2m_max ?? current.temperature_2m);
  const feelsLikeC = current.apparent_temperature;
  const uvMax = today?.uv_index_max ?? 0;

  let heatRec: PlanningRecommendation;
  if (peakMaxC >= 32 || current.temperature_2m >= 30 || feelsLikeC >= 32) {
    heatRec = {
      id: 'heat',
      title: 'High Temperature Alert',
      statusLabel: 'Heat Alert Active',
      tone: 'alert',
      headline: `Peak reaches ${formatTemp(peakMaxC, unit)}`,
      description: `Elevated heat stress risk (feels like ${formatTemp(feelsLikeC, unit)}). Hydrate frequently and limit midday sun exposure.`,
      metricSummary: `High ${formatTemp(peakMaxC, unit)} · Feels ${formatTemp(feelsLikeC, unit)} · UV ${Math.round(uvMax)}`,
    };
  } else if (peakMaxC >= 27 || feelsLikeC >= 27) {
    heatRec = {
      id: 'heat',
      title: 'High Temperature Alert',
      statusLabel: 'Warm Advisory',
      tone: 'advisory',
      headline: `Warm daytime high of ${formatTemp(peakMaxC, unit)}`,
      description: `Temperatures approach warm thresholds during peak afternoon hours. Carry water and wear sun protection.`,
      metricSummary: `High ${formatTemp(peakMaxC, unit)} · Feels ${formatTemp(feelsLikeC, unit)} · UV ${Math.round(uvMax)}`,
    };
  } else {
    heatRec = {
      id: 'heat',
      title: 'High Temperature Alert',
      statusLabel: 'Normal Range',
      tone: 'nominal',
      headline: 'No heat alert triggered',
      description: `Daytime peak stays at ${formatTemp(peakMaxC, unit)} with low thermal stress risk.`,
      metricSummary: `High ${formatTemp(peakMaxC, unit)} · Feels ${formatTemp(feelsLikeC, unit)} · UV ${Math.round(uvMax)}`,
    };
  }

  return [umbrellaRec, outdoorRec, heatRec];
}
