import { LitElement, html, css, nothing, TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import {
  mdiAlertOutline,
  mdiBellOutline,
  mdiChevronDown,
  mdiDeleteOutline,
  mdiGestureTap,
  mdiHistory,
  mdiNumeric,
  mdiPaletteOutline,
  mdiPlus,
  mdiRulerSquare,
  mdiTransitConnectionHorizontal,
  mdiViewWeekOutline,
} from '@mdi/js';
import { cssColor, toHex } from './colors';
import {
  BAR_FILL_SEGMENT_OPACITY,
  DEFAULT_DIAL,
  DEFAULT_DISPLAY,
  DEFAULT_HISTORY,
  DEFAULT_MAJOR_TICK,
  DEFAULT_MAX,
  DEFAULT_MIN,
  DEFAULT_MINOR_TICK,
  EDITOR_TAG,
  PRESET_COLORS,
  TRACK_THICKNESS,
  TRACK_THICKNESS_CONDENSED,
  VERTICAL_LENGTH,
} from './const';
import {
  DialStyle,
  HomeAssistant,
  LinearGaugeCardConfig,
  SegmentConfig,
  WarningConfig,
  WarningNotificationConfig,
} from './types';
import { decimalsOf, fireEvent, niceStep, toNumber } from './utils';

// ---- Form schema helpers ----
// The editor is built from Home Assistant's own form component (`ha-form`) and
// selectors, so every control is rendered and kept up to date by the frontend.

interface FieldSchema {
  name: string;
  label: string;
  helper?: string;
  default?: unknown;
  required?: boolean;
  disabled?: boolean;
  selector: Record<string, unknown>;
  context?: Record<string, string>;
}

interface GridSchema {
  name: '';
  type: 'grid';
  column_min_width?: string;
  schema: readonly FieldSchema[];
}

type FormSchema = FieldSchema | GridSchema;
type FormData = Record<string, unknown>;
type Options = readonly (readonly [value: string, label: string])[];

interface FieldOptions {
  helper?: string;
  default?: unknown;
  disabled?: boolean;
}

interface NumberOptions extends FieldOptions {
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  slider?: boolean;
}

const numberField = (name: string, label: string, options: NumberOptions = {}): FieldSchema => ({
  name,
  label,
  helper: options.helper,
  default: options.default,
  disabled: options.disabled,
  selector: {
    number: {
      mode: options.slider ? 'slider' : 'box',
      step: options.step ?? 'any',
      ...(options.min !== undefined ? { min: options.min } : {}),
      ...(options.max !== undefined ? { max: options.max } : {}),
      ...(options.unit ? { unit_of_measurement: options.unit } : {}),
    },
  },
});

const booleanField = (name: string, label: string, options: FieldOptions = {}): FieldSchema => ({
  name,
  label,
  helper: options.helper,
  default: options.default ?? false,
  selector: { boolean: {} },
});

const selectField = (name: string, label: string, choices: Options, options: FieldOptions = {}): FieldSchema => ({
  name,
  label,
  helper: options.helper,
  default: options.default,
  required: true,
  selector: {
    select: { mode: 'dropdown', options: choices.map(([value, text]) => ({ value, label: text })) },
  },
});

const textField = (name: string, label: string, options: FieldOptions = {}): FieldSchema => ({
  name,
  label,
  helper: options.helper,
  default: options.default,
  selector: { text: {} },
});

interface ColorOptions extends FieldOptions {
  /** A theme color name, or one of the `THEME_DEFAULTS` keys. */
  defaultColor?: string;
}

// Defaults that follow the theme but are not part of the color picker's palette.
const THEME_DEFAULTS: Record<string, { label: string; display_color: string }> = {
  'primary-text': { label: 'Text', display_color: 'var(--primary-text-color)' },
  'secondary-text': { label: 'Secondary text', display_color: 'var(--secondary-text-color)' },
  divider: { label: 'Divider', display_color: 'var(--divider-color)' },
  card: { label: 'Card', display_color: 'var(--card-background-color)' },
};

const colorField = (name: string, label: string, options: ColorOptions = {}): FieldSchema => {
  const themeDefault = options.defaultColor ? THEME_DEFAULTS[options.defaultColor] : undefined;
  return {
    name,
    label,
    helper: options.helper,
    selector: {
      ui_color: {
        ...(options.defaultColor ? { default_color: options.defaultColor } : {}),
        ...(themeDefault ? { extra_options: [{ value: options.defaultColor, ...themeDefault }] } : {}),
      },
    },
  };
};

const grid = (schema: readonly FieldSchema[], columnMinWidth?: string): GridSchema => ({
  name: '',
  type: 'grid',
  ...(columnMinWidth ? { column_min_width: columnMinWidth } : {}),
  schema,
});

function flattenSchema(schema: readonly FormSchema[]): FieldSchema[] {
  return schema.flatMap((item) => ('type' in item ? [...item.schema] : [item]));
}

/**
 * Caches results per argument list so `ha-form` keeps receiving the same
 * schema object for the same inputs (new objects would re-render every field).
 */
function memoize<A extends unknown[], R>(fn: (...args: A) => R): (...args: A) => R {
  const cache = new Map<string, R>();
  const objectIds = new WeakMap<object, number>();
  let nextId = 0;
  const keyOf = (arg: unknown): string => {
    if (arg === null || typeof arg !== 'object') return `${typeof arg}:${String(arg)}`;
    if (!objectIds.has(arg)) objectIds.set(arg, nextId++);
    return `ref:${objectIds.get(arg)}`;
  };
  return (...args: A) => {
    const key = args.map(keyOf).join('|');
    if (!cache.has(key)) {
      if (cache.size > 50) cache.clear();
      cache.set(key, fn(...args));
    }
    return cache.get(key)!;
  };
}

// ---- Option lists ----

const NUMERIC_DOMAINS = ['sensor', 'input_number', 'number', 'counter'];

const ORIENTATIONS: Options = [
  ['horizontal', 'Horizontal'],
  ['vertical', 'Vertical'],
];

const DIAL_STYLES: Options = [
  ['bar-fill', 'Bar fill'],
  ['needle', 'Needle'],
  ['line', 'Line'],
  ['triangle', 'Triangle'],
  ['dot', 'Dot'],
];

const COLOR_MODES: Options = [
  ['fixed', 'Single color'],
  ['segment', 'Color of the active segment'],
];

const VALUE_POSITIONS: Options = [
  ['right', 'Header, right'],
  ['left', 'Header, left'],
  ['below', 'Below the gauge'],
  ['box-start', 'Box before the gauge'],
  ['box-end', 'Box after the gauge'],
];

const SEGMENT_FILLS: Options = [
  ['solid', 'Solid'],
  ['gradient', 'Gradient blend'],
];

const WARNING_STYLES: Options = [
  ['fill', 'Fill'],
  ['hatch', 'Hatch'],
  ['border', 'Border'],
];

const HISTORY_MODES: Options = [
  ['minmax', 'Min / max markers'],
  ['average', 'Average marker'],
  ['dots', 'History dots'],
  ['both', 'Min / max markers and dots'],
];

const ACTIONS = ['more-info', 'navigate', 'url', 'perform-action', 'assist', 'none'];
const DEFAULT_NOTIFY_ACTION = 'persistent_notification.create';

const labelOf = (options: Options, value: string): string =>
  options.find(([option]) => option === value)?.[1] ?? value;

// ---- Static schemas ----

const VALUE_SCHEMA: readonly FormSchema[] = [
  booleanField('showValue', 'Show value', { default: true }),
  selectField('valuePosition', 'Position', VALUE_POSITIONS, { default: DEFAULT_DIAL.valuePosition }),
  grid([
    numberField('valueFontSize', 'Font size', { default: DEFAULT_DIAL.valueFontSize, min: 6, unit: 'px' }),
    colorField('valueColor', 'Color', { defaultColor: 'primary-text' }),
  ]),
];

const RANGE_SCHEMA: readonly FormSchema[] = [
  grid([numberField('from', 'From'), numberField('to', 'To')], '60px'),
];

const SEGMENT_COLOR_SCHEMA: readonly FormSchema[] = [colorField('color', 'Color')];

const MINOR_TICK_SCHEMA = memoize((condensed: boolean): readonly FormSchema[] => [
  grid([
    numberField('count', 'Per interval', { default: DEFAULT_MINOR_TICK.count, min: 0, step: 1 }),
    colorField('color', 'Color', { defaultColor: 'secondary-text' }),
  ]),
  grid([
    numberField('size', 'Length', { default: DEFAULT_MINOR_TICK.size, min: 0, disabled: condensed }),
    numberField('width', 'Width', { default: DEFAULT_MINOR_TICK.width, min: 0 }),
  ]),
]);

const MAJOR_TICK_SCHEMA = memoize((condensed: boolean, labels: boolean): readonly FormSchema[] => [
  grid([
    numberField('interval', 'Interval', { helper: 'Empty = automatic · 0 = hidden', min: 0 }),
    colorField('color', 'Color', { defaultColor: 'primary-text' }),
  ]),
  grid([
    numberField('size', 'Length', { default: DEFAULT_MAJOR_TICK.size, min: 0, disabled: condensed }),
    numberField('width', 'Width', { default: DEFAULT_MAJOR_TICK.width, min: 0 }),
  ]),
  booleanField('labels', 'Show labels', { default: true }),
  ...(labels
    ? [
        grid([
          numberField('labelFontSize', 'Label font size', {
            default: DEFAULT_MAJOR_TICK.labelFontSize,
            min: 4,
            disabled: condensed,
          }),
          textField('labelSuffix', 'Label suffix'),
        ]),
        colorField('labelColor', 'Label color', { defaultColor: 'primary-text' }),
      ]
    : []),
]);

const INDICATOR_SCHEMA = memoize((style: DialStyle, fixedColor: boolean): readonly FormSchema[] => {
  const sizeLabel: Record<DialStyle, string> = {
    'bar-fill': '',
    needle: 'Thickness',
    line: 'Thickness',
    triangle: 'Size',
    dot: 'Radius',
  };
  const shape: FieldSchema[] = [];
  if (style !== 'bar-fill') {
    shape.push(numberField('size', sizeLabel[style], { default: DEFAULT_DIAL.size, min: 0 }));
  }
  if (style === 'needle' || style === 'line') {
    shape.push(numberField('length', 'Length', { default: DEFAULT_DIAL.length, min: 1 }));
  }
  return [
    selectField('style', 'Style', DIAL_STYLES, { default: DEFAULT_DIAL.style }),
    grid([
      selectField('color_mode', 'Color', COLOR_MODES, { default: 'fixed' }),
      ...(fixedColor ? [colorField('color', 'Indicator color', { defaultColor: 'primary' })] : []),
    ]),
    ...(shape.length ? [grid(shape)] : []),
  ];
});

const START_AT_ZERO_SCHEMA: readonly FormSchema[] = [
  booleanField('start_at_zero', 'Fill from zero', {
    helper: 'For ranges that cross zero: the bar grows from 0 instead of the minimum.',
  }),
];

const SEGMENT_OPTIONS_SCHEMA = memoize((autoOpacity: number): readonly FormSchema[] => [
  selectField('segmentFill', 'Fill', SEGMENT_FILLS, { default: DEFAULT_DISPLAY.segmentFill }),
  numberField('segment_opacity', 'Opacity', {
    default: autoOpacity,
    min: 0,
    max: 100,
    step: 5,
    unit: '%',
    slider: true,
    helper: 'Segments are dimmed automatically behind a bar fill so the fill stays readable.',
  }),
]);

const HISTORY_SCHEMA = memoize((enabled: boolean, mode: string): readonly FormSchema[] => {
  if (!enabled) return [booleanField('enabled', 'Show history markers')];
  const colors: FieldSchema[] = [];
  if (mode === 'minmax' || mode === 'both') {
    colors.push(
      colorField('minColor', 'Minimum color', { defaultColor: DEFAULT_HISTORY.minColor }),
      colorField('maxColor', 'Maximum color', { defaultColor: DEFAULT_HISTORY.maxColor }),
    );
  }
  if (mode === 'average') {
    colors.push(colorField('avgColor', 'Average color', { defaultColor: DEFAULT_HISTORY.avgColor }));
  }
  if (mode === 'dots' || mode === 'both') {
    colors.push(
      colorField('dotColor', 'Dot color', { defaultColor: DEFAULT_HISTORY.dotColor }),
      numberField('dotSize', 'Dot radius', { default: DEFAULT_HISTORY.dotSize, min: 0 }),
    );
  }
  return [
    booleanField('enabled', 'Show history markers'),
    grid([
      selectField('mode', 'Show', HISTORY_MODES, { default: DEFAULT_HISTORY.mode }),
      numberField('hours', 'Period', { default: DEFAULT_HISTORY.hours, min: 0.1, unit: 'h' }),
    ]),
    grid(colors),
  ];
});

const APPEARANCE_SCHEMA = memoize((condensed: boolean, rounded: boolean): readonly FormSchema[] => [
  grid([
    colorField('trackColor', 'Track color', { defaultColor: 'divider' }),
    numberField('thickness', 'Track thickness', {
      default: condensed ? TRACK_THICKNESS_CONDENSED : TRACK_THICKNESS,
      min: 2,
      max: 80,
    }),
  ]),
  grid([
    booleanField('roundedEnds', 'Rounded ends', { default: true }),
    ...(rounded
      ? [numberField('endRadius', 'Corner radius', { default: DEFAULT_DISPLAY.endRadius, min: 0 })]
      : []),
  ]),
  grid([
    numberField('scale', 'Gauge scale', {
      min: 0.25,
      max: 6,
      step: 0.05,
      helper: condensed ? 'Compact uses 1 unless set' : 'Empty = fit the card width',
    }),
    numberField('padding', 'Card padding', { min: 0, unit: 'px' }),
  ]),
  colorField('backgroundColor', 'Card background', { defaultColor: 'card' }),
]);

const INTERACTIONS_SCHEMA: readonly FormSchema[] = [
  {
    name: 'tap_action',
    label: 'Tap behavior',
    selector: { ui_action: { actions: ACTIONS, default_action: 'more-info' } },
    context: { entity_id: 'entity' },
  },
  {
    name: 'hold_action',
    label: 'Hold behavior',
    selector: { ui_action: { actions: ACTIONS, default_action: 'none' } },
    context: { entity_id: 'entity' },
  },
  {
    name: 'double_tap_action',
    label: 'Double tap behavior',
    selector: { ui_action: { actions: ACTIONS, default_action: 'none' } },
    context: { entity_id: 'entity' },
  },
];

const GENERAL_SCHEMA = memoize((vertical: boolean, namePlaceholder: string): readonly FormSchema[] => [
  {
    name: 'entity',
    label: 'Entity',
    required: true,
    selector: { entity: { domain: NUMERIC_DOMAINS } },
  },
  grid([
    textField('name', 'Name', { default: namePlaceholder }),
    textField('unit', 'Unit', { helper: 'Overrides the entity unit' }),
  ]),
  grid([
    numberField('min', 'Minimum', { default: DEFAULT_MIN }),
    numberField('max', 'Maximum', { default: DEFAULT_MAX }),
  ]),
  grid([
    selectField('orientation', 'Orientation', ORIENTATIONS, { default: 'horizontal' }),
    ...(vertical
      ? [numberField('height', 'Gauge height', { default: VERTICAL_LENGTH, min: 40, unit: 'px' })]
      : []),
  ]),
  grid([
    booleanField('show_name', 'Show name', { default: true }),
    booleanField('condensed', 'Compact'),
  ]),
]);

const WARNING_SCHEMA = memoize(
  (notify: boolean, notifyActions: readonly string[]): readonly FormSchema[] => [
    grid([numberField('from', 'From'), numberField('to', 'To')], '60px'),
    grid([
      colorField('color', 'Color'),
      selectField('style', 'Style', WARNING_STYLES, { default: 'fill' }),
    ]),
    colorField('cardBackgroundColor', 'Card tint while active', {
      helper: 'Theme colors give a soft tint. Custom colors are used as entered.',
    }),
    colorField('headerTextColor', 'Name color while active'),
    booleanField('notify_enabled', 'Send a notification', {
      helper: 'Sent by this browser when the value enters the range while the dashboard is open.',
    }),
    ...(notify
      ? [
          {
            name: 'notify_service',
            label: 'Notify action',
            default: DEFAULT_NOTIFY_ACTION,
            selector: {
              select: {
                mode: 'dropdown',
                custom_value: true,
                options: notifyActions.map((action) => ({ value: action, label: action })),
              },
            },
          } satisfies FieldSchema,
          textField('notify_title', 'Title', { helper: 'Defaults to the gauge name' }),
          textField('notify_message', 'Message', { helper: 'Defaults to the current value and range' }),
        ]
      : []),
  ],
);

// ---- Config helpers ----

const isEmpty = (value: unknown): boolean => value === undefined || value === null || value === '';

/** Immutably writes `value` at `path`, dropping branches that end up empty. */
function setPath<T extends object>(root: T, path: readonly string[], value: unknown): T {
  if (path.length === 0) return value as T;
  const [head, ...rest] = path;
  const record = root as Record<string, unknown>;
  const child = setPath((record[head] as object) ?? {}, rest, value);
  const next = { ...record };
  const emptyObject =
    child !== null && typeof child === 'object' && !Array.isArray(child) && Object.keys(child).length === 0;
  if (child === undefined || emptyObject) delete next[head];
  else next[head] = child;
  return next as T;
}

function getPath(root: object, path: readonly string[]): Record<string, unknown> {
  let node: unknown = root;
  for (const key of path) node = (node as Record<string, unknown> | undefined)?.[key];
  return (node as Record<string, unknown>) ?? {};
}

type SectionKey =
  | 'indicator'
  | 'value'
  | 'segments'
  | 'scale'
  | 'warnings'
  | 'history'
  | 'appearance'
  | 'interactions';

type Changes = Record<string, unknown>;
type Apply = (target: Record<string, unknown>, changes: Changes) => void;

/** The keys whose value differs between what a form was given and what it emitted. */
function formChanges(next: FormData, data: FormData): Changes {
  const changes: Changes = {};
  for (const key of new Set([...Object.keys(next), ...Object.keys(data)])) {
    if (next[key] !== data[key]) changes[key] = next[key];
  }
  return changes;
}

export class LinearGaugeCardEditor extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;

  @state() private _config?: LinearGaugeCardConfig;
  @state() private _formState: 'loading' | 'ready' | 'failed' = customElements.get('ha-form')
    ? 'ready'
    : 'loading';
  @state() private _open = new Set<string>();

  private _hexCache = new Map<string, string | undefined>();

  public setConfig(config: LinearGaugeCardConfig): void {
    this._config = config;
  }

  public connectedCallback(): void {
    super.connectedCallback();
    this._hexCache.clear();
    if (this._formState !== 'ready') void this._loadForm();
  }

  /**
   * `ha-form` is loaded on demand by Home Assistant. Asking a built-in card
   * for its editor pulls it in when nothing else has yet.
   */
  private async _loadForm(): Promise<void> {
    if (!customElements.get('ha-form')) {
      try {
        const helpers = await (window as any).loadCardHelpers?.();
        for (const type of ['entity', 'tile']) {
          if (customElements.get('ha-form')) break;
          const card = await helpers?.createCardElement({ type, entity: 'sun.sun' });
          await card?.constructor?.getConfigElement?.();
        }
      } catch (_err) {
        // Fall through to the timed wait below.
      }
      await Promise.race([
        customElements.whenDefined('ha-form'),
        new Promise((resolve) => setTimeout(resolve, 4000)),
      ]);
    }
    this._formState = customElements.get('ha-form') ? 'ready' : 'failed';
  }

  // ---- Config updates ----

  private _commit(config: LinearGaugeCardConfig): void {
    this._config = config;
    fireEvent(this, 'config-changed', { config });
  }

  /**
   * Applies what the user changed in a form to the object at `path`. Only the
   * touched keys are written, so hand-written YAML elsewhere is left alone.
   * Cleared fields and controls set back to their default are removed.
   */
  private _formChanged(
    ev: CustomEvent,
    path: readonly string[],
    schema: readonly FormSchema[],
    data: FormData,
    apply?: Apply,
  ): void {
    ev.stopPropagation();
    if (!this._config) return;

    const changes = formChanges(ev.detail.value as FormData, data);
    if (Object.keys(changes).length === 0) return;

    const target = { ...getPath(this._config, path) };
    const fields = new Map(flattenSchema(schema).map((field) => [field.name, field]));

    const applyDefault: Apply = (obj, changed) => {
      for (const [key, value] of Object.entries(changed)) {
        const field = fields.get(key);
        // Toggles and dropdowns always hold a value; drop it when it is the default.
        const discrete = !!field && ('boolean' in field.selector || 'select' in field.selector);
        if (isEmpty(value) || (discrete && value === field!.default)) delete obj[key];
        else obj[key] = value;
      }
    };

    if (apply) apply(target, changes);
    else applyDefault(target, changes);

    this._commit(setPath(this._config, path, target));
  }

  private _renderForm(
    path: readonly string[],
    schema: readonly FormSchema[],
    data: FormData,
    apply?: Apply,
  ): TemplateResult {
    return html`
      <ha-form
        .hass=${this.hass}
        .data=${data}
        .schema=${schema}
        .computeLabel=${this._computeLabel}
        .computeHelper=${this._computeHelper}
        @value-changed=${(ev: CustomEvent) => this._formChanged(ev, path, schema, data, apply)}
      ></ha-form>
    `;
  }

  private _computeLabel = (schema: { label?: string; name: string }): string => schema.label ?? schema.name;
  private _computeHelper = (schema: { helper?: string }): string | undefined => schema.helper;

  /** Default handling for a set of keys, used inside custom `apply` functions. */
  private _assign(target: Record<string, unknown>, changes: Changes, defaults: Changes = {}): void {
    for (const [key, value] of Object.entries(changes)) {
      if (isEmpty(value) || (key in defaults && defaults[key] === value)) delete target[key];
      else target[key] = value;
    }
  }

  // ---- Main render ----

  protected render() {
    const config = this._config;
    if (!config || !this.hass) return nothing;

    if (this._formState === 'loading') {
      return html`<div class="notice">Loading editor…</div>`;
    }
    if (this._formState === 'failed') {
      return html`
        <div class="notice error">
          The visual editor could not load Home Assistant's form components. Use the code editor to edit
          this card, or reload the page and try again.
        </div>
      `;
    }

    const segments = config.segments ?? [];
    const warnings = config.warnings ?? [];
    const dialStyle = (config.dial?.style ?? DEFAULT_DIAL.style) as DialStyle;
    const history = config.history ?? {};
    const position = this._valuePosition();

    return html`
      <div class="editor">
        ${this._renderGeneral(config)}
        ${this._renderSection(
          'indicator',
          mdiTransitConnectionHorizontal,
          'Indicator',
          labelOf(DIAL_STYLES, dialStyle),
          () => this._renderIndicator(config, dialStyle),
        )}
        ${this._renderSection(
          'value',
          mdiNumeric,
          'Value',
          position === 'none' ? 'Hidden' : labelOf(VALUE_POSITIONS, position),
          () => this._renderValue(config),
        )}
        ${this._renderSection(
          'segments',
          mdiViewWeekOutline,
          'Colored segments',
          segments.length ? `${segments.length}` : 'None',
          () => this._renderSegments(config, segments),
        )}
        ${this._renderSection(
          'scale',
          mdiRulerSquare,
          'Scale',
          this._scaleSummary(config),
          () => this._renderScale(config),
        )}
        ${this._renderSection(
          'warnings',
          mdiAlertOutline,
          'Warning ranges',
          warnings.length ? `${warnings.length}` : 'None',
          () => this._renderWarnings(config, warnings),
        )}
        ${this._renderSection(
          'history',
          mdiHistory,
          'History',
          history.enabled
            ? `${labelOf(HISTORY_MODES, history.mode ?? DEFAULT_HISTORY.mode)} · ${history.hours ?? DEFAULT_HISTORY.hours} h`
            : 'Off',
          () => this._renderHistory(config),
        )}
        ${this._renderSection('appearance', mdiPaletteOutline, 'Appearance', '', () =>
          this._renderAppearance(config),
        )}
        ${this._renderSection('interactions', mdiGestureTap, 'Interactions', '', () =>
          this._renderForm([], INTERACTIONS_SCHEMA, {
            entity: config.entity,
            tap_action: config.tap_action,
            hold_action: config.hold_action,
            double_tap_action: config.double_tap_action,
          }),
        )}
      </div>
    `;
  }

  private _renderSection(
    key: SectionKey,
    icon: string,
    title: string,
    summary: string,
    content: () => unknown,
  ): TemplateResult {
    const open = this._open.has(key);
    return html`
      <details class="section" ?open=${open} @toggle=${(ev: Event) => this._toggled(ev, key)}>
        <summary>
          <ha-svg-icon class="leading" .path=${icon}></ha-svg-icon>
          <span class="title">${title}</span>
          ${summary ? html`<span class="summary">${summary}</span>` : nothing}
          <ha-svg-icon class="chevron" .path=${mdiChevronDown}></ha-svg-icon>
        </summary>
        ${open ? html`<div class="section-body">${content()}</div>` : nothing}
      </details>
    `;
  }

  private _toggled(ev: Event, key: string): void {
    // `toggle` does not bubble, so nested rows never reach their section's handler.
    const open = (ev.currentTarget as HTMLDetailsElement).open;
    if (open === this._open.has(key)) return;
    const next = new Set(this._open);
    if (open) next.add(key);
    else next.delete(key);
    this._open = next;
  }

  // ---- General ----

  private _renderGeneral(config: LinearGaugeCardConfig): TemplateResult {
    const vertical = config.orientation === 'vertical';
    const friendlyName = this.hass!.states[config.entity]?.attributes.friendly_name ?? '';
    const schema = GENERAL_SCHEMA(vertical, friendlyName);
    const data: FormData = {
      entity: config.entity,
      name: typeof config.name === 'string' ? config.name : undefined,
      unit: config.unit,
      min: config.min,
      max: config.max,
      orientation: config.orientation ?? 'horizontal',
      height: config.height,
      show_name: config.show_name !== false && config.name !== false,
      condensed: config.condensed === true,
    };

    return this._renderForm([], schema, data, (target, changes) => {
      const { show_name: showName, ...rest } = changes;
      this._assign(target, rest, { orientation: 'horizontal', condensed: false });
      if (showName === true) {
        delete target.show_name;
        if (target.name === false) delete target.name; // `name: false` also hides the name
      } else if (showName === false) {
        target.show_name = false;
      }
    });
  }

  // ---- Indicator ----

  private _renderIndicator(config: LinearGaugeCardConfig, style: DialStyle): TemplateResult {
    const dial = config.dial ?? {};
    const matchSegment = dial.color === 'segment';
    const data: FormData = {
      style,
      color_mode: matchSegment ? 'segment' : 'fixed',
      color: matchSegment ? undefined : dial.color,
      size: dial.size,
      length: dial.length,
    };

    return html`
      <div class="forms">
        ${this._renderForm(['dial'], INDICATOR_SCHEMA(style, !matchSegment), data, (target, changes) => {
          const { color_mode: mode, ...rest } = changes;
          this._assign(target, rest, { style: DEFAULT_DIAL.style });
          if (mode === 'segment') target.color = 'segment';
          else if (mode === 'fixed') delete target.color;
        })}
        ${matchSegment && !(config.segments ?? []).length
          ? html`<div class="hint">Add colored segments below for the indicator to pick its color from.</div>`
          : nothing}
        ${style === 'bar-fill'
          ? this._renderForm([], START_AT_ZERO_SCHEMA, { start_at_zero: config.start_at_zero === true })
          : nothing}
      </div>
    `;
  }

  // ---- Value ----

  private _valuePosition(): string {
    const dial = this._config?.dial ?? {};
    if (dial.showValue === false || dial.valuePosition === 'inside') return 'none';
    if (!dial.valuePosition || dial.valuePosition === 'above') return 'right';
    return dial.valuePosition;
  }

  private _renderValue(config: LinearGaugeCardConfig): TemplateResult {
    const dial = config.dial ?? {};
    const position = this._valuePosition();
    const data: FormData = {
      showValue: position !== 'none',
      valuePosition: position === 'none' ? 'right' : position,
      valueFontSize: dial.valueFontSize,
      valueColor: dial.valueColor,
    };

    return this._renderForm(['dial'], VALUE_SCHEMA, data, (target, changes) => {
      const { showValue, ...rest } = changes;
      this._assign(target, rest, { valuePosition: DEFAULT_DIAL.valuePosition });
      if (showValue === true) {
        delete target.showValue;
        if (target.valuePosition === 'inside') delete target.valuePosition; // legacy "hidden"
      } else if (showValue === false) {
        target.showValue = false;
      }
    });
  }

  // ---- Segments ----

  private _range(): { min: number; max: number; range: number } {
    const min = toNumber(this._config?.min, DEFAULT_MIN);
    const max = toNumber(this._config?.max, DEFAULT_MAX);
    return { min, max, range: Math.max(0, max - min) };
  }

  /** Rounds to a tidy value for the current range (e.g. whole numbers for 0–100). */
  private _snap(value: number): number {
    const { range } = this._range();
    const unit = niceStep(range) / 10;
    if (!(unit > 0)) return value;
    return Number((Math.round(value / unit) * unit).toFixed(decimalsOf(unit)));
  }

  private _hex(color: string | undefined): string {
    const key = color ?? '';
    if (!this._hexCache.has(key)) this._hexCache.set(key, toHex(color, this));
    return this._hexCache.get(key) ?? '#808080';
  }

  private _renderSwatch(color: string | undefined, onPick: (hex: string) => void): TemplateResult {
    return html`
      <label class="swatch" style=${styleMap({ background: cssColor(color, 'transparent') })} title="Pick a custom color">
        <input
          type="color"
          aria-label="Pick a custom color"
          .value=${this._hex(color)}
          @input=${(ev: Event) => onPick((ev.target as HTMLInputElement).value)}
          @click=${(ev: Event) => ev.stopPropagation()}
        />
      </label>
    `;
  }

  /** Opens the browser's color picker, for colors outside the theme palette. */
  private _renderColorButton(color: string | undefined, onPick: (hex: string) => void): TemplateResult {
    return html`
      <label class="icon-button color-button" title="Pick a custom color">
        <ha-svg-icon .path=${mdiPaletteOutline}></ha-svg-icon>
        <input
          type="color"
          aria-label="Pick a custom color"
          .value=${this._hex(color)}
          @input=${(ev: Event) => onPick((ev.target as HTMLInputElement).value)}
        />
      </label>
    `;
  }

  private _renderRangeStrip(ranges: readonly { from: number; to: number; color: string }[]): TemplateResult {
    const { min, range } = this._range();
    return html`
      <div class="strip" aria-hidden="true">
        ${range > 0
          ? ranges.map((item) => {
              const start = Math.max(0, Math.min(1, (Math.min(item.from, item.to) - min) / range));
              const end = Math.max(0, Math.min(1, (Math.max(item.from, item.to) - min) / range));
              return html`<span
                style=${styleMap({
                  left: `${start * 100}%`,
                  width: `${(end - start) * 100}%`,
                  background: cssColor(item.color),
                })}
              ></span>`;
            })
          : nothing}
      </div>
    `;
  }

  private _renderSegments(config: LinearGaugeCardConfig, segments: SegmentConfig[]): TemplateResult {
    const display = config.display ?? {};
    const barFill = (config.dial?.style ?? DEFAULT_DIAL.style) === 'bar-fill';
    const autoOpacity = (barFill ? BAR_FILL_SEGMENT_OPACITY : 1) * 100;
    const { min, max } = this._range();
    const update = (idx: number, segment: SegmentConfig) =>
      this._commit(setPath(config, ['segments'], this._replace(segments, idx, segment)));

    return html`
      <div class="forms">
        ${segments.length
          ? html`
              <div>
                ${this._renderRangeStrip(segments)}
                <div class="strip-ends"><span>${min}</span><span>${max}</span></div>
              </div>
              <div class="list segments">
                ${segments.map(
                  (segment, idx) => html`
                    <div class="segment" role="group" aria-label=${`Segment ${this._rangeLabel(segment)}`}>
                      <div class="segment-range">
                        ${this._renderItemForm(RANGE_SCHEMA, segment, (item) => update(idx, item))}
                      </div>
                      <div class="segment-color">
                        ${this._renderItemForm(SEGMENT_COLOR_SCHEMA, segment, (item) => update(idx, item))}
                        ${this._renderColorButton(segment.color, (hex) => update(idx, { ...segment, color: hex }))}
                        ${this._renderIconButton(mdiDeleteOutline, 'Remove segment', () =>
                          this._commit(setPath(config, ['segments'], this._without(segments, idx))),
                        )}
                      </div>
                    </div>
                  `,
                )}
              </div>
            `
          : html`<div class="hint">
              Segments color parts of the gauge, for example green, yellow and red zones.
            </div>`}
        <div class="actions">
          ${this._renderButton(mdiPlus, 'Add segment', () => this._addSegment())}
          ${segments.length === 0
            ? this._renderButton(undefined, 'Green · yellow · red', () => this._addZones(), true)
            : nothing}
        </div>
        ${segments.length
          ? this._renderForm(
              ['display'],
              SEGMENT_OPTIONS_SCHEMA(autoOpacity),
              {
                segmentFill: display.segmentFill ?? DEFAULT_DISPLAY.segmentFill,
                segment_opacity:
                  display.segmentOpacity === undefined || display.segmentOpacity === null
                    ? undefined
                    : Math.round(toNumber(display.segmentOpacity, 1) * 100),
              },
              (target, changes) => {
                const { segment_opacity: opacity, ...rest } = changes;
                this._assign(target, rest, { segmentFill: DEFAULT_DISPLAY.segmentFill });
                if ('segment_opacity' in changes) {
                  if (isEmpty(opacity) || opacity === autoOpacity) delete target.segmentOpacity;
                  else target.segmentOpacity = Number(opacity) / 100;
                }
              },
            )
          : nothing}
      </div>
    `;
  }

  private _rangeLabel(item: { from?: number; to?: number }): string {
    return `${item.from ?? '…'} – ${item.to ?? '…'}`;
  }

  private _replace<T>(items: readonly T[], idx: number, item: T): T[] {
    const next = [...items];
    next[idx] = item;
    return next;
  }

  private _without<T>(items: readonly T[], idx: number): T[] | undefined {
    const next = items.filter((_, i) => i !== idx);
    return next.length ? next : undefined;
  }

  /**
   * A form bound to one list item. What the user changed is applied to a copy
   * of the saved item, so keys the form does not show are kept and cleared
   * fields are removed. `form` supplies the data to show when it is not the
   * item itself, and how its changes map back.
   */
  private _renderItemForm<T extends object>(
    schema: readonly FormSchema[],
    item: T,
    onChange: (item: T) => void,
    form?: { data: FormData; apply: Apply },
  ): TemplateResult {
    const data = form?.data ?? (item as unknown as FormData);
    return html`
      <ha-form
        .hass=${this.hass}
        .data=${data}
        .schema=${schema}
        .computeLabel=${this._computeLabel}
        .computeHelper=${this._computeHelper}
        @value-changed=${(ev: CustomEvent) => {
          ev.stopPropagation();
          const changes = formChanges(ev.detail.value as FormData, data);
          if (Object.keys(changes).length === 0) return;
          const next = { ...item } as Record<string, unknown>;
          if (form) form.apply(next, changes);
          else this._assign(next, changes);
          onChange(next as T);
        }}
      ></ha-form>
    `;
  }

  private _addSegment(): void {
    const config = this._config!;
    const segments = config.segments ?? [];
    const { min, max, range } = this._range();
    const last = segments[segments.length - 1];
    let from = last ? toNumber(last.to, min) : min;
    if (from >= max) from = min;
    // Take half of what is left, or all of it once the remainder gets small.
    const remaining = max - from;
    const to = segments.length === 0 || remaining <= range * 0.2 ? max : this._snap(from + remaining / 2);
    const color = PRESET_COLORS[segments.length % PRESET_COLORS.length];
    this._commit(setPath(config, ['segments'], [...segments, { from, to: to > from ? to : max, color }]));
  }

  private _addZones(): void {
    const { min, max, range } = this._range();
    const first = this._snap(min + range / 3);
    const second = this._snap(min + (range * 2) / 3);
    this._commit(
      setPath(this._config!, ['segments'], [
        { from: min, to: first, color: 'green' },
        { from: first, to: second, color: 'yellow' },
        { from: second, to: max, color: 'red' },
      ]),
    );
  }

  // ---- Scale ----

  private _scaleSummary(config: LinearGaugeCardConfig): string {
    const interval = config.ticks?.major?.interval;
    if (isEmpty(interval)) return 'Automatic';
    return Number(interval) > 0 ? `Every ${interval}` : 'Hidden';
  }

  private _renderScale(config: LinearGaugeCardConfig): TemplateResult {
    const major = config.ticks?.major ?? {};
    const minor = config.ticks?.minor ?? {};
    const condensed = config.condensed === true;
    const labels = major.labels !== false;

    return html`
      <div class="forms">
        ${condensed
          ? html`<div class="hint">Compact mode uses fixed tick lengths and label size.</div>`
          : nothing}
        <div class="subheading">Major ticks</div>
        ${this._renderForm(['ticks', 'major'], MAJOR_TICK_SCHEMA(condensed, labels), {
          interval: major.interval,
          size: major.size,
          width: major.width,
          color: major.color,
          labels,
          labelFontSize: major.labelFontSize,
          labelSuffix: major.labelSuffix,
          labelColor: major.labelColor,
        })}
        <div class="subheading">Minor ticks</div>
        ${this._renderForm(['ticks', 'minor'], MINOR_TICK_SCHEMA(condensed), {
          count: minor.count,
          size: minor.size,
          width: minor.width,
          color: minor.color,
        })}
      </div>
    `;
  }

  // ---- Warnings ----

  private _notifyActions = memoize((services: HomeAssistant['services']): readonly string[] => [
    DEFAULT_NOTIFY_ACTION,
    ...Object.keys(services?.notify ?? {})
      .sort()
      .map((service) => `notify.${service}`),
  ]);

  private _renderWarnings(config: LinearGaugeCardConfig, warnings: WarningConfig[]): TemplateResult {
    const update = (idx: number, warning: WarningConfig) =>
      this._commit(setPath(config, ['warnings'], this._replace(warnings, idx, warning)));

    return html`
      <div class="forms">
        ${warnings.length
          ? html`
              <div class="list">
                ${warnings.map((warning, idx) => {
                  const key = `warning-${idx}`;
                  const open = this._open.has(key);
                  const notification = warning.notification;
                  const data: FormData = {
                    from: warning.from,
                    to: warning.to,
                    color: warning.color,
                    style: warning.style ?? 'fill',
                    cardBackgroundColor: warning.cardBackgroundColor,
                    headerTextColor: warning.headerTextColor,
                    notify_enabled: notification?.enabled === true,
                    notify_service: notification?.service ?? DEFAULT_NOTIFY_ACTION,
                    notify_title: notification?.title,
                    notify_message: notification?.message,
                  };
                  return html`
                    <details class="item" ?open=${open} @toggle=${(ev: Event) => this._toggled(ev, key)}>
                      <summary class="item-header">
                        ${this._renderSwatch(warning.color, (hex) => update(idx, { ...warning, color: hex }))}
                        <span class="item-title">${this._rangeLabel(warning)}</span>
                        <span class="summary">${labelOf(WARNING_STYLES, warning.style ?? 'fill')}</span>
                        ${notification?.enabled
                          ? html`<ha-svg-icon class="flag" .path=${mdiBellOutline}></ha-svg-icon>`
                          : nothing}
                        ${this._renderIconButton(mdiDeleteOutline, 'Remove warning range', () =>
                          this._removeWarning(idx),
                        )}
                        <ha-svg-icon class="chevron" .path=${mdiChevronDown}></ha-svg-icon>
                      </summary>
                      ${open
                        ? html`<div class="item-body">
                            ${this._renderItemForm(
                              WARNING_SCHEMA(data.notify_enabled as boolean, this._notifyActions(this.hass!.services)),
                              warning,
                              (item) => update(idx, item),
                              { data, apply: (item, changes) => this._applyWarning(item, changes) },
                            )}
                          </div>`
                        : nothing}
                    </details>
                  `;
                })}
              </div>
            `
          : html`<div class="hint">
              Warning ranges overlay part of the gauge and can tint the card or send a notification while
              the value is inside them.
            </div>`}
        <div class="actions">${this._renderButton(mdiPlus, 'Add warning range', () => this._addWarning())}</div>
      </div>
    `;
  }

  /**
   * Applies changes from the flat warning form to a warning: plain keys are
   * written as they are, the `notify_*` keys go into the nested `notification`.
   */
  private _applyWarning(item: Record<string, unknown>, changes: Changes): void {
    const plain: Changes = {};
    const notify: Changes = {};
    for (const [key, value] of Object.entries(changes)) {
      if (key.startsWith('notify_')) notify[key.slice('notify_'.length)] = value;
      else plain[key] = value;
    }
    this._assign(item, plain, { style: 'fill' });

    if (Object.keys(notify).length === 0) return;
    if (notify.enabled === false) {
      delete item.notification;
      return;
    }
    const notification: Record<string, unknown> = {
      ...(item.notification as WarningNotificationConfig | undefined),
    };
    this._assign(notification, notify, { service: DEFAULT_NOTIFY_ACTION });
    notification.enabled = true;
    item.notification = notification;
  }

  private _addWarning(): void {
    const config = this._config!;
    const warnings = config.warnings ?? [];
    const { min, max, range } = this._range();
    const from = this._snap(min + range * 0.8);
    this._open = new Set([...this._open, `warning-${warnings.length}`]);
    this._commit(setPath(config, ['warnings'], [...warnings, { from, to: max, color: 'red', style: 'hatch' }]));
  }

  private _removeWarning(idx: number): void {
    const config = this._config!;
    const warnings = config.warnings ?? [];
    // Row open-state is keyed by position, so close the rows that shift.
    this._open = new Set([...this._open].filter((key) => !key.startsWith('warning-')));
    this._commit(setPath(config, ['warnings'], this._without(warnings, idx)));
  }

  // ---- History ----

  private _renderHistory(config: LinearGaugeCardConfig): TemplateResult {
    const history = config.history ?? {};
    const enabled = history.enabled === true;
    const mode = history.mode ?? DEFAULT_HISTORY.mode;
    return html`
      <div class="forms">
        ${this._renderForm(['history'], HISTORY_SCHEMA(enabled, mode), {
          enabled,
          mode,
          hours: history.hours,
          minColor: history.minColor,
          maxColor: history.maxColor,
          avgColor: history.avgColor,
          dotColor: history.dotColor,
          dotSize: history.dotSize,
        })}
        ${enabled && mode === 'average'
          ? html`<div class="hint">Readings of exactly 0 are left out of the average.</div>`
          : nothing}
      </div>
    `;
  }

  // ---- Appearance ----

  private _renderAppearance(config: LinearGaugeCardConfig): TemplateResult {
    const display = config.display ?? {};
    const rounded = display.roundedEnds !== false;
    const background = display.backgroundColor;
    return this._renderForm(
      ['display'],
      APPEARANCE_SCHEMA(config.condensed === true, rounded),
      {
        trackColor: display.trackColor,
        thickness: display.thickness,
        roundedEnds: rounded,
        endRadius: display.endRadius ?? display.borderRadius,
        scale: display.scale,
        padding: display.padding,
        backgroundColor: background === 'none' ? undefined : background,
      },
      (target, changes) => {
        this._assign(target, changes, { roundedEnds: true });
        // `borderRadius` is the legacy name; the editor only writes `endRadius`.
        if ('endRadius' in changes) delete target.borderRadius;
      },
    );
  }

  // ---- Buttons ----

  private _renderButton(icon: string | undefined, label: string, onClick: () => void, plain = false): TemplateResult {
    return html`
      <button type="button" class="button ${plain ? 'plain' : ''}" @click=${onClick}>
        ${icon ? html`<ha-svg-icon .path=${icon}></ha-svg-icon>` : nothing}
        <span>${label}</span>
      </button>
    `;
  }

  private _renderIconButton(icon: string, label: string, onClick: () => void): TemplateResult {
    return html`
      <button
        type="button"
        class="icon-button"
        title=${label}
        aria-label=${label}
        @click=${(ev: Event) => {
          // Inside a <summary> a click would also toggle the row.
          ev.preventDefault();
          ev.stopPropagation();
          onClick();
        }}
      >
        <ha-svg-icon .path=${icon}></ha-svg-icon>
      </button>
    `;
  }

  // ---- Styles ----

  static styles = css`
    :host {
      display: block;
    }

    .editor,
    .forms {
      display: flex;
      flex-direction: column;
      gap: var(--ha-space-6, 24px);
    }

    .editor {
      gap: var(--ha-space-4, 16px);
    }

    ha-form {
      display: block;
    }

    .notice {
      padding: 16px;
      color: var(--secondary-text-color);
    }

    .notice.error {
      color: var(--error-color, #db4437);
    }

    /* ---- Collapsible sections (same look as Home Assistant's expansion panels) ---- */

    details {
      border: 1px solid var(--divider-color);
      border-radius: var(--ha-border-radius-md, 8px);
    }

    summary {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 48px;
      padding: 0 12px;
      cursor: pointer;
      user-select: none;
      list-style: none;
      border-radius: inherit;
      color: var(--primary-text-color);
    }

    summary::-webkit-details-marker {
      display: none;
    }

    summary:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: -2px;
    }

    summary .leading,
    summary .chevron,
    summary .flag {
      flex: none;
      color: var(--secondary-text-color);
    }

    summary .flag {
      --mdc-icon-size: 18px;
    }

    summary .title {
      flex: 1;
      min-width: 0;
      font-weight: var(--ha-font-weight-medium, 500);
    }

    summary .summary,
    .item-header .summary {
      flex: none;
      max-width: 50%;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      color: var(--secondary-text-color);
      font-size: var(--ha-font-size-s, 12px);
    }

    .chevron {
      transition: transform 0.2s ease;
    }

    details[open] > summary .chevron {
      transform: rotate(180deg);
    }

    .section-body {
      padding: 12px;
    }

    .subheading {
      margin-bottom: -12px;
      color: var(--secondary-text-color);
      font-size: var(--ha-font-size-s, 12px);
      font-weight: var(--ha-font-weight-medium, 500);
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    .hint {
      color: var(--secondary-text-color);
      font-size: var(--ha-font-size-s, 12px);
      line-height: 1.4;
    }

    .forms > .hint {
      margin-top: -12px;
    }

    .forms > .hint:first-child {
      margin-top: 0;
    }

    /* ---- Lists (segments, warning ranges) ---- */

    .list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .item {
      border: 1px solid var(--divider-color);
      border-radius: var(--ha-border-radius-md, 8px);
    }

    .segment,
    .segment-range,
    .segment-color {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    /* One line where there is room, range above color where there is not. */
    .segment {
      flex-wrap: wrap;
      row-gap: 4px;
    }

    .list.segments {
      gap: 12px;
    }

    .segment-range {
      flex: 1 1 150px;
    }

    .segment-color {
      flex: 1.3 1 240px;
      gap: 0;
    }

    .segment-color ha-form {
      margin-inline-end: 4px;
    }

    .segment ha-form {
      flex: 1;
      min-width: 0;
    }

    .item-header {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 44px;
    }

    summary.item-header {
      padding: 0 4px 0 12px;
    }

    .item-title {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      font-weight: var(--ha-font-weight-medium, 500);
      font-variant-numeric: tabular-nums;
    }

    .item-body {
      padding: 4px 12px 12px;
    }

    .swatch {
      position: relative;
      flex: none;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 1px solid var(--outline-color, var(--divider-color));
      box-sizing: border-box;
      cursor: pointer;
      overflow: hidden;
    }

    .swatch:focus-within {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }

    .swatch input,
    .color-button input {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0;
      border: 0;
      opacity: 0;
      cursor: pointer;
    }

    .strip {
      position: relative;
      height: 10px;
      overflow: hidden;
      border-radius: 5px;
      background: var(--divider-color);
    }

    .strip span {
      position: absolute;
      top: 0;
      bottom: 0;
    }

    .strip-ends {
      display: flex;
      justify-content: space-between;
      margin-top: 4px;
      color: var(--secondary-text-color);
      font-size: var(--ha-font-size-s, 12px);
      font-variant-numeric: tabular-nums;
    }

    /* ---- Buttons ---- */

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .list + .actions,
    .forms > .hint + .actions {
      margin-top: -12px;
    }

    button {
      font: inherit;
      cursor: pointer;
      border: 0;
      -webkit-tap-highlight-color: transparent;
    }

    .button {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 36px;
      padding: 0 16px 0 12px;
      border-radius: 18px;
      color: var(--primary-color);
      background: color-mix(in srgb, var(--primary-color) 14%, transparent);
      font-size: var(--ha-font-size-m, 14px);
      font-weight: var(--ha-font-weight-medium, 500);
      transition: background-color 0.15s ease;
    }

    .button.plain {
      padding: 0 16px;
      color: var(--primary-text-color);
      background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    }

    .button:hover {
      background: color-mix(in srgb, var(--primary-color) 22%, transparent);
    }

    .button.plain:hover {
      background: color-mix(in srgb, var(--primary-text-color) 14%, transparent);
    }

    .button ha-svg-icon {
      --mdc-icon-size: 20px;
    }

    .icon-button {
      flex: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      color: var(--secondary-text-color);
      background: transparent;
      transition: background-color 0.15s ease;
    }

    .icon-button:hover {
      color: var(--error-color, #db4437);
      background: color-mix(in srgb, var(--error-color, #db4437) 12%, transparent);
    }

    .color-button {
      position: relative;
      overflow: hidden;
      cursor: pointer;
    }

    .color-button:hover {
      color: var(--primary-color);
      background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    }

    .color-button:focus-within {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }

    .button:focus-visible,
    .icon-button:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }

    .icon-button ha-svg-icon {
      --mdc-icon-size: 20px;
    }
  `;
}

if (!customElements.get(EDITOR_TAG)) {
  customElements.define(EDITOR_TAG, LinearGaugeCardEditor);
}
