import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import type { User } from '@/types'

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

// ─── Initials from name string (firstName lastName) ──────────────────────────
// Gardé pour compatibilité ascendante avec les composants qui passent des strings
export function initials(firstName: string, lastName: string): string {
  const f = firstName?.[0] ?? ''
  const l = lastName?.[0] ?? ''
  return `${f}${l}`.toUpperCase() || '??'
}

// ─── Initials depuis un objet User (adapté au modèle backend) ────────────────
/**
 * Le modèle User du backend n'a pas firstName/lastName directement.
 * On utilise teacher_name ou student_name selon le rôle.
 */
export function userInitials(user: User): string {
  const name = user.teacher_name ?? user.student_name ?? user.email
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  }
  return name.slice(0, 2).toUpperCase()
}

/**
 * Nom d'affichage complet d'un User.
 */
export function userDisplayName(user: User): string {
  return user.teacher_name ?? user.student_name ?? user.email
}

/**
 * Prénom + Nom séparés pour un User (best-effort depuis teacher_name/student_name).
 * Retourne {first, last} en splittant sur le premier espace.
 */
export function userNameParts(user: User): { first: string; last: string } {
  const full = user.teacher_name ?? user.student_name ?? user.email
  const spaceIdx = full.indexOf(' ')
  if (spaceIdx === -1) return { first: full, last: '' }
  return {
    first: full.slice(0, spaceIdx),
    last: full.slice(spaceIdx + 1),
  }
}

// ─── Score global depuis string DecimalField Django ───────────────────────────
/**
 * Le backend retourne global_score en string (DecimalField DRF).
 * Cette fonction le convertit proprement en nombre.
 */
export function parseScore(scoreStr: string | number): number {
  const n = typeof scoreStr === 'string' ? parseFloat(scoreStr) : scoreStr
  return isNaN(n) ? 0 : n
}

/**
 * Formate un score DRF (string) en note /5.
 * global_score backend = 0–100 (pourcentage pondéré), on le ramène sur 5.
 */
export function formatScoreOn5(globalScore: string | number): string {
  const pctVal = parseScore(globalScore)
  const on5 = (pctVal / 100) * 5
  return on5.toFixed(1)
}