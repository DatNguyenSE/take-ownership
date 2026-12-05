import { TriangleAlert } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  onConfirm,
  onCancel,
  busy = false,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="m-auto w-[min(440px,calc(100vw-32px))] rounded-3xl bg-white p-7 text-ink shadow-lift backdrop:bg-deep/50 backdrop:backdrop-blur-sm"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      aria-labelledby="dialog-title"
    >
      <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-raspberry-soft text-raspberry-ink">
        <TriangleAlert size={22} aria-hidden="true" />
      </div>
      <h2 id="dialog-title" className="text-xl font-semibold">
        {title}
      </h2>
      <div className="mt-2 mb-6 text-ink-soft">{children}</div>
      <div className="flex justify-end gap-2">
        <button type="button" className="btn btn-soft" onClick={onCancel} disabled={busy}>
          Giữ lại
        </button>
        <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy} data-testid="confirm-delete">
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
