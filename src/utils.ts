/** Merges `overrides` onto `defaults`, ignoring `undefined`/`null` so partial YAML never erases a default. */
export function withDefaults<T extends object>(defaults: T, overrides?: object | null): T {
  const out = { ...defaults } as Record<string, unknown>;
  if (overrides) {
    for (const [key, value] of Object.entries(overrides)) {
      if (value !== undefined && value !== null) out[key] = value;
    }
  }
  return out as T;
}

/** Coerces YAML input (numbers or numeric strings) to a finite number. */
export function toNumber(value: unknown, fallback: number): number {
  if (value === undefined || value === null || value === '') return fallback;
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Number of decimal places needed to print `n` exactly (capped). */
export function decimalsOf(n: number): number {
  if (!Number.isFinite(n)) return 0;
  const s = n.toString();
  const exp = s.indexOf('e-');
  if (exp >= 0) return Math.min(6, parseInt(s.slice(exp + 2), 10));
  const dot = s.indexOf('.');
  return dot < 0 ? 0 : Math.min(6, s.length - dot - 1);
}

/** A "nice" step (1, 2 or 5 × 10ⁿ) giving at most ~10 intervals across `range`. */
export function niceStep(range: number): number {
  if (!(range > 0)) return 0;
  const rough = range / 10;
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const frac = rough / pow;
  const nice = frac <= 1.000001 ? 1 : frac <= 2.000001 ? 2 : frac <= 5.000001 ? 5 : 10;
  return nice * pow;
}

/** The smallest "round" number (1, 1.5, 2, 3 or 5 × 10ⁿ) that is not below `value`. */
export function niceCeil(value: number): number {
  if (!(value > 0)) return 0;
  const pow = Math.pow(10, Math.floor(Math.log10(value)));
  const frac = value / pow;
  const nice = [1, 1.5, 2, 3, 5, 10].find((step) => frac <= step + 1e-9) ?? 10;
  return nice * pow;
}

export function fireEvent<T>(node: EventTarget, type: string, detail?: T): void {
  node.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}
