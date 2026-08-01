import React from 'react';

export function StatCard({ title, icon: Icon, value, badgeText, badgeVariant = 'danger', subtext, children, className = '' }) {
  return (
    <div className={`bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col gap-2 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          {Icon && <Icon className="w-4.5 h-4.5 text-slate-500" />}
          <span>{title}</span>
        </div>
        {badgeText && (
          <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${badgeVariant === 'danger' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
            {badgeText}
          </span>
        )}
      </div>

      {value && <div className="text-2xl font-extrabold text-[#0a113a] tracking-tight">{value}</div>}
      
      {subtext && <p className="text-xs text-slate-400 font-medium">{subtext}</p>}

      {children}
    </div>
  );
}
