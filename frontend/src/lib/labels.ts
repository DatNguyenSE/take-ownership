import type { CategoryId } from '../types';

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'vo-tri', label: 'Vô tri' },
  { id: 'thien-nhien', label: 'Thiên nhiên' },
  { id: 'van-phong', label: 'Văn phòng' },
  { id: 'do-an', label: 'Đồ ăn' },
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

export function soldLabel(n: number): string {
  return n === 0 ? 'Chưa có lượt mua' : `${n} lượt mua`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('vi-VN');
}
