// ---- Home Assistant type stubs ----
// Only the parts of the frontend API this card relies on. Everything that was
// added to Home Assistant over time is optional so the card can feature-detect.

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown> & {
    friendly_name?: string;
    unit_of_measurement?: string;
    icon?: string;
    device_class?: string;
  };
  last_changed: string;
  last_updated: string;
}

export interface ValuePart {
  type: string;
  value: string;
}

export interface HassLocale {
  language: string;
  number_format?: string;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  locale?: HassLocale;
  language?: string;
  services?: Record<string, Record<string, unknown>>;
  /** Entity registry entries known to the frontend. */
  entities?: Record<string, { display_precision?: number | null }>;
  localize?: (key: string, ...args: unknown[]) => string;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: Record<string, unknown>,
  ) => Promise<unknown>;
  callWS: <T>(msg: Record<string, unknown>) => Promise<T>;
  formatEntityState?: (stateObj: HassEntity, state?: string) => string;
  formatEntityStateToParts?: (stateObj: HassEntity, state?: string) => ValuePart[];
}

// ---- Action types ----
// Mirrors Home Assistant's dashboard action config. The card never interprets
// these itself: they are handed to Home Assistant through the `hass-action`
// event, so every action type the frontend supports works here too.

export interface ActionConfig {
  action: string;
  [key: string]: unknown;
}

// ---- Card config types ----

export interface TicksConfig {
  major?: MajorTickConfig;
  minor?: MinorTickConfig;
}

export interface MajorTickConfig {
  /** Distance between major ticks. Omit for an automatic interval, 0 hides the scale. */
  interval?: number;
  size?: number;
  width?: number;
  color?: string;
  labels?: boolean;
  labelFontSize?: number;
  labelColor?: string;
  labelSuffix?: string;
}

export interface MinorTickConfig {
  count?: number;
  size?: number;
  width?: number;
  color?: string;
}

export interface SegmentConfig {
  from: number;
  to: number;
  color: string;
  label?: string;
}

export interface WarningNotificationConfig {
  enabled: boolean;
  title?: string;
  message?: string;
  service?: string;
}

export interface WarningConfig {
  from: number;
  to: number;
  color: string;
  label?: string;
  style?: 'fill' | 'hatch' | 'border';
  cardBackgroundColor?: string;
  headerTextColor?: string;
  notification?: WarningNotificationConfig;
}

export type DialStyle = 'needle' | 'line' | 'triangle' | 'dot' | 'bar-fill';

/**
 * `above` and `inside` are accepted for backwards compatibility:
 * `above` behaves like `right`, `inside` hides the value.
 */
export type ValuePosition =
  | 'right'
  | 'left'
  | 'below'
  | 'box-start'
  | 'box-end'
  | 'above'
  | 'inside';

export interface DialConfig {
  style?: DialStyle;
  color?: string;
  size?: number;
  length?: number;
  showValue?: boolean;
  valueFontSize?: number;
  valuePosition?: ValuePosition;
  valueColor?: string;
}

export interface HistoryConfig {
  enabled?: boolean;
  hours?: number;
  mode?: 'minmax' | 'dots' | 'both' | 'average';
  avgColor?: string;
  dotColor?: string;
  dotSize?: number;
  minColor?: string;
  maxColor?: string;
}

export interface DisplayConfig {
  backgroundColor?: string;
  trackColor?: string;
  segmentFill?: 'solid' | 'gradient';
  /** 0–1. Omit to dim segments automatically behind a bar fill. */
  segmentOpacity?: number;
  roundedEnds?: boolean;
  endRadius?: number;
  /** Legacy alias for `endRadius`. */
  borderRadius?: number;
  /** Track thickness in gauge units. */
  thickness?: number;
  /** Fixed pixels-per-unit. Omit to scale the gauge with the card width. */
  scale?: number;
  padding?: number;
}

export interface GridOptionsConfig {
  columns?: number | 'full';
  rows?: number | 'auto';
}

export interface LinearGaugeCardConfig {
  type: string;
  entity: string;
  name?: string | false;
  show_name?: boolean;
  condensed?: boolean;
  start_at_zero?: boolean;
  unit?: string;
  min?: number;
  max?: number;
  orientation?: 'horizontal' | 'vertical';
  /** Gauge length in px for the vertical orientation (outside fixed-height grids). */
  height?: number;
  ticks?: TicksConfig;
  segments?: SegmentConfig[];
  warnings?: WarningConfig[];
  dial?: DialConfig;
  history?: HistoryConfig;
  display?: DisplayConfig;
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
  double_tap_action?: ActionConfig;
  grid_options?: GridOptionsConfig;
}

// ---- History data types ----

export interface HistoryData {
  min: number;
  max: number;
  values: { time: number; value: number }[];
}

// ---- Lovelace interfaces ----

export interface LovelaceGridOptions {
  columns?: number | 'full';
  rows?: number | 'auto';
  min_columns?: number;
  max_columns?: number;
  min_rows?: number;
  max_rows?: number;
}

export interface LovelaceCardEditor extends HTMLElement {
  hass?: HomeAssistant;
  setConfig(config: LinearGaugeCardConfig): void;
}
