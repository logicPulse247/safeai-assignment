import { useEffect, useState } from 'react';

interface DashboardHeaderProps {
  service: string;
  serviceOptions: string[];
  startDate: string;
  endDate: string;
  reportingPeriod: string;
  onServiceChange: (service: string) => void;
  onApplyDates: (startDate: string, endDate: string) => void;
  onClearFilters: () => void;
  hasFilters: boolean;
}

export function DashboardHeader({
  service, serviceOptions, startDate, endDate, reportingPeriod,
  onServiceChange, onApplyDates, onClearFilters, hasFilters,
}: DashboardHeaderProps) {
  const [draftStart, setDraftStart] = useState(startDate);
  const [draftEnd, setDraftEnd] = useState(endDate);
  const [dateError, setDateError] = useState('');

  useEffect(() => { setDraftStart(startDate); setDraftEnd(endDate); }, [startDate, endDate]);

  const applyDates = () => {
    if (draftStart && draftEnd && draftStart > draftEnd) {
      setDateError('Start date must be on or before end date.');
      return;
    }
    setDateError('');
    onApplyDates(draftStart, draftEnd);
  };

  return (
    <header className="mb-7 border-b border-slate-200/80 bg-white px-4 py-5 sm:px-6 lg:px-9 lg:py-6">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400"><span>Workspace</span><span>/</span><span className="text-slate-500">Overview</span></div>
            <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">Operations Usage Dashboard</h1>
            <p className="mt-1 text-sm text-slate-500">Daily visibility into service demand, reliability, and spend.</p>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Live dataset
          </div>
        </div>

        <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>
            <span className="font-medium text-slate-700">Reporting period</span>
            <span className="hidden text-slate-300 sm:inline">·</span>
            <span>{reportingPeriod}</span>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-end">
            <label className="flex min-w-[210px] flex-col gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Service
              <span className="relative">
                <select value={service} onChange={(event) => onServiceChange(event.target.value)} className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm font-medium normal-case tracking-normal text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50">
                  <option value="">All services</option>
                  {serviceOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
                <svg className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m7 10 5 5 5-5" /></svg>
              </span>
            </label>
            <div className="flex flex-wrap items-end gap-2">
              <DateInput label="From" value={draftStart} onChange={setDraftStart} />
              <DateInput label="To" value={draftEnd} onChange={setDraftEnd} />
              <button onClick={applyDates} className="h-10 rounded-lg bg-slate-900 px-3.5 text-sm font-semibold text-white transition hover:bg-slate-700">Apply</button>
              {hasFilters && <button onClick={onClearFilters} className="h-10 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50">Reset</button>}
            </div>
          </div>
        </div>
        {dateError && <p role="alert" className="mt-2 text-xs text-rose-600">{dateError}</p>}
      </div>
    </header>
  );
}

function DateInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="flex flex-col gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
      {label}
      <input type="date" value={value} onChange={(event) => onChange(event.target.value)} className="h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium normal-case tracking-normal text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50" />
    </label>
  );
}
