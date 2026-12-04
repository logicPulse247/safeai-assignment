import type { DataQualityWarning } from '../types/api';
import { formatAxisDate, warningTitle } from '../utils/usage';

const tones: Record<DataQualityWarning['code'], { badge: string; icon: string }> = {
  NEGATIVE_COST: { badge: 'bg-rose-50 text-rose-700', icon: '−' },
  EXACT_DUPLICATE: { badge: 'bg-amber-50 text-amber-700', icon: '↻' },
  SERVICE_NAME_CASE_MISMATCH: { badge: 'bg-violet-50 text-violet-700', icon: 'Aa' },
  MISSING_SERVICE_RECORD: { badge: 'bg-orange-50 text-orange-700', icon: '!' },
};

export function DataQualityPanel({ warnings }: { warnings: DataQualityWarning[] }) {
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.025)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
        <div><div className="flex items-center gap-2"><h3 className="text-sm font-semibold text-slate-900">Data quality</h3><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">{warnings.length}</span></div><p className="mt-1 text-xs text-slate-500">Verified issues found in the source data for this view</p></div>
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z" /><path d="m9 12 2 2 4-4" /></svg> Source validation</div>
      </div>
      {warnings.length === 0 ? (
        <div className="px-6 py-10 text-center"><span className="mx-auto mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">✓</span><p className="text-sm font-medium text-slate-700">No data quality warnings for this selection</p></div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {warnings.map((warning, index) => {
            const tone = tones[warning.code];
            return <li key={`${warning.code}-${warning.date ?? 'all'}-${index}`} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:px-6">
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${tone.badge}`}>{tone.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><p className="text-sm font-semibold text-slate-800">{warningTitle(warning.code)}</p>{warning.service && <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">{warning.service}</span>}</div>
                <p className="mt-1 text-xs leading-5 text-slate-500">{warning.message}</p>
              </div>
              <div className="shrink-0 text-xs text-slate-400">{warning.date ? formatAxisDate(warning.date) : 'Source data'}</div>
            </li>;
          })}
        </ul>
      )}
    </article>
  );
}
