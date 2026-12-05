import type { Status, Track } from '../types';

export const TRACK_STYLE: Record<Track, string> = {
  Keynote: 'bg-sea-soft text-sea-ink',
  Workshop: 'bg-marigold-soft text-marigold-ink',
  Build: 'bg-coral-soft text-coral-ink',
  Networking: 'bg-cerulean-soft text-cerulean-ink',
};

export const STATUS_LABEL: Record<Status, string> = {
  Registered: 'Đã đăng ký',
  'Checked in': 'Đã check-in',
  Cancelled: 'Đã hủy',
};

export function seatsLabel(seatsLeft: number): string {
  return seatsLeft <= 0 ? 'Hết chỗ' : `Còn ${seatsLeft} chỗ`;
}
