import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export const COMPARE_LIMIT = 3;

interface CompareValue {
  ids: string[];
  has: (id: string) => boolean;
  toggle: (id: string) => void;
  clear: () => void;
  full: boolean;
}

const CompareContext = createContext<CompareValue | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);

  const value = useMemo<CompareValue>(
    () => ({
      ids,
      has: (id) => ids.includes(id),
      toggle: (id) =>
        setIds((cur) =>
          cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= COMPARE_LIMIT ? cur : [...cur, id],
        ),
      clear: () => setIds([]),
      full: ids.length >= COMPARE_LIMIT,
    }),
    [ids],
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare(): CompareValue {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
