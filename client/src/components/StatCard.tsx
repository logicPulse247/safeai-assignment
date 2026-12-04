type Accent = 'blue' | 'rose' | 'emerald';

interface StatCardProps {
  label: string;
  value: string;
  detail: string;
  icon: 'requests' | 'errors' | 'cost';
  accent: Accent;
  loading: boolean;
}

const accentStyles: Record<Accent, { icon: string; badge: string; path: string }> = {
  blue: { icon: 'bg-blue-50 text-blue-600', badge: 'bg-blue-50 text-blue-700', path: 'M4 17V7m5 10V4m5 13v-6m5 6V8M2.5 19.5h19' },
  rose: { icon: 'bg-rose-50 text-rose-600', badge: 'bg-rose-50 text-rose-700', path: 'M12 9v4m0 4h.01M10.3 4.8 2.9 18a1.5 1.5 0 0 0 1.3 2.2h15.6a1.5 1.5 0 0 0 1.3-2.2l-7.4-13.2a1.9 1.9 0 0 0-3.4 0Z' },
  emerald: { icon: 'bg-emerald-50 text-emerald-600', badge: 'bg-emerald-50 text-emerald-700', path: 'M12 2v20m5-16H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6' },
};

export function StatCard({ label, value, detail, icon, accent, loading }: StatCardProps) {
  const colors = accentStyles[accent];
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.025)] transition hover:shadow-[0_8px_24px_rgba(15,23,42,0.06)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          {loading ? <div className="mt-3 h-8 w-36 animate-pulse rounded bg-slate-100" /> : <p className="mt-2.5 text-[28px] font-semibold tracking-tight text-slate-900">{value}</p>}
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${colors.icon}`}>
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={colors.path} /></svg>
        </div>
      </div>
      <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-3.5">
        <span className={`rounded-md px-2 py-1 text-[10px] font-semibold ${colors.badge}`}>{icon === 'requests' ? 'Volume' : icon === 'errors' ? 'Reliability' : 'Spend'}</span>
        <span className="text-xs text-slate-400">{detail}</span>
      </div>
    </article>
  );
}
