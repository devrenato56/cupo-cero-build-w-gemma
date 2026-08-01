/**
 * Helper simple y ligero para concatenar clases condicionales de Tailwind CSS.
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
