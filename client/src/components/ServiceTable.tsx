import { useMemo, useState } from 'react';
import type { UsageRecord } from '../types/api';
import { aggregateServiceUsage, formatCurrency, formatNumber, formatPercent } from '../utils/usage';

type SortKey = 'service' | 'region' | 'requests' | 'errors' | 'errorRatePercent' | 'validCostUsd';

export function ServiceTable({ records }: { records: UsageRecord[] }) {
  const [sortKey, setSortKey] = useState<SortKey>('requests');
  const [ascending, setAscending] = useState(false);
  const data = useMemo(() => {
    const rows = aggregateServiceUsage(records);
    return rows.sort((a, b) => {
      const left = a[sortKey];
      const right = b[sortKey];
      const comparison = typeof left === 'string' && typeof right === 'string'
        ? left.localeCompare(right)
        : Number(left) - Number(right);
      return ascending ? comparison : -comparison;
    });
  }, [ascending, records, sortKey]);

  const sortBy = (key: SortKey) => {
    if (key === sortKey) setAscending((current) => !current);
    else { setSortKey(key); setAscending(key === 'service' || key === 'region'); }
  };

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.025)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
        <div><h3 className="text-sm font-semibold text-slate-900">Service performance</h3><p className="mt-1 text-xs text-slate-500">Aggregated across the selected reporting period</p></div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500">{data.length} services</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] border-collapse text-left">
          <thead className="bg-slate-50/80">
            <tr>{[
              ['service', 'Service'], ['region', 'Region'], ['requests', 'Requests'], ['errors', 'Errors'], ['errorRatePercent', 'Error rate'], ['validCostUsd', 'Valid cost'],
            ].map(([key, label]) => <th key={key} className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400"><button className="inline-flex items-center gap-1.5 hover:text-slate-700" onClick={() => sortBy(key as SortKey)}>{label}<SortGlyph active={sortKey === key} ascending={ascending} /></button></th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((row) => <tr key={row.service} className="transition hover:bg-slate-50/70">
              <td className="px-5 py-3.5"><span className="font-semibold text-slate-800">{row.service}</span>{row.service === 'Payments-API' && <span className="ml-2 rounded bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold text-amber-700">REVIEW</span>}</td>
              <td className="px-5 py-3.5 text-sm text-slate-500">{row.region}</td>
              <td className="px-5 py-3.5 text-sm font-medium tabular-nums text-slate-700">{formatNumber(row.requests)}</td>
              <td className="px-5 py-3.5 text-sm tabular-nums text-slate-600">{formatNumber(row.errors)}</td>
              <td className="px-5 py-3.5"><ErrorRate value={row.errorRatePercent} /></td>
              <td className="px-5 py-3.5 text-sm font-medium tabular-nums text-slate-700">{formatCurrency(row.validCostUsd)}</td>
            </tr>)}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap justify-between gap-2 border-t border-slate-100 px-5 py-3 text-[11px] text-slate-400 sm:px-6"><span>Exact duplicates excluded from row totals</span><span>Negative costs excluded from valid cost</span></div>
    </article>
  );
}

function ErrorRate({ value }: { value: number }) {
  const style = value >= 1 ? 'bg-rose-50 text-rose-700' : value >= 0.5 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700';
  return <span className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold tabular-nums ${style}`}>{formatPercent(value)}</span>;
}

function SortGlyph({ active, ascending }: { active: boolean; ascending: boolean }) {
  return <span className={`text-[10px] ${active ? 'text-indigo-500' : 'text-slate-300'}`}>{active ? (ascending ? '↑' : '↓') : '↕'}</span>;
}
