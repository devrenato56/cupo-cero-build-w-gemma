import React from 'react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  onClick,
  type = 'button'
}) {
  const baseStyles = 'inline-flex items-center justify-center font-bold rounded-xl transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-[#0B1E52] hover:bg-[#07143B] text-white shadow-2xs',
    secondary: 'bg-white hover:bg-[#EDF4FC] text-[#0B1E52] border border-[#D8E1EE]',
    outline: 'bg-[#EDF4FC] hover:bg-[#DCE8F7] text-[#123B7A] border border-[#DCE8F7]',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-2xs'
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5',
    md: 'text-xs px-4 py-2.5',
    lg: 'text-sm px-5 py-3'
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
}
