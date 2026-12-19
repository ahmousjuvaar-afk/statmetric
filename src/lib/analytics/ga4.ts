/**
 * Google Analytics 4 (GA4) helper.
 * Strictly environment-gated on:
 *  1. Valid import.meta.env.VITE_GA_MEASUREMENT_ID
 *  2. Production hostname (statmetric.org / www.statmetric.org) unless VITE_ANALYTICS_ENV=production
 * Never loads or fires in development, localhost, or preview deployments.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const PRODUCTION_HOSTS = new Set(['statmetric.org', 'www.statmetric.org']);

const GA_MEASUREMENT_ID =
  typeof import.meta !== 'undefined' && import.meta.env
    ? (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim()
    : undefined;

const ANALYTICS_ENV_OVERRIDE =
  typeof import.meta !== 'undefined' && import.meta.env
    ? (import.meta.env.VITE_ANALYTICS_ENV as string | undefined)?.trim().toLowerCase()
    : undefined;

let gaInitialized = false;

export function isProductionAnalyticsHost(hostname?: string): boolean {
  const host = (hostname ?? (typeof window !== 'undefined' ? window.location.hostname : '')).toLowerCase();
  if (!host) return false;
  if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local')) return false;
  if (host.endsWith('.vercel.app') || host.endsWith('.run.app') || host.includes('preview')) return false;
  return PRODUCTION_HOSTS.has(host);
}

export function isAnalyticsDispatchEnabled(): boolean {
  if (ANALYTICS_ENV_OVERRIDE === 'disabled') return false;
  if (ANALYTICS_ENV_OVERRIDE === 'production') return true;
  return isProductionAnalyticsHost();
}

export function isGa4Configured(): boolean {
  return Boolean(GA_MEASUREMENT_ID && /^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID));
}

export function initGa4(): void {
  if (
    typeof window === 'undefined' ||
    gaInitialized ||
    !isGa4Configured() ||
    !isAnalyticsDispatchEnabled() ||
    !GA_MEASUREMENT_ID
  ) {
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
  if (
    typeof window === 'undefined' ||
    !isGa4Configured() ||
    !isAnalyticsDispatchEnabled() ||
    !window.gtag
  ) {
    return;
  }
  window.gtag('event', 'page_view', {
    page_path: pagePath.split('?')[0],
    page_title: document.title,
  });
}

export function trackGa4Event(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (
    typeof window === 'undefined' ||
    !isGa4Configured() ||
    !isAnalyticsDispatchEnabled() ||
    !window.gtag
  ) {
    return;
  }
  window.gtag('event', eventName, params);
}
