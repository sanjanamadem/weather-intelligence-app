import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Info,
  ThermometerSun,
  Umbrella,
} from 'lucide-react';
import type { PlanningRecommendation, RecommendationTone } from '../types/weather';

interface PlanningCardsProps {
  recommendations: PlanningRecommendation[];
}

function getCardIcon(id: PlanningRecommendation['id']) {
  switch (id) {
    case 'umbrella':
      return Umbrella;
    case 'outdoor':
      return Compass;
    case 'heat':
      return ThermometerSun;
  }
}

function getToneStyle(tone: RecommendationTone) {
  switch (tone) {
    case 'nominal':
      return {
        border: 'border-slate-200',
        statusColor: 'text-emerald-700',
        iconBg: 'bg-emerald-50 text-emerald-700',
        StatusIcon: CheckCircle2,
      };
    case 'advisory':
      return {
        border: 'border-amber-200',
        statusColor: 'text-amber-700',
        iconBg: 'bg-amber-50 text-amber-700',
        StatusIcon: Info,
      };
    case 'alert':
      return {
        border: 'border-red-200',
        statusColor: 'text-red-700',
        iconBg: 'bg-red-50 text-red-700',
        StatusIcon: AlertTriangle,
      };
  }
}

export function PlanningCards({ recommendations }: PlanningCardsProps) {
  return (
    <section id="planning" aria-label="Daily planning recommendations">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
          Planning Recommendations
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Actionable daily guidance derived from live precipitation, wind, and thermal forecasts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {recommendations.map((rec) => {
          const TopicIcon = getCardIcon(rec.id);
          const { border, statusColor, iconBg, StatusIcon } = getToneStyle(rec.tone);

          return (
            <article
              key={rec.id}
              className={`bg-white border ${border} rounded-xl p-5 flex flex-col justify-between gap-4`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
                    <TopicIcon className="w-5 h-5" aria-hidden="true" />
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusColor}`}
                  >
                    <StatusIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {rec.statusLabel}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-slate-900 mt-4">
                  {rec.title}
                </h3>
                <p className="text-sm font-medium text-slate-800 mt-1">
                  {rec.headline}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed mt-1.5">
                  {rec.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs font-mono text-slate-500 tabular-nums">
                {rec.metricSummary}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
