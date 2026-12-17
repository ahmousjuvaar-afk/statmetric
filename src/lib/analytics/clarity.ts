declare global {
  interface Window {
    clarity?: (...args: unknown[]) => void;
  }
}

/**
 * Safely dispatches a non-PII custom event to Microsoft Clarity.
 * Never throws or blocks application execution if Clarity is blocked or unavailable.
 */
export function trackClarityEvent(eventName: string): void {
  if (typeof window === 'undefined' || !eventName) return;
  try {
    if (typeof window.clarity === 'function') {
      window.clarity('event', eventName);
    }
  } catch {
    // Fail silently so analytics outages or blockers never impact calculators
  }
}
