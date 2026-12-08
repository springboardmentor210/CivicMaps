import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number;
  trendText?: string;
  variant: 'total' | 'progress' | 'resolved';
}

export default function StatCard({ label, value, trendText, variant }: StatCardProps) {
  const styles = {
    total: {
      iconBg: 'bg-red-500',
      Icon: AlertCircle,
      trendColor: 'text-red-500',
    },
    progress: {
      iconBg: 'bg-amber-400',
      Icon: Clock,
      trendColor: 'text-amber-500',
    },
    resolved: {
      iconBg: 'bg-emerald-500',
      Icon: CheckCircle2,
      trendColor: 'text-emerald-600',
    },
  }[variant];

  const { Icon } = styles;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs px-4 py-3.5 flex items-center gap-3.5">
      <div
        className={`w-10 h-10 rounded-full ${styles.iconBg} text-white flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <Icon className="w-5 h-5" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-slate-600 truncate">{label}</p>
        <div className="flex items-baseline gap-2 mt-0.5">
          <span className="font-display font-bold text-2xl leading-none text-slate-950 tabular-nums">
            {value}
          </span>
          {trendText && (
            <span className={`font-mono-tabular text-[11px] font-semibold ${styles.trendColor}`}>
              {trendText}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
