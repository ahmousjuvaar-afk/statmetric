import React, { createContext, useContext, useState, useEffect } from 'react';

export type AppRoute =
  | '/'
  | '/calculators'
  // Category Hubs
  | '/calculators/research'
  | '/calculators/statistics'
  | '/calculators/probability'
  | '/calculators/mathematics'
  | '/calculators/finance'
  | '/calculators/health'
  | '/calculators/education'
  | '/calculators/converters'
  | '/calculators/date-time'
  // Individual Calculators (29)
  | '/calculators/p-value'
  | '/calculators/normal-distribution'
  | '/calculators/standard-deviation'
  | '/calculators/gpa'
  | '/calculators/grade-calculator'
  | '/calculators/t-test'
  | '/calculators/confidence-interval'
  | '/calculators/z-score'
  | '/calculators/descriptive-statistics'
  | '/calculators/scientific-calculator'
  | '/calculators/fraction-calculator'
  | '/calculators/percentage-calculator'
  | '/calculators/ratio-calculator'
  | '/calculators/graphing-calculator'
  | '/calculators/unit-converter'
  | '/calculators/date-calculator'
  | '/calculators/binomial-distribution'
  | '/calculators/correlation-regression'
  | '/calculators/anova'
  | '/calculators/chi-square'
  | '/calculators/sample-size'
  | '/calculators/test-selector'
  | '/calculators/bmi-calculator'
  | '/calculators/compound-interest-calculator'
  | '/calculators/loan-calculator'
  | '/calculators/calorie-tdee-calculator'
  | '/calculators/probability-calculator'
  | '/calculators/odds-ratio-calculator'
  | '/calculators/cronbach-alpha-calculator'
  // Editorial & Info
  | '/guides'
  | '/guides/what-is-a-p-value'
  | '/guides/confidence-interval-guide'
  | '/guides/sample-size-guide'
  | '/guides/odds-ratio-vs-risk-ratio'
  | '/guides/sample-vs-population'
  | '/guides/normal-distribution-guide'
  | '/about'
  | '/privacy'
  | '/terms'
  | '/404';

interface RouterContextType {
  currentPath: string;
  navigate: (path: string, options?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextType>({
  currentPath: '/',
  navigate: () => {},
});

export function useRouter() {
  return useContext(RouterContext);
}

export function normalizePathname(rawPath: string): string {
  const [pathname, query] = rawPath.split('?');
  const cleaned = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname || '/';
  return query ? `${cleaned}?${query}` : cleaned;
}

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return normalizePathname(`${window.location.pathname}${window.location.search}`);
    }
    return '/';
  });

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePathname(`${window.location.pathname}${window.location.search}`));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string, options?: { replace?: boolean }) => {
    const normalized = normalizePathname(path);
    if (options?.replace) {
      window.history.replaceState({}, '', normalized);
    } else {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <RouterContext.Provider value={{ currentPath, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function Link({
  to,
  children,
  className = '',
  onClick,
  ...props
}: {
  to: string;
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
  [key: string]: unknown;
}) {
  const { navigate } = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    if (onClick) onClick(e);
    if (!e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      navigate(to);
    }
  };

  return (
    <a href={to} onClick={handleClick} className={className} {...props}>
      {children}
    </a>
  );
}
