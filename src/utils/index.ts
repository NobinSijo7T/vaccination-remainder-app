// ──────────────────────────────────────────
// Utility Functions
// ──────────────────────────────────────────
import { differenceInDays, differenceInMonths, differenceInYears, format, formatDistance } from 'date-fns';
import { VaccineStatus } from '../types';
import { Colors } from '../theme';

/**
 * Format a date string for display.
 */
export function formatDate(dateString: string | null | undefined, pattern = 'dd MMM yyyy'): string {
  if (!dateString) return '—';
  try {
    return format(new Date(dateString), pattern);
  } catch {
    return dateString;
  }
}

/**
 * Format a date relative to now.
 */
export function formatRelativeDate(dateString: string): string {
  try {
    return formatDistance(new Date(dateString), new Date(), { addSuffix: true });
  } catch {
    return dateString;
  }
}

/**
 * Calculate age from date of birth.
 */
export function calculateAge(dob: string): { years: number; months: number; label: string } {
  const birth = new Date(dob);
  const now = new Date();
  const years = differenceInYears(now, birth);
  const months = differenceInMonths(now, birth);

  let label: string;
  if (months < 1) {
    const days = differenceInDays(now, birth);
    label = days === 0 ? 'Newborn' : `${days} day${days > 1 ? 's' : ''}`;
  } else if (months < 12) {
    label = `${months} month${months > 1 ? 's' : ''}`;
  } else if (months < 24) {
    const rem = months - 12;
    label = `1 year${rem > 0 ? ` ${rem}m` : ''}`;
  } else {
    const remMonths = months % 12;
    label = `${years} year${years > 1 ? 's' : ''}${remMonths > 0 ? ` ${remMonths}m` : ''}`;
  }
  return { years, months, label };
}

/**
 * Days until a date / days past a date.
 */
export function daysUntil(dateString: string): number {
  const target = new Date(dateString);
  target.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return differenceInDays(target, today);
}

/**
 * Get color for vaccine status.
 */
export function getStatusColor(status: VaccineStatus): string {
  switch (status) {
    case 'completed': return Colors.completed;
    case 'missed': return Colors.missed;
    case 'pending': return Colors.pending;
    default: return Colors.gray400;
  }
}

/**
 * Get label for vaccine status.
 */
export function getStatusLabel(status: VaccineStatus): string {
  switch (status) {
    case 'completed': return 'Completed';
    case 'missed': return 'Missed';
    case 'pending': return 'Upcoming';
    default: return status;
  }
}

/**
 * Compute due date status hint text.
 */
export function getDueDateLabel(dueDate: string, status: VaccineStatus): string {
  if (status === 'completed') return 'Completed';
  const days = daysUntil(dueDate);
  if (days < 0) return `Overdue by ${Math.abs(days)} day${Math.abs(days) > 1 ? 's' : ''}`;
  if (days === 0) return 'Due Today';
  if (days === 1) return 'Due Tomorrow';
  return `Due in ${days} days`;
}

/**
 * Compute vaccination progress percentage.
 */
export function calcProgress(completed: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}

/**
 * Format phone number for display.
 */
export function formatPhone(phone: string | null): string {
  if (!phone) return '—';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 5)}-${cleaned.slice(5)}`;
  }
  return phone;
}

/**
 * Get initials from a name.
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() ?? '')
    .join('');
}

/**
 * Validate an email address.
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Validate a phone number (10 digits).
 */
export function isValidPhone(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone.replace(/\D/g, ''));
}

/**
 * Group vaccinations by category label.
 */
export function groupVaccinationsByCategory<T extends { vaccine?: { category?: string } }>(
  vaccinations: T[]
): Record<string, T[]> {
  return vaccinations.reduce<Record<string, T[]>>((acc, v) => {
    const cat = v.vaccine?.category ?? 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(v);
    return acc;
  }, {});
}

/**
 * Truncate a long text.
 */
export function truncate(text: string, maxLength = 100): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '…';
}
