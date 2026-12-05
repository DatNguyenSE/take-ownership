import clsx from 'clsx';
import { seatsLabel, TRACK_STYLE } from '../lib/labels';
import type { Track } from '../types';

export function TrackBadge({ track }: { track: Track }) {
  return (
    <span className={clsx('inline-flex rounded-full px-3 py-1 text-xs font-semibold', TRACK_STYLE[track])}>
      {track}
    </span>
  );
}

export function TimeRange({ start, end }: { start: string; end: string }) {
  return (
    <span className="font-mono text-sm font-medium tabular-nums">
      {start}–{end}
    </span>
  );
}

export function SeatsLeft({ seatsLeft }: { seatsLeft: number }) {
  return (
    <span
      className={clsx(
        'inline-flex rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap',
        seatsLeft <= 0
          ? 'bg-raspberry text-white'
          : seatsLeft <= 3
            ? 'bg-marigold-soft text-marigold-ink'
            : 'bg-sea-soft text-sea-ink',
      )}
    >
      {seatsLabel(seatsLeft)}
    </span>
  );
}
