import { trackGa4Event } from './ga4';

declare global {
  interface Window {
    clarity?: (...args: unknown[]) => void;
  }
}

/**
 * Safely dispatches a non-PII custom event to Microsoft Clarity (and GA4 when configured).
 * Never throws or blocks application execution if analytics scripts are blocked or unavailable.
 */
export function trackClarityEvent(eventName: string): void {
  if (typeof window === 'undefined' || !eventName) return;
  try {
    if (typeof window.clarity === 'function') {
      window.clarity('event', eventName);
    }
    trackGa4Event(eventName, { page_path: window.location.pathname });
  } catch {
    // Fail silently so analytics outages or blockers never impact calculators
  }
}
