import { HomeAssistant, HistoryData } from './types';

export interface HistoryCache {
  entityId: string;
  hours: number;
  timestamp: number;
  data: HistoryData | null;
}

/** How often a card asks for a fresh window. */
export const HISTORY_REFRESH_MS = 5 * 60 * 1000;
// Slightly shorter than the refresh interval, so a refresh tick never lands on
// a still-valid cache entry and skips a whole cycle.
const HISTORY_CACHE_MS = HISTORY_REFRESH_MS - 30 * 1000;

interface CompressedState {
  /** state */
  s: string;
  /** last_updated, seconds since epoch */
  lu: number;
  /** last_changed, only present when it differs from `lu` */
  lc?: number;
}

/**
 * Loads the recorded states of one entity over the last `hours` through the
 * recorder WebSocket API. Returns `null` when there are no numeric states.
 */
export async function fetchHistory(
  hass: HomeAssistant,
  entityId: string,
  hours: number,
  cache: { current: HistoryCache | null },
): Promise<HistoryData | null> {
  const cached = cache.current;
  if (
    cached &&
    cached.entityId === entityId &&
    cached.hours === hours &&
    Date.now() - cached.timestamp < HISTORY_CACHE_MS
  ) {
    return cached.data;
  }

  const end = new Date();
  const start = new Date(end.getTime() - hours * 60 * 60 * 1000);

  let states: CompressedState[];
  try {
    const result = await hass.callWS<Record<string, CompressedState[]>>({
      type: 'history/history_during_period',
      start_time: start.toISOString(),
      end_time: end.toISOString(),
      entity_ids: [entityId],
      minimal_response: true,
      no_attributes: true,
    });
    states = result?.[entityId] ?? [];
  } catch (err) {
    // Recorder not loaded, or the user may not read history. Do not cache so a
    // later attempt can succeed.
    console.warn('Linear Gauge Card: failed to fetch history', err);
    return null;
  }

  const values: { time: number; value: number }[] = [];
  let min = Infinity;
  let max = -Infinity;

  for (const entry of states) {
    const value = parseFloat(entry.s);
    if (!Number.isFinite(value)) continue;
    values.push({ time: (entry.lc ?? entry.lu) * 1000, value });
    if (value < min) min = value;
    if (value > max) max = value;
  }

  const data: HistoryData | null = values.length > 0 ? { min, max, values } : null;
  cache.current = { entityId, hours, timestamp: Date.now(), data };
  return data;
}
