import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import { getWeatherCondition } from '../utils/weatherHelpers';

interface WeatherIconProps {
  code: number;
  isDay?: number;
  className?: string;
}

export function WeatherIcon({ code, isDay = 1, className = 'w-6 h-6' }: WeatherIconProps) {
  const { category } = getWeatherCondition(code);

  switch (category) {
    case 'clear':
      return isDay === 0 ? (
        <Moon className={`${className} text-indigo-500`} aria-hidden="true" />
      ) : (
        <Sun className={`${className} text-amber-500`} aria-hidden="true" />
      );
    case 'partly-cloudy':
      return isDay === 0 ? (
        <CloudMoon className={`${className} text-slate-600`} aria-hidden="true" />
      ) : (
        <CloudSun className={`${className} text-amber-500`} aria-hidden="true" />
      );
    case 'cloudy':
      return <Cloud className={`${className} text-slate-500`} aria-hidden="true" />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-500`} aria-hidden="true" />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-sky-600`} aria-hidden="true" />;
    case 'rain':
      return <CloudRain className={`${className} text-blue-600`} aria-hidden="true" />;
    case 'snow':
      return <CloudSnow className={`${className} text-sky-500`} aria-hidden="true" />;
    case 'thunderstorm':
      return <CloudLightning className={`${className} text-amber-600`} aria-hidden="true" />;
  }
}
