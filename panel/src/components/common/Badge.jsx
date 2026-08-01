import React from 'react';

export function Badge({ children, variant = 'primary', className = '' }) {
  const variants = {
    primary: 'bg-[#EDF4FC] text-[#123B7A] border border-[#DCE8F7]',
    secondary: 'bg-slate-100 text-slate-700 border border-slate-200',
    success: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200',
    danger: 'bg-rose-50 text-rose-800 border border-rose-200'
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-bold uppercase tracking-wide ${variants[variant] || variants.primary} ${className}`}>
      {children}
    </span>
  );
}
