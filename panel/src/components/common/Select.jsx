import React from 'react';

export function Select({ label, options = [], value, onChange, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-xs font-semibold text-slate-600">{label}</label>}
      <select
        value={value}
        onChange={onChange}
        className={`bg-slate-50 border border-slate-200 text-slate-800 text-sm font-semibold rounded-md px-3 py-1.5 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 cursor-pointer ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
