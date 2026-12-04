const navigation = [
  { label: 'Overview', href: '#overview', icon: 'grid' },
  { label: 'Services', href: '#services', icon: 'layers' },
  { label: 'Data quality', href: '#data-quality', icon: 'shield' },
];

export function Sidebar() {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col border-r border-slate-200/80 bg-white lg:flex">
        <Brand />
        <div className="px-4 pt-8">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Workspace</p>
          <nav className="space-y-1" aria-label="Primary navigation">
            {navigation.map((item, index) => <NavigationLink key={item.label} {...item} active={index === 0} />)}
          </nav>
        </div>
        <div className="mt-auto border-t border-slate-100 p-5">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 text-xs font-bold text-white">OD</div>
            <div className="min-w-0"><p className="truncate text-xs font-semibold text-slate-800">Operations team</p><p className="mt-0.5 text-[11px] text-slate-500">Usage workspace</p></div>
            <svg className="ml-auto h-4 w-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m8 10 4 4 4-4" /></svg>
          </div>
        </div>
      </aside>

      <div className="border-b border-slate-200 bg-white lg:hidden">
        <div className="flex h-16 items-center px-4 sm:px-6"><Brand compact /></div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3" aria-label="Primary navigation">
          {navigation.map((item, index) => <NavigationLink key={item.label} {...item} active={index === 0} compact />)}
        </nav>
      </div>
    </>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex items-center gap-3 px-6 ${compact ? '' : 'h-[76px] border-b border-slate-100'}`}>
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 shadow-md shadow-indigo-200">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 17V7m5 10V4m5 13v-6m5 6V8" /><path d="M2.5 19.5h19" /></svg>
      </div>
      <div><p className="text-sm font-bold tracking-tight text-slate-900">Opsboard</p><p className="text-[11px] text-slate-500">Service operations</p></div>
    </div>
  );
}

function NavigationLink({ label, href, icon, active, compact = false }: { label: string; href: string; icon: string; active: boolean; compact?: boolean }) {
  const paths: Record<string, string> = {
    grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    layers: 'm12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
    shield: 'M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z M9 12l2 2 4-4',
  };
  return (
    <a href={href} className={`flex shrink-0 items-center gap-3 rounded-lg text-[13px] font-medium transition-colors ${compact ? 'px-3 py-2' : 'px-3 py-2.5'} ${active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
      <svg className="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[icon]} /></svg>
      {label}
      {active && !compact && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-600" />}
    </a>
  );
}
