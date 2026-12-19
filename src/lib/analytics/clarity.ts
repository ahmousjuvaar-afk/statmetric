import { isAnalyticsDispatchEnabled, trackGa4Event } from './ga4';

declare global {
  interface Window {
    clarity?: (...args: unknown[]) => void;
  }
}

export type StatMetricAnalyticsEvent =
  | 'calculator_search'
  | 'calculator_search_result_clicked'
  | 'calculator_opened'
  | 'calculation_started'
  | 'calculation_completed'
  | 'calculation_error'
  | 'related_calculator_clicked'
  | 'educational_guide_opened'
  | 'category_selected'
  | 'result_copied'
  | 'report_downloaded'
  | 'calculator_link_shared'
  | 'interpretation_viewed';

/**
 * Safely dispatches a non-PII custom event to Microsoft Clarity and GA4 (when configured).
 * Environment-gated so local dev and preview hosts do not pollute production reporting.
 * Never passes user calculation inputs or query strings.
 */
export function trackAnalyticsEvent(
  eventName: StatMetricAnalyticsEvent,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined' || !eventName || !isAnalyticsDispatchEnabled()) return;
  try {
    if (typeof window.clarity === 'function') {
      window.clarity('event', eventName);
    }
    trackGa4Event(eventName, {
      page_path: window.location.pathname,
      ...params,
    });
  } catch {
    // Fail silently so analytics outages or blockers never impact calculators
  }
}

/**
 * Backward-compatible alias used across existing calculator pages.
 */
export function trackClarityEvent(eventName: string): void {
  trackAnalyticsEvent(eventName as StatMetricAnalyticsEvent);
}
