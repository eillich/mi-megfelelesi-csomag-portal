import { Timestamp } from 'firebase/firestore';

export function formatDateHu(
  value: Timestamp | Date | string | null | undefined
): string {
  if (!value) return '—';
  let date: Date;
  if (value instanceof Timestamp) {
    date = value.toDate();
  } else if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return '—';
    return trimmed;
  } else {
    return '—';
  }

  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}.`;
}

export function getDefaultReviewDate(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return formatDateHu(d);
}

export function formatScoreHu(score: number): string {
  return score.toFixed(2).replace('.', ',');
}

export function getCompanyInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'ÜI';
}
