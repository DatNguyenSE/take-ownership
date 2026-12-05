import { clsx } from 'clsx';
import { BatteryFull, BatteryLow, BatteryMedium, CheckCircle2, ImageOff, Info, Minus, Plus, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

import { imageUrl } from '../api';
import { GRADE_LABEL, GRADE_SHORT, STATUS_LABEL } from '../lib/labels';
import { formatVnd } from '../lib/money';
import type { Grade, OrderStatus } from '../types';

export function Money({ value, className }: { value: number; className?: string }) {
  const [amount, symbol] = formatVnd(value).split(' ');
  return (
    <span className={clsx('money', className)}>
      {amount} <span className="font-sans font-medium">{symbol}</span>
    </span>
  );
}

export const GRADE_STYLE: Record<Grade, { badge: string; soft: string; dot: string }> = {
  A: { badge: 'bg-sea text-midnight', soft: 'bg-sea-soft', dot: 'bg-sea' },
  B: { badge: 'bg-marigold text-midnight', soft: 'bg-marigold-soft', dot: 'bg-marigold' },
  C: { badge: 'bg-coral text-midnight', soft: 'bg-coral-soft', dot: 'bg-coral' },
  Parts: { badge: 'bg-raspberry text-white', soft: 'bg-raspberry-soft', dot: 'bg-raspberry' },
};

export function GradeBadge({ grade, full = false, className }: { grade: Grade; full?: boolean; className?: string }) {
  return (
    <span
      className={clsx(
        'inline-flex h-6.5 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap',
        GRADE_STYLE[grade].badge,
        className,
      )}
      title={`Hạng ${GRADE_SHORT[grade]}: ${GRADE_LABEL[grade]}`}
    >
      {grade === 'Parts' ? (
        <span>{full ? GRADE_LABEL.Parts : GRADE_SHORT.Parts}</span>
      ) : (
        <>
          <b className="font-mono font-semibold">{GRADE_SHORT[grade]}</b>
          {full && <span>{GRADE_LABEL[grade]}</span>}
        </>
      )}
    </span>
  );
}

type Tone = 'good' | 'fair' | 'low';
const BATTERY_TONE: Record<Tone, { text: string; bar: string }> = {
  good: { text: 'text-sea-ink', bar: 'bg-sea' },
  fair: { text: 'text-marigold-ink', bar: 'bg-marigold' },
  low: { text: 'text-coral-ink', bar: 'bg-coral' },
};

export function batteryTone(value: number): Tone {
  if (value >= 85) return 'good';
  if (value >= 70) return 'fair';
  return 'low';
}

/** Battery as a number, with an optional bar. Accessories render nothing. */
export function Battery({ value, bar = false, className }: { value: number | null; bar?: boolean; className?: string }) {
  if (value === null) return null;
  const tone = batteryTone(value);
  const Icon = tone === 'good' ? BatteryFull : tone === 'fair' ? BatteryMedium : BatteryLow;
  return (
    <span className={clsx('grid gap-2 text-sm', bar && 'w-full', className)}>
      <span className={clsx('inline-flex items-center gap-1.5 font-semibold', BATTERY_TONE[tone].text)}>
        <Icon size={16} aria-hidden="true" />
        <span className="font-mono">{value}%</span>
        {bar && <span className="font-medium text-ink-soft">sức khỏe pin</span>}
      </span>
      {bar && (
        <span
          className="block h-2.5 overflow-hidden rounded-full bg-sunk"
          role="meter"
          aria-label="Sức khỏe pin"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={value}
        >
          <span className={clsx('block h-full rounded-full', BATTERY_TONE[tone].bar)} style={{ width: `${value}%` }} />
        </span>
      )}
    </span>
  );
}

export function ProductImage({
  image,
  alt,
  className,
  fit = 'cover',
  dim = false,
}: {
  image: string | null;
  alt: string;
  className?: string;
  fit?: 'cover' | 'contain';
  dim?: boolean;
}) {
  const src = imageUrl(image);
  return (
    <div className={clsx('relative grid place-items-center overflow-hidden bg-sunk', className)}>
      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={clsx(
            'size-full transition duration-500',
            fit === 'cover' ? 'object-cover' : 'object-contain p-3',
            dim && 'opacity-55 grayscale',
          )}
        />
      ) : (
        <div className="grid justify-items-center gap-1.5 text-xs text-ink-faint">
          <ImageOff size={24} aria-hidden="true" />
          <span>Chưa có ảnh</span>
        </div>
      )}
    </div>
  );
}

export function QuantityStepper({
  value,
  max,
  onChange,
  label = 'Số lượng',
}: {
  value: number;
  max: number;
  onChange: (n: number) => void;
  label?: string;
}) {
  const clamp = (n: number) => Math.min(Math.max(1, n), Math.max(1, max));
  const btn =
    'grid size-9 cursor-pointer place-items-center rounded-full bg-white text-ink shadow-sm transition hover:bg-mist/40 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none';
  return (
    <div className="inline-flex items-center rounded-full bg-sunk p-1" role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(clamp(value - 1))} disabled={value <= 1} aria-label="Giảm số lượng">
        <Minus size={16} />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        value={value}
        aria-label={label}
        className="w-11 bg-transparent text-center font-mono font-semibold focus:outline-none"
        onChange={(e) => {
          const n = Number.parseInt(e.target.value, 10);
          if (!Number.isNaN(n)) onChange(clamp(n));
        }}
      />
      <button type="button" className={btn} onClick={() => onChange(clamp(value + 1))} disabled={value >= max} aria-label="Tăng số lượng">
        <Plus size={16} />
      </button>
    </div>
  );
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  New: 'bg-cerulean text-white',
  Shipping: 'bg-marigold text-midnight',
  Completed: 'bg-sea text-midnight',
  Cancelled: 'bg-raspberry-soft text-raspberry-ink',
};

export function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <span className={clsx('inline-flex h-6.5 items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap', STATUS_STYLE[status])}>
      {STATUS_LABEL[status]}
    </span>
  );
}

export function EmptyState({ title, children, action, icon }: { title: string; children?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="panel grid justify-items-center gap-3 px-6 py-16 text-center">
      {icon && <div className="mb-2 grid size-14 place-items-center rounded-2xl bg-sunk text-ink-soft">{icon}</div>}
      <h2 className="text-xl font-semibold">{title}</h2>
      {children && <p className="max-w-md text-ink-soft">{children}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

const NOTICE_STYLE = {
  info: { box: 'bg-cerulean-soft text-cerulean-ink', Icon: Info },
  alert: { box: 'bg-raspberry-soft text-raspberry-ink', Icon: TriangleAlert },
  ok: { box: 'bg-sea-soft text-sea-ink', Icon: CheckCircle2 },
};

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'alert' | 'ok'; children: ReactNode }) {
  const { box, Icon } = NOTICE_STYLE[tone];
  return (
    <div
      className={clsx('flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium [&_a]:font-semibold [&_a]:text-inherit [&_a]:underline', box)}
      role={tone === 'alert' ? 'alert' : 'status'}
    >
      <Icon size={18} className="mt-px shrink-0" aria-hidden="true" />
      <div className="flex flex-wrap items-center gap-x-1.5">{children}</div>
    </div>
  );
}

export function Loading({ label = 'Đang tải' }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 p-8 text-ink-soft" role="status">
      <span className="size-4.5 animate-spin rounded-full border-2 border-line border-t-sea-ink" aria-hidden="true" />
      {label}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('animate-pulse rounded-2xl bg-sunk', className)} aria-hidden="true" />;
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <h1 className="text-3xl font-semibold">{title}</h1>
      {children}
    </div>
  );
}
