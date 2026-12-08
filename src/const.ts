import {
  DialConfig,
  HistoryConfig,
  DisplayConfig,
  MajorTickConfig,
  MinorTickConfig,
} from './types';

export const CARD_VERSION = '1.1.0';

export const CARD_TAG = 'linear-gauge-card';
export const EDITOR_TAG = 'linear-gauge-card-editor';
export const CARD_NAME = 'Linear Gauge Card';
export const DOCS_URL = 'https://github.com/maeneak/linear-gauge-ha';

export const DEFAULT_MIN = 0;
export const DEFAULT_MAX = 100;

/** `interval` has no default: when it is omitted a readable step is derived from the range. */
export const DEFAULT_MAJOR_TICK: Required<Omit<MajorTickConfig, 'interval'>> = {
  size: 12,
  width: 2,
  color: 'var(--primary-text-color)',
  labels: true,
  labelFontSize: 11,
  labelColor: 'var(--primary-text-color)',
  labelSuffix: '',
};

export const DEFAULT_MINOR_TICK: Required<MinorTickConfig> = {
  count: 4,
  size: 6,
  width: 1,
  color: 'var(--secondary-text-color)',
};

export const DEFAULT_DIAL: Required<DialConfig> = {
  style: 'bar-fill',
  color: 'var(--primary-color)',
  size: 4,
  length: 14,
  showValue: true,
  valueFontSize: 14,
  valuePosition: 'right',
  valueColor: 'var(--primary-text-color)',
};

export const DEFAULT_HISTORY: Required<HistoryConfig> = {
  enabled: false,
  hours: 24,
  mode: 'minmax',
  // Theme color names, so the markers follow the active theme.
  avgColor: 'purple',
  dotColor: 'accent',
  dotSize: 3,
  minColor: 'blue',
  maxColor: 'red',
};

/**
 * Only the options with a fixed default. `segmentOpacity`, `scale` and
 * `thickness` are automatic unless set; `padding` and `backgroundColor` fall
 * back to the card's own styles.
 */
export const DEFAULT_DISPLAY: Required<
  Pick<DisplayConfig, 'trackColor' | 'segmentFill' | 'roundedEnds' | 'endRadius'>
> = {
  trackColor: 'var(--divider-color, rgba(127,127,127,0.3))',
  segmentFill: 'solid',
  roundedEnds: true,
  endRadius: 4,
};

/** Segment opacity used behind a bar fill so the fill stays readable. */
export const BAR_FILL_SEGMENT_OPACITY = 0.3;

// Preset colors offered when adding segments in the editor.
export const PRESET_COLORS = [
  '#4CAF50', // green
  '#8BC34A', // light green
  '#FFEB3B', // yellow
  '#FF9800', // orange
  '#F44336', // red
  '#2196F3', // blue
  '#9C27B0', // purple
  '#00BCD4', // cyan
  '#795548', // brown
  '#607D8B', // blue-grey
];

// ---- Gauge geometry (drawing units; 1 unit = 1px at scale 1) ----

export const TRACK_THICKNESS = 12;
export const TRACK_THICKNESS_CONDENSED = 8;

/** Width of the horizontal drawing when the gauge scales with the card. */
export const REFERENCE_LENGTH = 300;
/** Default gauge length for the vertical orientation, in px. */
export const VERTICAL_LENGTH = 250;

/** Section-grid geometry used to translate pixel heights into rows. */
export const GRID_ROW_HEIGHT = 56;
export const GRID_ROW_GAP = 8;
