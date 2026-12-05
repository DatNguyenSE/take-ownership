import type { CategoryId } from '../types';

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'vo-tri', label: 'Objects' },
  { id: 'thien-nhien', label: 'Nature' },
  { id: 'van-phong', label: 'Office' },
  { id: 'do-an', label: 'Food' },
];

export const CATEGORY_STYLE: Record<CategoryId, string> = {
  'vo-tri': 'bg-sea-soft text-sea-ink',
  'thien-nhien': 'bg-marigold-soft text-marigold-ink',
  'van-phong': 'bg-coral-soft text-coral-ink',
  'do-an': 'bg-cerulean-soft text-cerulean-ink',
};

export function coins(n: number): string {
  return `${n} ShareCoin`;
}

export function votesLabel(n: number): string {
  if (n === 0) return 'No votes yet';
  return n === 1 ? '1 vote' : `${n} votes`;
}

/** Gold, silver and bronze for ranks 1 to 3. */
export const MEDAL_STYLE: Record<number, string> = {
  1: 'bg-marigold text-midnight',
  2: 'bg-mist text-midnight',
  3: 'bg-coral text-midnight',
};

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
}
