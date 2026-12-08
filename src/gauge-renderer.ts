import { svg, nothing, TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { cssColor } from './colors';
import {
  BAR_FILL_SEGMENT_OPACITY,
  DEFAULT_DIAL,
  DEFAULT_DISPLAY,
  DEFAULT_HISTORY,
  DEFAULT_MAJOR_TICK,
  DEFAULT_MAX,
  DEFAULT_MIN,
  DEFAULT_MINOR_TICK,
  REFERENCE_LENGTH,
  TRACK_THICKNESS,
  TRACK_THICKNESS_CONDENSED,
} from './const';
import { HistoryData, LinearGaugeCardConfig, SegmentConfig } from './types';
import { clamp, decimalsOf, scaleStep, tickOrigin, toNumber, withDefaults } from './utils';

// Average glyph width of a tick label, in em. Only used to reserve space.
const LABEL_CHAR_WIDTH = 0.58;
// Closest two major / minor ticks may sit before the scale is thinned out.
const MIN_MAJOR_SPACING = 3;
const MIN_MINOR_SPACING = 1.75;
const LABEL_SKIPS = [1, 2, 5, 10, 20, 50, 100];
const HISTORY_MARKER_SIZE = 3;
const MAX_HISTORY_DOTS = 50;

// ---- Layout ----

/**
 * Gauge geometry in drawing units. The gauge is described along two axes so
 * both orientations share one renderer:
 *  - the *axis* runs along the track (x when horizontal, y when vertical);
 *  - the *cross* axis runs across it, measured from the track's free edge
 *    (top / right) towards the scale (bottom / left).
 */
export interface GaugeLayout {
  vertical: boolean;
  condensed: boolean;
  min: number;
  max: number;
  /** viewBox size */
  width: number;
  height: number;
  /** Track start and length along the axis */
  axisStart: number;
  length: number;
  /** Coordinate of the track's free edge on the cross axis */
  crossStart: number;
  thickness: number;
  radius: number;
  /** Scale: major ticks sit at `tickOrigin + i * majorStep` for i from `tickFirst` to `tickLast`. */
  majorStep: number;
  tickOrigin: number;
  tickFirst: number;
  tickLast: number;
  majorSize: number;
  minorCount: number;
  minorSize: number;
  tickGap: number;
  labels: boolean;
  labelFontSize: number;
  labelSkip: number;
  labelDecimals: number;
}

function resolveRange(config: LinearGaugeCardConfig): { min: number; max: number } {
  const min = toNumber(config.min, DEFAULT_MIN);
  const max = toNumber(config.max, DEFAULT_MAX);
  return { min, max: max > min ? max : min };
}

function resolveEndRadius(config: LinearGaugeCardConfig): number {
  const display = config.display ?? {};
  if (display.roundedEnds === false) return 0;
  const radius = toNumber(display.endRadius ?? display.borderRadius, DEFAULT_DISPLAY.endRadius);
  return Math.max(0, radius);
}

/**
 * Major tick spacing. An explicit interval is honoured unless it would pack
 * the ticks into a solid band, in which case a readable one is derived.
 */
function resolveMajorStep(interval: unknown, min: number, max: number, length: number): number {
  const range = max - min;
  if (!(range > 0)) return 0;
  if (interval !== undefined && interval !== null && interval !== '') {
    const explicit = Number(interval);
    if (!(explicit > 0)) return 0; // 0 hides the scale
    if (range / explicit <= length / MIN_MAJOR_SPACING) return explicit;
  }
  return scaleStep(min, max);
}

export function formatTick(value: number, decimals: number): string {
  const rounded = Number(value.toFixed(Math.min(decimals + 2, 8)));
  return Number.isInteger(rounded) ? rounded.toString() : rounded.toFixed(Math.max(1, decimals));
}

function dialAxisExtent(style: string, size: number): number {
  switch (style) {
    case 'needle':
      return Math.max(4, size + 1);
    case 'triangle':
    case 'dot':
      return size;
    case 'line':
      return size / 2;
    default:
      return 0;
  }
}

/**
 * @param axisLength space available along the gauge axis, in drawing units
 */
export function computeLayout(
  config: LinearGaugeCardConfig,
  axisLength: number = REFERENCE_LENGTH,
): GaugeLayout {
  const vertical = config.orientation === 'vertical';
  const condensed = config.condensed === true;
  const { min, max } = resolveRange(config);
  const range = max - min;

  const major = withDefaults(DEFAULT_MAJOR_TICK, config.ticks?.major);
  const minor = withDefaults(DEFAULT_MINOR_TICK, config.ticks?.minor);
  const dial = withDefaults(DEFAULT_DIAL, config.dial);
  const history = withDefaults(DEFAULT_HISTORY, config.history);

  const thickness = clamp(
    toNumber(config.display?.thickness, condensed ? TRACK_THICKNESS_CONDENSED : TRACK_THICKNESS),
    2,
    80,
  );
  const tickGap = condensed ? 1 : 2;
  const majorSize = condensed ? 6 : Math.max(0, toNumber(major.size, DEFAULT_MAJOR_TICK.size));
  const minorSize = condensed ? 4 : Math.max(0, toNumber(minor.size, DEFAULT_MINOR_TICK.size));
  const labelFontSize = condensed
    ? 9
    : Math.max(4, toNumber(major.labelFontSize, DEFAULT_MAJOR_TICK.labelFontSize));
  const dialSize = Math.max(0, toNumber(dial.size, DEFAULT_DIAL.size));
  const dialLength = Math.max(1, toNumber(dial.length, DEFAULT_DIAL.length));
  const minPad = condensed ? 4 : 8;

  // -- Scale
  const majorStep = resolveMajorStep(
    config.ticks?.major?.interval,
    min,
    max,
    Math.max(10, axisLength - minPad * 2),
  );
  // Ticks are counted from zero when the range includes it, so 0 always gets
  // one; the ends of the track then only get a tick if the step lands on them.
  const origin = tickOrigin(min, max);
  const tickFirst = majorStep > 0 ? Math.ceil((min - origin) / majorStep - 1e-6) : 0;
  const tickLast = majorStep > 0 ? Math.floor((max - origin) / majorStep + 1e-6) : -1;
  const labelDecimals = majorStep > 0 ? Math.max(decimalsOf(majorStep), decimalsOf(origin)) : 0;
  const labels = majorStep > 0 && major.labels !== false;
  const suffixLength = String(major.labelSuffix ?? '').length;

  let widestLabel = 0;
  let endLabel = 0;
  if (labels) {
    for (let i = tickFirst; i <= tickLast; i++) {
      const chars = formatTick(origin + i * majorStep, labelDecimals).length + suffixLength;
      widestLabel = Math.max(widestLabel, chars);
      if (i === tickFirst || i === tickLast) endLabel = Math.max(endLabel, chars);
    }
  }
  const labelWidth = (chars: number) => chars * LABEL_CHAR_WIDTH * labelFontSize;

  // -- Along the axis: leave room for end labels and the indicator
  const endLabelExtent = labels ? (vertical ? labelFontSize : labelWidth(endLabel)) / 2 + 1 : 0;
  const pad = Math.min(
    Math.max(minPad, endLabelExtent, dialAxisExtent(dial.style, dialSize) + 1),
    axisLength / 4,
  );
  const length = Math.max(1, axisLength - pad * 2);

  // -- Thin out what does not fit
  const spacing = majorStep > 0 ? (majorStep / range) * length : 0;
  let labelSkip = 1;
  if (labels && spacing > 0) {
    const needed = (vertical ? labelFontSize + 2 : labelWidth(widestLabel) + 4) / spacing;
    labelSkip = LABEL_SKIPS.find((skip) => skip >= needed) ?? Math.ceil(needed);
  }

  let minorCount = 0;
  const requestedMinor = majorStep > 0 ? Math.max(0, Math.floor(toNumber(minor.count, 0))) : 0;
  if (requestedMinor > 0 && minorSize > 0) {
    // Fall back to a coarser subdivision that still lands on round values.
    for (let divisions = requestedMinor + 1; divisions >= 2; divisions--) {
      if ((requestedMinor + 1) % divisions === 0 && spacing / divisions >= MIN_MINOR_SPACING) {
        minorCount = divisions - 1;
        break;
      }
    }
  }

  // -- Across the axis
  const tickLength = majorStep > 0 ? Math.max(majorSize, minorCount > 0 ? minorSize : 0) : 0;
  let scaleExtent = tickLength > 0 ? tickGap + tickLength : 0;
  if (labels) {
    scaleExtent += vertical ? 3 + labelWidth(widestLabel) + 1 : labelFontSize + 3;
  } else if (scaleExtent > 0) {
    scaleExtent += 1;
  }

  let free = 1;
  let dialExtent = 0;
  switch (dial.style) {
    case 'needle':
      free = 2;
      dialExtent = dialLength + dialSize / 2 + 1;
      break;
    case 'line':
      free = Math.max(free, dialSize / 2 + 0.5);
      dialExtent = dialLength + dialSize / 2 + 1;
      break;
    case 'dot':
      free = Math.max(free, dialSize - thickness / 2 + 1);
      dialExtent = thickness / 2 + dialSize + 1;
      break;
    case 'triangle':
      if (vertical) free = Math.max(free, 2 + dialSize * 1.5 + 1);
      else dialExtent = thickness + 2 + dialSize * 1.5 + 1;
      break;
  }
  if (history.enabled && history.mode !== 'dots') {
    free = Math.max(free, 2 + HISTORY_MARKER_SIZE * 1.8 + 1);
  }
  if (history.enabled && (history.mode === 'dots' || history.mode === 'both')) {
    const dotSize = Math.max(0, toNumber(history.dotSize, DEFAULT_HISTORY.dotSize));
    free = Math.max(free, dotSize - thickness / 2 + 1);
  }

  const cross = free + Math.max(thickness + scaleExtent, dialExtent);

  return {
    vertical,
    condensed,
    min,
    max,
    width: vertical ? cross : axisLength,
    height: vertical ? axisLength : cross,
    axisStart: pad,
    length,
    crossStart: vertical ? cross - free : free,
    thickness,
    radius: resolveEndRadius(config),
    majorStep,
    tickOrigin: origin,
    tickFirst,
    tickLast,
    majorSize,
    minorCount,
    minorSize,
    tickGap,
    labels,
    labelFontSize,
    labelSkip,
    labelDecimals,
  };
}

/** Size of the gauge across its axis, in drawing units (independent of its length). */
export function crossSize(config: LinearGaugeCardConfig): number {
  const layout = computeLayout(config);
  return layout.vertical ? layout.width : layout.height;
}

// ---- Geometry helpers ----

/** Maps a data value to a position along the gauge axis. */
export function valueToPos(value: number, layout: GaugeLayout): number {
  const range = layout.max - layout.min;
  const ratio = range > 0 ? clamp((value - layout.min) / range, 0, 1) : 0;
  return layout.vertical
    ? layout.axisStart + (1 - ratio) * layout.length
    : layout.axisStart + ratio * layout.length;
}

/** Converts (axis, cross) to SVG (x, y). */
function pt(layout: GaugeLayout, axis: number, cross: number): [number, number] {
  return layout.vertical ? [layout.crossStart - cross, axis] : [axis, layout.crossStart + cross];
}

function points(layout: GaugeLayout, coords: [number, number][]): string {
  return coords.map(([axis, cross]) => pt(layout, axis, cross).join(',')).join(' ');
}

function box(layout: GaugeLayout, axis0: number, axis1: number, cross0: number, cross1: number) {
  const [x0, y0] = pt(layout, axis0, cross0);
  const [x1, y1] = pt(layout, axis1, cross1);
  return {
    x: Math.min(x0, x1),
    y: Math.min(y0, y1),
    width: Math.abs(x1 - x0),
    height: Math.abs(y1 - y0),
  };
}

function trackBox(layout: GaugeLayout) {
  return box(layout, layout.axisStart, layout.axisStart + layout.length, 0, layout.thickness);
}

function rangeBox(layout: GaugeLayout, from: number, to: number) {
  const start = valueToPos(Math.max(from, layout.min), layout);
  const end = valueToPos(Math.min(to, layout.max), layout);
  return box(layout, start, end, 0, layout.thickness);
}

// ---- Track, segments, warnings ----

function renderTrack(config: LinearGaugeCardConfig, layout: GaugeLayout): TemplateResult {
  const display = withDefaults(DEFAULT_DISPLAY, config.display);
  const b = trackBox(layout);
  return svg`
    <rect
      class="gauge-track"
      x=${b.x} y=${b.y} width=${b.width} height=${b.height}
      rx=${layout.radius} ry=${layout.radius}
      fill=${cssColor(display.trackColor)}
    />
  `;
}

function segmentOpacity(config: LinearGaugeCardConfig): number {
  const configured = config.display?.segmentOpacity;
  if (configured !== undefined && configured !== null) {
    return clamp(toNumber(configured, 1), 0, 1);
  }
  const style = config.dial?.style ?? DEFAULT_DIAL.style;
  return style === 'bar-fill' ? BAR_FILL_SEGMENT_OPACITY : 1;
}

function renderSegments(
  config: LinearGaugeCardConfig,
  layout: GaugeLayout,
  id: string,
): TemplateResult | typeof nothing {
  const segments = config.segments ?? [];
  if (segments.length === 0) return nothing;

  const gradient = config.display?.segmentFill === 'gradient';
  const defs: TemplateResult[] = [];

  const rects = segments.map((segment, idx) => {
    const b = rangeBox(layout, toNumber(segment.from, layout.min), toNumber(segment.to, layout.max));
    const color = cssColor(segment.color);
    let fill = color;
    if (gradient) {
      const gradientId = `${id}-seg-${idx}`;
      const next = cssColor(segments[idx + 1]?.color ?? segment.color);
      defs.push(svg`
        <linearGradient
          id=${gradientId}
          x1="0" y1=${layout.vertical ? 1 : 0} x2=${layout.vertical ? 0 : 1} y2="0"
        >
          <stop offset="0" stop-color=${color} />
          <stop offset="1" stop-color=${next} />
        </linearGradient>
      `);
      fill = `url(#${gradientId})`;
    }
    return svg`<rect x=${b.x} y=${b.y} width=${b.width} height=${b.height} fill=${fill} />`;
  });

  return svg`
    ${defs.length ? svg`<defs>${defs}</defs>` : nothing}
    <g class="gauge-segments" clip-path="url(#${id}-clip)" opacity=${segmentOpacity(config)}>
      ${rects}
    </g>
  `;
}

function renderWarnings(
  config: LinearGaugeCardConfig,
  layout: GaugeLayout,
  id: string,
): TemplateResult | typeof nothing {
  const warnings = config.warnings ?? [];
  if (warnings.length === 0) return nothing;

  const patterns: TemplateResult[] = [];
  const rects = warnings.map((warning, idx) => {
    const b = rangeBox(layout, toNumber(warning.from, layout.min), toNumber(warning.to, layout.max));
    const color = cssColor(warning.color, 'var(--error-color)');
    const style = warning.style ?? 'fill';

    if (style === 'hatch') {
      const patternId = `${id}-hatch-${idx}`;
      patterns.push(svg`
        <pattern id=${patternId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke=${color} stroke-width="2" />
        </pattern>
      `);
      return svg`<rect x=${b.x} y=${b.y} width=${b.width} height=${b.height} fill="url(#${patternId})" />`;
    }
    if (style === 'border') {
      return svg`<rect x=${b.x} y=${b.y} width=${b.width} height=${b.height}
        fill="none" stroke=${color} stroke-width="1.5" />`;
    }
    return svg`<rect x=${b.x} y=${b.y} width=${b.width} height=${b.height} fill=${color} fill-opacity="0.3" />`;
  });

  return svg`
    ${patterns.length ? svg`<defs>${patterns}</defs>` : nothing}
    <g class="gauge-warnings" clip-path="url(#${id}-clip)">${rects}</g>
  `;
}

// ---- Scale ----

function renderTicks(config: LinearGaugeCardConfig, layout: GaugeLayout): TemplateResult | typeof nothing {
  if (layout.majorStep <= 0) return nothing;

  const major = withDefaults(DEFAULT_MAJOR_TICK, config.ticks?.major);
  const minor = withDefaults(DEFAULT_MINOR_TICK, config.ticks?.minor);
  const { min, max, majorStep, tickOrigin: origin, tickFirst, tickLast, thickness, tickGap } = layout;
  const tickStart = thickness + tickGap;
  const epsilon = (max - min) * 1e-9;

  const majorColor = cssColor(major.color);
  const minorColor = cssColor(minor.color);
  const labelColor = cssColor(major.labelColor);
  const suffix = String(major.labelSuffix ?? '');

  const majorTicks: TemplateResult[] = [];
  const minorTicks: TemplateResult[] = [];
  const tickLabels: TemplateResult[] = [];

  // Starts one step before the first major tick, so minor ticks also fill a
  // partial interval at the start of the track.
  for (let i = tickFirst - 1; i <= tickLast; i++) {
    const value = origin + i * majorStep;

    if (i >= tickFirst) {
      const pos = valueToPos(value, layout);

      if (layout.majorSize > 0) {
        const [x1, y1] = pt(layout, pos, tickStart);
        const [x2, y2] = pt(layout, pos, tickStart + layout.majorSize);
        majorTicks.push(svg`<line x1=${x1} y1=${y1} x2=${x2} y2=${y2} />`);
      }

      // Thinned labels are counted from the origin too, so 0 keeps its label.
      if (layout.labels && i % layout.labelSkip === 0) {
        const text = `${formatTick(value, layout.labelDecimals)}${suffix}`;
        const labelStart = tickStart + layout.majorSize;
        if (layout.vertical) {
          const [x, y] = pt(layout, pos, labelStart + 3);
          tickLabels.push(
            svg`<text class="tick-label" x=${x} y=${y} dy="0.35em" text-anchor="end">${text}</text>`,
          );
        } else {
          const [x, y] = pt(layout, pos, labelStart + layout.labelFontSize);
          tickLabels.push(svg`<text class="tick-label" x=${x} y=${y} text-anchor="middle">${text}</text>`);
        }
      }
    }

    for (let k = 1; k <= layout.minorCount; k++) {
      const minorValue = value + (majorStep * k) / (layout.minorCount + 1);
      if (minorValue < min - epsilon) continue;
      if (minorValue > max + epsilon) break;
      const minorPos = valueToPos(minorValue, layout);
      const [x1, y1] = pt(layout, minorPos, tickStart);
      const [x2, y2] = pt(layout, minorPos, tickStart + layout.minorSize);
      minorTicks.push(svg`<line x1=${x1} y1=${y1} x2=${x2} y2=${y2} />`);
    }
  }

  return svg`
    <g class="major-ticks" stroke=${majorColor} stroke-width=${toNumber(major.width, DEFAULT_MAJOR_TICK.width)}>
      ${majorTicks}
    </g>
    <g class="minor-ticks" stroke=${minorColor} stroke-width=${toNumber(minor.width, DEFAULT_MINOR_TICK.width)}>
      ${minorTicks}
    </g>
    <g class="tick-labels" fill=${labelColor} font-size=${layout.labelFontSize}>${tickLabels}</g>
  `;
}

// ---- Indicator ----

function segmentColorAt(value: number, segments: SegmentConfig[]): string | undefined {
  return segments.find((segment) => value >= segment.from && value <= segment.to)?.color;
}

export function resolveDialColor(value: number, config: LinearGaugeCardConfig): string {
  const color = config.dial?.color ?? DEFAULT_DIAL.color;
  if (color !== 'segment') return cssColor(color);
  return cssColor(segmentColorAt(value, config.segments ?? []), 'var(--primary-color)');
}

function barStartValue(config: LinearGaugeCardConfig, layout: GaugeLayout): number {
  // Fill from zero only when zero sits inside the gauge range.
  return config.start_at_zero && layout.min <= 0 && layout.max >= 0 ? 0 : layout.min;
}

function renderBar(
  value: number,
  config: LinearGaugeCardConfig,
  layout: GaugeLayout,
  id: string,
): TemplateResult {
  const start = valueToPos(barStartValue(config, layout), layout);
  const end = valueToPos(value, layout);
  const offset = Math.min(start, end);
  const size = Math.abs(end - start);
  const color = resolveDialColor(value, config);

  // A unit-sized rect moved with a CSS transform, so value changes animate.
  const unit = layout.vertical
    ? { x: layout.crossStart - layout.thickness, y: 0, width: layout.thickness, height: 1 }
    : { x: 0, y: layout.crossStart, width: 1, height: layout.thickness };
  const transform = layout.vertical
    ? `translate(0px, ${offset}px) scaleY(${size})`
    : `translate(${offset}px, 0px) scaleX(${size})`;

  return svg`
    <g clip-path="url(#${id}-clip)">
      <rect
        class="gauge-dial gauge-dial-bar"
        x=${unit.x} y=${unit.y} width=${unit.width} height=${unit.height}
        style=${styleMap({ transform, fill: color })}
      />
    </g>
  `;
}

function renderIndicator(
  value: number,
  config: LinearGaugeCardConfig,
  layout: GaugeLayout,
): TemplateResult | typeof nothing {
  const dial = withDefaults(DEFAULT_DIAL, config.dial);
  const size = Math.max(0, toNumber(dial.size, DEFAULT_DIAL.size));
  const length = Math.max(1, toNumber(dial.length, DEFAULT_DIAL.length));
  const color = resolveDialColor(value, config);
  const { thickness } = layout;

  // Shapes are drawn at axis position 0 and moved into place by the group transform.
  let shape: TemplateResult;
  switch (dial.style) {
    case 'needle': {
      const halfWidth = Math.max(4, size + 1);
      const depth = Math.min(thickness - 1, Math.max(5, size + 3));
      const [x1, y1] = pt(layout, 0, 0);
      const [x2, y2] = pt(layout, 0, length);
      shape = svg`
        <line class="gauge-dial-needle" x1=${x1} y1=${y1} x2=${x2} y2=${y2}
          stroke-width=${size} stroke-linecap="round" />
        <polygon points=${points(layout, [[-halfWidth, -1], [halfWidth, -1], [0, depth]])} stroke="none" />
      `;
      break;
    }
    case 'line': {
      const [x1, y1] = pt(layout, 0, 0);
      const [x2, y2] = pt(layout, 0, length);
      shape = svg`<line class="gauge-dial-line" x1=${x1} y1=${y1} x2=${x2} y2=${y2}
        stroke-width=${size} stroke-linecap="round" />`;
      break;
    }
    case 'triangle': {
      // Below the track when horizontal, on the free (right) side when vertical.
      const tip = layout.vertical ? -2 : thickness + 2;
      const base = layout.vertical ? tip - size * 1.5 : tip + size * 1.5;
      shape = svg`<polygon class="gauge-dial-triangle"
        points=${points(layout, [[-size, base], [size, base], [0, tip]])} stroke="none" />`;
      break;
    }
    case 'dot': {
      const [cx, cy] = pt(layout, 0, thickness / 2);
      shape = svg`<circle class="gauge-dial-dot" cx=${cx} cy=${cy} r=${size} stroke="none" />`;
      break;
    }
    default:
      return nothing;
  }

  const pos = valueToPos(value, layout);
  const transform = layout.vertical ? `translate(0px, ${pos}px)` : `translate(${pos}px, 0px)`;
  return svg`
    <g class="gauge-dial" style=${styleMap({ transform, fill: color, stroke: color })}>${shape}</g>
  `;
}

// ---- History markers ----

function renderHistory(
  history: HistoryData | null,
  config: LinearGaugeCardConfig,
  layout: GaugeLayout,
): TemplateResult | typeof nothing {
  if (!history) return nothing;
  const h = withDefaults(DEFAULT_HISTORY, config.history);
  if (!h.enabled) return nothing;

  const parts: TemplateResult[] = [];
  const size = HISTORY_MARKER_SIZE;
  const marker = (value: number, color: string, cls: string) => {
    const pos = valueToPos(value, layout);
    const tip = -2;
    const base = tip - size * 1.8;
    return svg`<polygon class=${cls} fill=${cssColor(color)}
      points=${points(layout, [[pos - size, base], [pos + size, base], [pos, tip]])} />`;
  };

  if (h.mode === 'minmax' || h.mode === 'both') {
    parts.push(marker(history.min, h.minColor, 'history-min'));
    parts.push(marker(history.max, h.maxColor, 'history-max'));
  }

  if (h.mode === 'average') {
    // Zero readings are treated as "off" and left out of the average.
    const values = history.values.filter((entry) => Number.isFinite(entry.value) && entry.value !== 0);
    if (values.length > 0) {
      const average = values.reduce((sum, entry) => sum + entry.value, 0) / values.length;
      parts.push(marker(average, h.avgColor, 'history-avg'));
    }
  }

  if ((h.mode === 'dots' || h.mode === 'both') && history.values.length > 0) {
    const step = Math.max(1, Math.ceil(history.values.length / MAX_HISTORY_DOTS));
    const radius = Math.max(0, toNumber(h.dotSize, DEFAULT_HISTORY.dotSize));
    const color = cssColor(h.dotColor);
    for (let i = 0; i < history.values.length; i += step) {
      const [cx, cy] = pt(layout, valueToPos(history.values[i].value, layout), layout.thickness / 2);
      parts.push(svg`<circle class="history-dot" cx=${cx} cy=${cy} r=${radius} fill=${color} opacity="0.6" />`);
    }
  }

  return svg`<g class="history-markers">${parts}</g>`;
}

// ---- Entry point ----

export interface RenderGaugeOptions {
  config: LinearGaugeCardConfig;
  layout: GaugeLayout;
  /** Unique per card instance; prefixes SVG ids. */
  id: string;
  /** `null` draws the empty gauge (unavailable entity). */
  value: number | null;
  history: HistoryData | null;
}

export function renderGauge({ config, layout, id, value, history }: RenderGaugeOptions): TemplateResult {
  const clip = trackBox(layout);
  const barFill = (config.dial?.style ?? DEFAULT_DIAL.style) === 'bar-fill';

  return svg`
    <defs>
      <clipPath id="${id}-clip">
        <rect x=${clip.x} y=${clip.y} width=${clip.width} height=${clip.height}
          rx=${layout.radius} ry=${layout.radius} />
      </clipPath>
    </defs>
    ${renderTrack(config, layout)}
    ${value === null
      ? nothing
      : svg`
          ${renderSegments(config, layout, id)}
          ${renderWarnings(config, layout, id)}
          ${barFill ? renderBar(value, config, layout, id) : nothing}
          ${renderHistory(history, config, layout)}
        `}
    ${renderTicks(config, layout)}
    ${value !== null && !barFill ? renderIndicator(value, config, layout) : nothing}
  `;
}
