import { CALCULATOR_CATALOG, CalculatorCatalogItem } from '../../data/calculators';

const STORAGE_KEY = 'statmetric_recent_tools_v1';
const MAX_RECENT_ITEMS = 6;

export interface RecentToolEntry {
  id: string;
  visitedAt: number;
}

const VALID_IDS = new Set(CALCULATOR_CATALOG.map((item) => item.id));

function canUseLocalStorage(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const testKey = '__sm_probe__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Reads safe calculator IDs only (never stores user calculation inputs).
 */
export function getRecentToolEntries(): RecentToolEntry[] {
  if (!canUseLocalStorage()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is RecentToolEntry =>
          Boolean(entry) &&
          typeof entry.id === 'string' &&
          VALID_IDS.has(entry.id as CalculatorCatalogItem['id']) &&
          typeof entry.visitedAt === 'number' &&
          Number.isFinite(entry.visitedAt)
      )
      .slice(0, MAX_RECENT_ITEMS);
  } catch {
    return [];
  }
}

export function getRecentCalculatorItems(): CalculatorCatalogItem[] {
  const entries = getRecentToolEntries();
  const byId = new Map(CALCULATOR_CATALOG.map((c) => [c.id, c]));
  return entries
    .map((e) => byId.get(e.id as CalculatorCatalogItem['id']))
    .filter((item): item is CalculatorCatalogItem => Boolean(item));
}

export function recordRecentTool(pathOrId: string): RecentToolEntry[] {
  const normalized = pathOrId.replace(/^\/calculators\//, '').split('?')[0].trim();
  const matched = CALCULATOR_CATALOG.find((c) => c.id === normalized || c.path === pathOrId.split('?')[0]);
  if (!matched || !canUseLocalStorage()) return getRecentToolEntries();

  try {
    const existing = getRecentToolEntries().filter((e) => e.id !== matched.id);
    const updated: RecentToolEntry[] = [
      { id: matched.id, visitedAt: Date.now() },
      ...existing,
    ].slice(0, MAX_RECENT_ITEMS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function clearRecentTools(): void {
  if (!canUseLocalStorage()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore restricted storage environments
  }
}
