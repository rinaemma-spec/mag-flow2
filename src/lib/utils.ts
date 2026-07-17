import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(num: number, decimals = 2) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

export function getErrorColor(error: number) {
  const absError = Math.abs(error);
  if (absError < 2) return 'text-emerald-500';
  if (absError < 5) return 'text-amber-500';
  return 'text-rose-500';
}
