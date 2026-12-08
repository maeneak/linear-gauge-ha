// Home Assistant's color picker stores theme colors by name ("red",
// "primary", …). These helpers turn any configured color into CSS.

const THEME_COLORS = new Set([
  'primary',
  'accent',
  'red',
  'pink',
  'purple',
  'deep-purple',
  'indigo',
  'blue',
  'light-blue',
  'cyan',
  'teal',
  'green',
  'light-green',
  'lime',
  'yellow',
  'amber',
  'orange',
  'deep-orange',
  'brown',
  'light-grey',
  'grey',
  'dark-grey',
  'blue-grey',
  'black',
  'white',
  // Available in YAML only
  'primary-text',
  'secondary-text',
  'disabled',
]);

/** Resolves a theme color name to its CSS variable; any other value is returned as-is. */
export function cssColor(color: string | undefined, fallback = ''): string {
  if (!color) return fallback;
  return THEME_COLORS.has(color) ? `var(--${color}-color)` : color;
}

/**
 * Card background used while a warning is active. Theme colors are vivid, so
 * they are applied as a soft tint; any other CSS color is used exactly as written.
 */
export function cssTint(color: string | undefined): string {
  if (!color) return '';
  return THEME_COLORS.has(color)
    ? `color-mix(in srgb, var(--${color}-color) 20%, transparent)`
    : color;
}

/** Best-effort conversion to `#rrggbb` for native color inputs. */
export function toHex(color: string | undefined, context: Element): string | undefined {
  if (!color) return undefined;
  const direct = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(color);
  if (direct) return `#${direct[1].toLowerCase()}`;

  const probe = document.createElement('span');
  probe.style.display = 'none';
  probe.style.color = cssColor(color);
  (context.shadowRoot ?? context).appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();

  const rgb = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(computed);
  if (!rgb) return undefined;
  return (
    '#' +
    rgb
      .slice(1, 4)
      .map((part) => Number(part).toString(16).padStart(2, '0'))
      .join('')
  );
}
