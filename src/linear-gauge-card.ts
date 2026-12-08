import { LitElement, html, css, nothing, PropertyValues, TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { mdiAlertCircleOutline } from '@mdi/js';
import { actionHandler, ActionType } from './action-handler';
import { cssColor, cssTint } from './colors';
import {
  CARD_NAME,
  CARD_TAG,
  CARD_VERSION,
  DEFAULT_DIAL,
  DEFAULT_HISTORY,
  DEFAULT_MAX,
  DEFAULT_MIN,
  DOCS_URL,
  EDITOR_TAG,
  GRID_ROW_GAP,
  GRID_ROW_HEIGHT,
  REFERENCE_LENGTH,
  VERTICAL_LENGTH,
} from './const';
import { computeLayout, crossSize, GaugeLayout, renderGauge } from './gauge-renderer';
import { fetchHistory, HistoryCache, HISTORY_REFRESH_MS } from './history';
import {
  HassEntity,
  HistoryData,
  HomeAssistant,
  LinearGaugeCardConfig,
  LovelaceCardEditor,
  LovelaceGridOptions,
  ValuePosition,
  WarningConfig,
} from './types';
import { clamp, fireEvent, niceCeil, toNumber, withDefaults } from './utils';

const NUMERIC_DOMAINS = ['sensor', 'input_number', 'number', 'counter'];
const UNAVAILABLE_STATES = ['unavailable', 'unknown'];
// In a fixed-height grid cell the gauge may shrink this far before it clips.
const MIN_AUTO_SCALE = 0.6;
// Past this the gauge only gets longer, so very wide cards do not get a huge track and labels.
const MAX_AUTO_SCALE = 2;

console.info(
  `%c LINEAR-GAUGE-CARD %c v${CARD_VERSION} `,
  'color: white; background: #555; font-weight: bold; padding: 2px 6px; border-radius: 4px 0 0 4px;',
  'color: white; background: #1976D2; font-weight: bold; padding: 2px 6px; border-radius: 0 4px 4px 0;',
);

function isNumericEntity(hass: HomeAssistant, entityId: string): boolean {
  const stateObj = hass.states[entityId];
  return (
    !!stateObj &&
    NUMERIC_DOMAINS.includes(entityId.split('.')[0]) &&
    stateObj.state.trim() !== '' &&
    !isNaN(Number(stateObj.state))
  );
}

/**
 * A starting config that already fits the entity: its own min/max when it has
 * them, otherwise 0–100 widened to a round number around the current value.
 */
function suggestConfig(hass: HomeAssistant, entityId: string): LinearGaugeCardConfig {
  const config: LinearGaugeCardConfig = { type: `custom:${CARD_TAG}`, entity: entityId };
  const stateObj = hass.states[entityId];
  const attributes = stateObj?.attributes ?? {};
  const min = Number(attributes.min);
  const max = Number(attributes.max);
  if (Number.isFinite(min) && Number.isFinite(max) && max > min) {
    config.min = min;
    config.max = max;
    return config;
  }
  const value = Number(stateObj?.state);
  if (Number.isFinite(value) && attributes.unit_of_measurement !== '%') {
    if (value > DEFAULT_MAX) config.max = niceCeil(value * 1.2);
    if (value < DEFAULT_MIN) config.min = -niceCeil(-value * 1.2);
  }
  return config;
}

interface DisplayValue {
  text: string;
  unavailable: boolean;
}

export class LinearGaugeCard extends LitElement {
  private static _instanceCounter = 0;

  @property({ attribute: false }) public hass?: HomeAssistant;

  /** Set by Home Assistant: `grid` inside a sections view, `panel` in a panel view. */
  @property({ attribute: false }) public layout?: string;

  /** Set by Home Assistant while the card is shown in an editor or picker preview. */
  @property({ type: Boolean }) public preview = false;

  @state() private _config?: LinearGaugeCardConfig;
  @state() private _history: HistoryData | null = null;
  /** Measured size of the gauge container, in px. */
  @state() private _size?: { width: number; height: number };
  @state() private _animate = false;

  private _instanceId = `lg-${LinearGaugeCard._instanceCounter++}`;
  private _historyCache: { current: HistoryCache | null } = { current: null };
  private _historyTimer?: number;
  private _resizeObserver?: ResizeObserver;
  private _observed?: Element;
  /** Warning ranges the value was last seen in; `undefined` until first observed. */
  private _activeWarnings?: Set<number>;

  // ---- Lovelace card API ----

  public static async getConfigElement(): Promise<LovelaceCardEditor> {
    await import('./editor');
    return document.createElement(EDITOR_TAG) as LovelaceCardEditor;
  }

  public static getStubConfig(
    hass: HomeAssistant,
    entities: string[] = [],
    entitiesFallback: string[] = [],
  ): LinearGaugeCardConfig {
    const pick = (ids: string[]) => ids.find((id) => isNumericEntity(hass, id));
    const entity = pick(entities) ?? pick(entitiesFallback) ?? pick(Object.keys(hass.states)) ?? '';
    return suggestConfig(hass, entity);
  }

  public setConfig(config: LinearGaugeCardConfig): void {
    if (!config || typeof config !== 'object') {
      throw new Error('Invalid configuration');
    }
    if (!config.entity || typeof config.entity !== 'string') {
      throw new Error('Please define an entity');
    }

    for (const key of ['segments', 'warnings'] as const) {
      const list = config[key];
      if (list !== undefined && list !== null && !Array.isArray(list)) {
        throw new Error(`"${key}" must be a list`);
      }
    }

    const previous = this._config;
    const entityChanged = !!previous && previous.entity !== config.entity;
    if (entityChanged) {
      this._history = null;
      this._historyCache.current = null;
    }
    // Active warnings are tracked by position in the list, so a changed list
    // starts again from a fresh baseline instead of notifying for a range the
    // value was already in.
    if (entityChanged || JSON.stringify(previous?.warnings) !== JSON.stringify(config.warnings)) {
      this._activeWarnings = undefined;
    }
    this._config = config;
  }

  public getCardSize(): number {
    return Math.max(1, Math.ceil(this._estimateHeight() / 50));
  }

  public getGridOptions(): LovelaceGridOptions {
    const rows = Math.max(
      1,
      Math.ceil((this._estimateHeight() + GRID_ROW_GAP) / (GRID_ROW_HEIGHT + GRID_ROW_GAP)),
    );
    if (this._config?.orientation === 'vertical') {
      return { columns: 3, rows, min_columns: 3, min_rows: 3 };
    }
    return { columns: 6, rows, min_columns: 3, min_rows: 1 };
  }

  /** Natural card height in px, used to reserve dashboard space before the card is laid out. */
  private _estimateHeight(): number {
    const config = this._config;
    if (!config) return 100;

    const condensed = config.condensed === true;
    const vertical = config.orientation === 'vertical';
    const dial = withDefaults(DEFAULT_DIAL, config.dial);
    const position = this._valuePosition();
    const valueHeight = toNumber(dial.valueFontSize, DEFAULT_DIAL.valueFontSize) * 1.2 + 10;
    const padding = this._padding() ?? (condensed ? 4 : 12);
    const gap = condensed ? 2 : 8;

    const showName = this._showName();
    const headerValue = position === 'right' || position === 'left';
    let header = 0;
    if (vertical) {
      header = (showName ? 20 : 0) + (headerValue ? valueHeight : 0);
    } else if (showName || headerValue) {
      header = Math.max(showName ? 20 : 0, headerValue ? valueHeight : 0);
    }

    const scale = this._fixedScale() ?? 1;
    const gauge = vertical
      ? toNumber(config.height, VERTICAL_LENGTH)
      : crossSize(config) * scale;

    return (
      padding * 2 +
      (header ? header + gap : 0) +
      gauge +
      (position === 'below' ? valueHeight + gap : 0)
    );
  }

  // ---- Config helpers ----

  private _showName(): boolean {
    return this._config?.show_name !== false && this._config?.name !== false;
  }

  /** Normalises the legacy `above` / `inside` positions. */
  private _valuePosition(): Exclude<ValuePosition, 'above' | 'inside'> | 'none' {
    const dial = withDefaults(DEFAULT_DIAL, this._config?.dial);
    if (dial.showValue === false || dial.valuePosition === 'inside') return 'none';
    if (dial.valuePosition === 'above') return 'right';
    return dial.valuePosition;
  }

  private _padding(): number | undefined {
    const padding = this._config?.display?.padding;
    return padding === undefined || padding === null ? undefined : Math.max(0, toNumber(padding, 0));
  }

  /** Pixels per drawing unit when it does not depend on the card size. */
  private _fixedScale(): number | undefined {
    const scale = toNumber(this._config?.display?.scale, 0);
    if (scale > 0) return scale;
    return this._config?.condensed ? 1 : undefined;
  }

  /** True when the dashboard dictates the card height (sections view with a row count). */
  private _fixedHeight(): boolean {
    return this.layout === 'grid' && this._config?.grid_options?.rows !== 'auto';
  }

  private _hasAction(): boolean {
    const config = this._config;
    if (!config) return false;
    const active = (action?: { action: string }) => !!action && action.action !== 'none';
    return (
      !config.tap_action ||
      active(config.tap_action) ||
      active(config.hold_action) ||
      active(config.double_tap_action)
    );
  }

  // ---- Lifecycle ----

  public connectedCallback(): void {
    super.connectedCallback();
    this._historyTimer = window.setInterval(() => this._loadHistory(), HISTORY_REFRESH_MS);
    if (this.hasUpdated) {
      this._observeGauge();
      this._loadHistory();
    }
  }

  public disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearInterval(this._historyTimer);
    this._resizeObserver?.disconnect();
    this._resizeObserver = undefined;
    this._observed = undefined;
  }

  protected shouldUpdate(changed: PropertyValues): boolean {
    if (changed.size > 1 || !changed.has('hass')) return true;
    const oldHass = changed.get('hass') as HomeAssistant | undefined;
    if (!oldHass || !this.hass || !this._config) return true;
    const entity = this._config.entity;
    return (
      oldHass.states[entity] !== this.hass.states[entity] ||
      oldHass.entities !== this.hass.entities || // display precision
      oldHass.locale !== this.hass.locale ||
      oldHass.localize !== this.hass.localize
    );
  }

  protected updated(changed: PropertyValues): void {
    this._observeGauge();

    if (changed.has('_config') || (changed.has('hass') && !changed.get('hass'))) {
      this._loadHistory();
    }
    if (changed.has('hass') || changed.has('_config')) {
      this._checkWarningNotifications();
    }
    // Transitions stay off until the gauge has its real size, so it does not
    // sweep in from a placeholder layout.
    if (!this._animate && this._size) {
      requestAnimationFrame(() => requestAnimationFrame(() => (this._animate = true)));
    }
  }

  private _observeGauge(): void {
    const gauge = this.renderRoot.querySelector('.gauge') ?? undefined;
    if (gauge === this._observed) return;

    this._resizeObserver?.disconnect();
    this._observed = gauge;
    if (!gauge) return;

    this._resizeObserver ??= new ResizeObserver((entries) => {
      const rect = entries[entries.length - 1].contentRect;
      const next = { width: Math.round(rect.width * 2) / 2, height: Math.round(rect.height * 2) / 2 };
      if (this._size?.width === next.width && this._size.height === next.height) return;
      if (next.width === 0 && next.height === 0) return; // hidden (e.g. inactive tab)
      this._size = next;
      this._animate = false;
    });
    this._resizeObserver.observe(gauge);
  }

  // ---- History ----

  private async _loadHistory(): Promise<void> {
    const config = this._config;
    const hass = this.hass;
    if (!config || !hass || !this.isConnected) return;

    const history = withDefaults(DEFAULT_HISTORY, config.history);
    if (!history.enabled) {
      this._history = null;
      return;
    }
    const hours = Math.max(0.1, toNumber(history.hours, DEFAULT_HISTORY.hours));
    const data = await fetchHistory(hass, config.entity, hours, this._historyCache);
    if (this._config?.entity === config.entity) {
      this._history = data;
    }
  }

  // ---- Warning actions ----

  private _warningIndices(value: number): Set<number> {
    const active = new Set<number>();
    (this._config?.warnings ?? []).forEach((warning, idx) => {
      if (value >= warning.from && value <= warning.to) active.add(idx);
    });
    return active;
  }

  /**
   * Sends a warning's notification when the value *enters* its range. The
   * first reading only sets the baseline, so loading a dashboard (or editing
   * the card) never re-sends a notification for a value already in range.
   */
  private _checkWarningNotifications(): void {
    const config = this._config;
    const hass = this.hass;
    if (!config || !hass || this.preview) return;

    const stateObj = hass.states[config.entity];
    const value = stateObj ? parseFloat(stateObj.state) : NaN;
    if (!stateObj || !Number.isFinite(value)) return;

    const current = this._warningIndices(value);
    const previous = this._activeWarnings;
    this._activeWarnings = current;
    if (!previous) return;

    for (const idx of current) {
      const warning = config.warnings![idx];
      if (!previous.has(idx) && warning.notification?.enabled) {
        this._sendNotification(warning, stateObj);
      }
    }
  }

  private _sendNotification(warning: WarningConfig, stateObj: HassEntity): void {
    const notification = warning.notification!;
    const [domain, service] = (notification.service || 'persistent_notification.create').split('.', 2);
    if (!domain || !service) return;

    const name = (this._config!.name || stateObj.attributes.friendly_name || stateObj.entity_id) as string;
    const range = warning.label ?? `${warning.from}–${warning.to}`;
    const data: Record<string, unknown> = {
      title: notification.title || name,
      message:
        notification.message ||
        `${name} is ${this._displayValue(stateObj).text} (warning range ${range})`,
    };
    if (domain === 'persistent_notification' && service === 'create') {
      // Several open dashboards then update one notification instead of stacking copies.
      data.notification_id = `linear_gauge_${stateObj.entity_id}_${warning.from}_${warning.to}`;
    }

    this.hass!.callService(domain, service, data).catch((err: unknown) => {
      console.warn(`Linear Gauge Card: could not call ${domain}.${service}`, err);
    });
  }

  // ---- Value formatting ----

  private _localize(key: string, fallback: string): string {
    return this.hass?.localize?.(key) || fallback;
  }

  private _displayValue(stateObj: HassEntity): DisplayValue {
    const hass = this.hass!;
    const raw = stateObj.state;

    if (UNAVAILABLE_STATES.includes(raw)) {
      const fallback = raw === 'unavailable' ? 'Unavailable' : 'Unknown';
      return { text: this._localize(`state.default.${raw}`, fallback), unavailable: true };
    }

    const value = parseFloat(raw);
    const customUnit = this._config!.unit;

    // Respect a display precision chosen in the entity settings; otherwise
    // round to a compact precision so noisy sensors do not overflow the badge.
    let override: string | undefined;
    if (Number.isFinite(value) && typeof hass.entities?.[stateObj.entity_id]?.display_precision !== 'number') {
      override = Number.isInteger(value) ? value.toString() : value.toFixed(Math.abs(value) >= 10 ? 1 : 2);
    }

    if (hass.formatEntityStateToParts) {
      const parts = hass.formatEntityStateToParts(stateObj, override);
      if (customUnit === undefined) {
        return { text: parts.map((part) => part.value).join(''), unavailable: false };
      }
      const number = parts
        .filter((part) => part.type !== 'unit')
        .map((part) => part.value)
        .join('')
        .trim();
      return { text: customUnit ? `${number} ${customUnit}` : number, unavailable: false };
    }

    const unit = customUnit ?? stateObj.attributes.unit_of_measurement ?? '';
    const number = override ?? raw;
    return { text: unit ? `${number} ${unit}` : number, unavailable: false };
  }

  // ---- Rendering ----

  /** Resolves the drawing layout and the on-screen size of the SVG. */
  private _gaugeGeometry(config: LinearGaugeCardConfig): { layout: GaugeLayout; style: Record<string, string> } {
    const size = this._size;
    const fixedScale = this._fixedScale();
    const fixedHeight = this._fixedHeight();

    if (config.orientation === 'vertical') {
      const scale = fixedScale ?? 1;
      const lengthPx =
        fixedHeight && size && size.height > 0 ? size.height : toNumber(config.height, VERTICAL_LENGTH);
      const layout = computeLayout(config, Math.max(20, lengthPx / scale));
      return {
        layout,
        style: { width: `${layout.width * scale}px`, height: `${lengthPx}px` },
      };
    }

    if (!size || size.width <= 0) {
      // Not measured yet: draw at the reference length and let the viewBox scale it.
      const layout = computeLayout(config, REFERENCE_LENGTH);
      return {
        layout,
        style: {
          width: '100%',
          height: fixedScale === undefined ? 'auto' : `${layout.height * fixedScale}px`,
        },
      };
    }

    // Scale with the card, but never below 1:1 so labels stay readable on narrow cards.
    let scale = fixedScale ?? clamp(size.width / REFERENCE_LENGTH, 1, MAX_AUTO_SCALE);
    if (fixedScale === undefined && fixedHeight && size.height > 0) {
      scale = Math.max(MIN_AUTO_SCALE, Math.min(scale, size.height / crossSize(config)));
    }
    const layout = computeLayout(config, size.width / scale);
    return { layout, style: { width: '100%', height: `${layout.height * scale}px` } };
  }

  protected render() {
    const config = this._config;
    const hass = this.hass;
    if (!config || !hass) return nothing;

    const stateObj = hass.states[config.entity];
    if (!stateObj) {
      return this._renderMessage(
        `${this._localize('ui.card.common.entity_not_found', 'Entity not found')}: ${config.entity}`,
      );
    }

    const dial = withDefaults(DEFAULT_DIAL, config.dial);
    const vertical = config.orientation === 'vertical';
    const condensed = config.condensed === true;
    const position = this._valuePosition();
    const display = this._displayValue(stateObj);
    const parsed = parseFloat(stateObj.state);
    const value = !display.unavailable && Number.isFinite(parsed) ? parsed : null;

    const name = this._showName()
      ? (config.name as string | undefined) || stateObj.attributes.friendly_name || config.entity
      : null;

    const warning =
      value !== null ? (config.warnings ?? []).find((w) => value >= w.from && value <= w.to) : undefined;

    // Fold the live value into the history range so the markers never lag behind it.
    let history = this._history;
    if (history && value !== null) {
      history = { ...history, min: Math.min(history.min, value), max: Math.max(history.max, value) };
    }

    const { layout, style } = this._gaugeGeometry(config);
    const interactive = this._hasAction();
    const padding = this._padding();
    const background = config.display?.backgroundColor;

    const valueStyle = styleMap({
      'font-size': `${toNumber(dial.valueFontSize, DEFAULT_DIAL.valueFontSize)}px`,
      color: display.unavailable ? '' : cssColor(dial.valueColor),
    });
    const valueTemplate = (cls: string) => html`
      <div class="${cls} ${display.unavailable ? 'unavailable' : ''}" style=${valueStyle}>${display.text}</div>
    `;
    const headerValue = position === 'right' || position === 'left';

    return html`
      <ha-card
        class=${classMap({
          vertical,
          horizontal: !vertical,
          condensed,
          interactive,
          'fixed-height': this._fixedHeight(),
        })}
        style=${styleMap({
          '--lg-padding': padding === undefined ? '' : `${padding}px`,
          background: background && background !== 'none' ? cssColor(background) : '',
        })}
        role=${ifDefined(interactive ? 'button' : undefined)}
        tabindex=${ifDefined(interactive ? '0' : undefined)}
        aria-label=${ifDefined(interactive ? `${name ?? config.entity}: ${display.text}` : undefined)}
        @action=${this._handleAction}
        ${actionHandler({
          hasHold: !!config.hold_action && config.hold_action.action !== 'none',
          hasDoubleClick: !!config.double_tap_action && config.double_tap_action.action !== 'none',
          disabled: !interactive,
        })}
      >
        <div class="tint" style=${styleMap({ 'background-color': cssTint(warning?.cardBackgroundColor) })}></div>
        <div class="content">
          ${name !== null || headerValue
            ? html`
                <div class="header ${position === 'left' ? 'value-left' : ''}">
                  ${position === 'left' ? valueTemplate('value-badge') : nothing}
                  ${name !== null
                    ? html`<div class="name" style=${styleMap({ color: cssColor(warning?.headerTextColor) })}>
                        ${name}
                      </div>`
                    : nothing}
                  ${position === 'right' ? valueTemplate('value-badge') : nothing}
                </div>
              `
            : nothing}
          <div class="gauge-row">
            ${position === 'box-start' ? valueTemplate('value-box') : nothing}
            <div
              class="gauge"
              role="meter"
              aria-label=${name ?? config.entity}
              aria-valuemin=${layout.min}
              aria-valuemax=${layout.max}
              aria-valuenow=${ifDefined(value ?? undefined)}
              aria-valuetext=${display.text}
            >
              <svg
                class=${classMap({ 'gauge-svg': true, animate: this._animate, unavailable: value === null })}
                viewBox="0 0 ${layout.width} ${layout.height}"
                style=${styleMap(style)}
                aria-hidden="true"
              >
                ${renderGauge({ config, layout, id: this._instanceId, value, history })}
              </svg>
            </div>
            ${position === 'box-end' ? valueTemplate('value-box') : nothing}
          </div>
          ${position === 'below' ? html`<div class="footer">${valueTemplate('value-badge')}</div>` : nothing}
        </div>
      </ha-card>
    `;
  }

  private _renderMessage(message: string): TemplateResult {
    return html`
      <ha-card class="message">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d=${mdiAlertCircleOutline}></path></svg>
        <span>${message}</span>
      </ha-card>
    `;
  }

  private _handleAction(ev: CustomEvent<{ action: ActionType }>): void {
    // Home Assistant resolves the action (more-info, navigate, perform-action,
    // confirmation, …) from the card config.
    fireEvent(this, 'hass-action', { config: this._config, action: ev.detail.action });
  }

  // ---- Styles ----

  static styles = css`
    :host {
      display: block;
      height: 100%;
    }

    ha-card {
      position: relative;
      height: 100%;
      box-sizing: border-box;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    ha-card.interactive {
      cursor: pointer;
    }

    ha-card:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }

    /* Color wash shown while the value sits in a warning range. */
    .tint {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background-color: transparent;
      transition: background-color 0.4s ease;
    }

    .content {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
      padding: var(--lg-padding, 12px) var(--lg-padding, 16px);
    }

    .condensed .content {
      gap: 2px;
      padding: var(--lg-padding, 4px) var(--lg-padding, 12px);
    }

    .fixed-height .content {
      flex: 1;
      min-height: 0;
      justify-content: center;
    }

    /* ---- Header ---- */

    .header {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
      min-width: 0;
    }

    .header.value-left {
      justify-content: flex-start;
    }

    .condensed .header {
      gap: 6px;
    }

    .name {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      color: var(--primary-text-color);
      font-size: var(--ha-font-size-m, 14px);
      font-weight: var(--ha-font-weight-medium, 500);
      line-height: 20px;
      transition: color 0.4s ease;
    }

    .condensed .name {
      font-size: 13px;
      line-height: 1.1;
    }

    /* ---- Value ---- */

    .value-badge,
    .value-box {
      flex: none;
      white-space: nowrap;
      line-height: 1.2;
      color: var(--primary-text-color);
      font-variant-numeric: tabular-nums;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
    }

    .value-badge {
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 12px;
      background: var(--card-background-color, var(--ha-card-background, rgba(127, 127, 127, 0.1)));
    }

    .value-box {
      font-weight: var(--ha-font-weight-medium, 500);
      padding: 2px 6px;
      border-radius: 4px;
    }

    .condensed .value-badge {
      padding: 1px 6px;
      border-radius: 10px;
      line-height: 1.1;
    }

    .condensed .value-box {
      padding: 1px 4px;
    }

    .unavailable.value-badge,
    .unavailable.value-box {
      color: var(--secondary-text-color);
      font-style: italic;
    }

    .footer {
      display: flex;
      justify-content: center;
    }

    /* ---- Gauge ---- */

    .gauge-row {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .condensed .gauge-row {
      gap: 6px;
    }

    .gauge {
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .gauge-svg {
      display: block;
      flex: none;
      overflow: visible;
    }

    .gauge-svg.unavailable {
      opacity: 0.4;
    }

    .tick-label {
      font-family: var(--ha-card-header-font-family, inherit);
      font-variant-numeric: tabular-nums;
      user-select: none;
    }

    .animate .gauge-dial {
      transition:
        transform 0.6s cubic-bezier(0.4, 0, 0.2, 1),
        fill 0.4s ease,
        stroke 0.4s ease;
    }

    @media (prefers-reduced-motion: reduce) {
      .animate .gauge-dial,
      .tint,
      .name {
        transition: none;
      }
    }

    /* ---- Fixed-height cells: the gauge takes whatever the header leaves ---- */

    .fixed-height .gauge-row {
      flex: 1;
      min-height: 0;
    }

    .fixed-height .gauge {
      align-self: stretch;
      min-height: 0;
      overflow: hidden;
    }

    /* ---- Vertical orientation ---- */

    .vertical .content {
      align-items: center;
    }

    .vertical .header {
      flex-direction: column;
      justify-content: center;
      max-width: 100%;
      gap: 6px;
    }

    .vertical .name {
      flex: none;
      max-width: 100%;
      text-align: center;
    }

    .vertical .gauge-row {
      justify-content: center;
      max-width: 100%;
    }

    .vertical .gauge {
      flex: none;
    }

    /* ---- Error state ---- */

    ha-card.message {
      flex-direction: row;
      align-items: center;
      justify-content: flex-start;
      gap: 12px;
      padding: 12px 16px;
      color: var(--error-color, #db4437);
      font-weight: var(--ha-font-weight-medium, 500);
    }

    ha-card.message svg {
      flex: none;
      width: 24px;
      height: 24px;
      fill: currentColor;
    }

    ha-card.message span {
      min-width: 0;
      overflow-wrap: anywhere;
    }
  `;
}

if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, LinearGaugeCard);
}

// Register with the card picker
interface CustomCardEntry {
  type: string;
  name: string;
  description: string;
  preview: boolean;
  documentationURL: string;
  getEntitySuggestion?: (hass: HomeAssistant, entityId: string) => { config: LinearGaugeCardConfig } | null;
}

const customCardsWindow = window as unknown as { customCards?: CustomCardEntry[] };
customCardsWindow.customCards = customCardsWindow.customCards || [];
if (!customCardsWindow.customCards.some((card) => card.type === CARD_TAG)) {
  customCardsWindow.customCards.push({
    type: CARD_TAG,
    name: CARD_NAME,
    description: 'A customizable linear gauge with segments, ticks, dial, and history markers',
    preview: true,
    documentationURL: DOCS_URL,
    getEntitySuggestion: (hass, entityId) =>
      isNumericEntity(hass, entityId) ? { config: suggestConfig(hass, entityId) } : null,
  });
}
