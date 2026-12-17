/**
 * Google Analytics 4 (GA4) helper.
 * Strictly environment-gated on import.meta.env.VITE_GA_MEASUREMENT_ID.
 * Never loads or initializes any hardcoded tracking ID.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_MEASUREMENT_ID =
  typeof import.meta !== 'undefined' && import.meta.env
    ? (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim()
    : undefined;

let gaInitialized = false;

export function isGa4Configured(): boolean {
  return Boolean(GA_MEASUREMENT_ID && /^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID));
}

export function initGa4(): void {
  if (typeof window === 'undefined' || gaInitialized || !isGa4Configured() || !GA_MEASUREMENT_ID) {
    return;
  }
  gaInitialized = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);

  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false,
    anonymize_ip: true,
  });
}

export function trackGa4PageView(pagePath: string): void {
  if (typeof window === 'undefined' || !isGa4Configured() || !window.gtag) return;
  window.gtag('event', 'page_view', {
    page_path: pagePath,
    page_title: document.title,
  });
}

export function trackGa4Event(eventName: string, params?: Record<string, string | number | boolean>): void {
  if (typeof window === 'undefined' || !isGa4Configured() || !window.gtag) return;
  window.gtag('event', eventName, params);
}
