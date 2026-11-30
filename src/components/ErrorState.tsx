import { AlertCircle, MapPinOff, RotateCcw } from 'lucide-react';

interface ErrorStateProps {
  type: 'not-found' | 'network' | 'validation';
  query: string;
  message: string;
  onSelectSuggestedCity: (city: string) => void;
  onRetry?: () => void;
}

const SUGGESTED_CITIES = ['San Francisco', 'London', 'Tokyo', 'New York', 'Dubai', 'Sydney'];

export function ErrorState({
  type,
  query,
  message,
  onSelectSuggestedCity,
  onRetry,
}: ErrorStateProps) {
  const isNotFound = type === 'not-found';
  const Icon = isNotFound ? MapPinOff : AlertCircle;

  return (
    <section
      className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 max-w-2xl mx-auto text-center"
      role="alert"
    >
      <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mx-auto">
        <Icon className="w-6 h-6" aria-hidden="true" />
      </div>

      <h2 className="text-xl font-semibold text-slate-900 mt-4">
        {isNotFound
          ? `No matching location found for "${query}"`
          : type === 'validation'
          ? 'Enter a valid city name'
          : 'Unable to load weather forecast'}
      </h2>

      <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
        {message}
      </p>

      {onRetry && type === 'network' && (
        <div className="mt-5">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Retry Request
          </button>
        </div>
      )}

      <div className="mt-7 pt-6 border-t border-slate-100">
        <p className="text-xs font-medium text-slate-500 mb-3">
          Try a major city forecast instead
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {SUGGESTED_CITIES.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => onSelectSuggestedCity(city)}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {city}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
