import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'

// ─── Tailwind class merger ────────────────────────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ─── Date formatting (fr-FR) ─────────────────────────────────────────────────
export function fmtDate(dateStr: string, fmt = 'dd/MM/yyyy') {
  return format(parseISO(dateStr), fmt, { locale: fr })
}

export function fmtDateTime(dateStr: string) {
  return format(parseISO(dateStr), 'dd/MM/yyyy HH:mm', { locale: fr })
}

// ─── Score color helper ───────────────────────────────────────────────────────
export function scoreColor(score: number): string {
  if (score >= 4.2) return 'text-green-700'
  if (score >= 3.6) return 'text-blue-700'
  if (score >= 3.0) return 'text-yellow-700'
  return 'text-red-700'
}

export function scoreBgColor(score: number): string {
  if (score >= 4.2) return 'bg-green-50'
  if (score >= 3.6) return 'bg-blue-50'
  if (score >= 3.0) return 'bg-yellow-50'
  return 'bg-red-50'
}

export function scoreHex(score: number): string {
  if (score >= 4.2) return '#1a8a57'
  if (score >= 3.6) return '#1a5f9e'
  if (score >= 3.0) return '#d68910'
  return '#c0392b'
}

// ─── Progress percentage ─────────────────────────────────────────────────────
export function pct(value: number, total: number): number {
  if (!total) return 0
  return Math.round((value / total) * 100)
}

// ─── Truncate text ───────────────────────────────────────────────────────────
export function truncate(str: string, maxLen = 80): string {
  return str.length > maxLen ? str.slice(0, maxLen) + '…' : str
}

// ─── Initials from name ──────────────────────────────────────────────────────
export function initials(firstName: string, lastName: string): string {
  return `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase()
}
