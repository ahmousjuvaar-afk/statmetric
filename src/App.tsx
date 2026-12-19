import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { RouterProvider, useRouter } from './lib/router';
import { trackAnalyticsEvent } from './lib/analytics/clarity';
import { initGa4, trackGa4PageView } from './lib/analytics/ga4';
import { recordRecentTool } from './lib/storage/recentTools';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';

const SearchModal = lazy(() => import('./components/SearchModal').then((m) => ({ default: m.SearchModal })));

// Lazy-loaded route chunks for optimal code splitting
const DirectoryPage = lazy(() => import('./pages/DirectoryPage').then((m) => ({ default: m.DirectoryPage })));
const PValuePage = lazy(() => import('./pages/PValuePage').then((m) => ({ default: m.PValuePage })));
const NormalDistPage = lazy(() => import('./pages/NormalDistPage').then((m) => ({ default: m.NormalDistPage })));
const StandardDevPage = lazy(() => import('./pages/StandardDevPage').then((m) => ({ default: m.StandardDevPage })));
const GpaCalculatorPage = lazy(() => import('./pages/GpaCalculatorPage').then((m) => ({ default: m.GpaCalculatorPage })));
const GradeCalculatorPage = lazy(() => import('./pages/GradeCalculatorPage').then((m) => ({ default: m.GradeCalculatorPage })));
const TTestPage = lazy(() => import('./pages/TTestPage').then((m) => ({ default: m.TTestPage })));
const ConfidenceIntervalPage = lazy(() =>
  import('./pages/ConfidenceIntervalPage').then((m) => ({ default: m.ConfidenceIntervalPage }))
);
const ZScorePage = lazy(() => import('./pages/ZScorePage').then((m) => ({ default: m.ZScorePage })));
const DescriptiveStatsPage = lazy(() =>
  import('./pages/DescriptiveStatsPage').then((m) => ({ default: m.DescriptiveStatsPage }))
);
const ScientificCalcPage = lazy(() =>
  import('./pages/ScientificCalcPage').then((m) => ({ default: m.ScientificCalcPage }))
);
const FractionCalcPage = lazy(() => import('./pages/FractionCalcPage').then((m) => ({ default: m.FractionCalcPage })));
const PercentageCalcPage = lazy(() =>
  import('./pages/PercentageCalcPage').then((m) => ({ default: m.PercentageCalcPage }))
);
const RatioCalcPage = lazy(() => import('./pages/RatioCalcPage').then((m) => ({ default: m.RatioCalcPage })));
const GraphingCalcPage = lazy(() => import('./pages/GraphingCalcPage').then((m) => ({ default: m.GraphingCalcPage })));
const UnitConverterPage = lazy(() =>
  import('./pages/UnitConverterPage').then((m) => ({ default: m.UnitConverterPage }))
);
const DateCalcPage = lazy(() => import('./pages/DateCalcPage').then((m) => ({ default: m.DateCalcPage })));
const BinomialDistPage = lazy(() => import('./pages/BinomialDistPage').then((m) => ({ default: m.BinomialDistPage })));
const CorrelationPage = lazy(() => import('./pages/CorrelationPage').then((m) => ({ default: m.CorrelationPage })));
const AnovaPage = lazy(() => import('./pages/AnovaPage').then((m) => ({ default: m.AnovaPage })));
const ChiSquarePage = lazy(() => import('./pages/ChiSquarePage').then((m) => ({ default: m.ChiSquarePage })));
const SampleSizePage = lazy(() => import('./pages/SampleSizePage').then((m) => ({ default: m.SampleSizePage })));
const TestSelectorPage = lazy(() => import('./pages/TestSelectorPage').then((m) => ({ default: m.TestSelectorPage })));
const BmiCalcPage = lazy(() => import('./pages/BmiCalcPage').then((m) => ({ default: m.BmiCalcPage })));
const TdeeCalcPage = lazy(() => import('./pages/TdeeCalcPage').then((m) => ({ default: m.TdeeCalcPage })));
const CompoundInterestPage = lazy(() =>
  import('./pages/CompoundInterestPage').then((m) => ({ default: m.CompoundInterestPage }))
);
const LoanCalcPage = lazy(() => import('./pages/LoanCalcPage').then((m) => ({ default: m.LoanCalcPage })));
const ProbabilityCalcPage = lazy(() =>
  import('./pages/ProbabilityCalcPage').then((m) => ({ default: m.ProbabilityCalcPage }))
);
const OddsRatioPage = lazy(() => import('./pages/OddsRatioPage').then((m) => ({ default: m.OddsRatioPage })));
const CronbachAlphaPage = lazy(() =>
  import('./pages/CronbachAlphaPage').then((m) => ({ default: m.CronbachAlphaPage }))
);
const GuidesPage = lazy(() => import('./pages/GuidesPage').then((m) => ({ default: m.GuidesPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const LegalPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

function PageSuspenseFallback() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 min-h-[60vh] text-center">
      <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
      <p className="mt-3 text-xs font-medium text-slate-500">Loading workspace...</p>
    </div>
  );
}

const CATEGORY_SLUGS = new Set([
  'research',
  'statistics',
  'probability',
  'mathematics',
  'finance',
  'health',
  'education',
  'converters',
  'date-time',
]);

const GUIDE_PATHS = new Set([
  '/guides',
  '/guides/what-is-a-p-value',
  '/guides/sample-vs-population',
  '/guides/normal-distribution-guide',
  '/guides/confidence-interval-guide',
  '/guides/sample-size-guide',
  '/guides/odds-ratio-vs-risk-ratio',
]);

function AppContent() {
  const { currentPath } = useRouter();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const openSearch = () => setIsSearchOpen(true);
  const closeSearch = () => setIsSearchOpen(false);

  const pathName = currentPath.split('?')[0];
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    initGa4();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (lastTrackedPathRef.current !== pathName) {
      lastTrackedPathRef.current = pathName;
      trackGa4PageView(pathName);

      if (pathName.startsWith('/calculators/')) {
        const slug = pathName.replace('/calculators/', '');
        if (!CATEGORY_SLUGS.has(slug)) {
          recordRecentTool(pathName);
          // Single dispatch: trackAnalyticsEvent sends to both Clarity and GA4 without double-counting
          trackAnalyticsEvent('calculator_opened', { calculator_id: slug });
        }
      } else if (GUIDE_PATHS.has(pathName) && pathName !== '/guides') {
        trackAnalyticsEvent('educational_guide_opened', { guide_path: pathName });
      }
    }
  }, [pathName]);

  const renderPage = () => {
    if (pathName === '/') {
      return <HomePage onOpenSearch={openSearch} />;
    }

    if (pathName === '/calculators') {
      return <DirectoryPage />;
    }

    if (pathName.startsWith('/calculators/')) {
      const slug = pathName.replace('/calculators/', '');
      if (CATEGORY_SLUGS.has(slug)) {
        return <DirectoryPage categorySlug={slug} />;
      }
    }

    switch (pathName) {
      case '/calculators/p-value':
        return <PValuePage />;
      case '/calculators/normal-distribution':
        return <NormalDistPage />;
      case '/calculators/standard-deviation':
        return <StandardDevPage />;
      case '/calculators/gpa':
        return <GpaCalculatorPage />;
      case '/calculators/grade-calculator':
        return <GradeCalculatorPage />;
      case '/calculators/t-test':
        return <TTestPage />;
      case '/calculators/confidence-interval':
        return <ConfidenceIntervalPage />;
      case '/calculators/z-score':
        return <ZScorePage />;
      case '/calculators/descriptive-statistics':
        return <DescriptiveStatsPage />;
      case '/calculators/scientific-calculator':
        return <ScientificCalcPage />;
      case '/calculators/fraction-calculator':
        return <FractionCalcPage />;
      case '/calculators/percentage-calculator':
        return <PercentageCalcPage />;
      case '/calculators/ratio-calculator':
        return <RatioCalcPage />;
      case '/calculators/graphing-calculator':
        return <GraphingCalcPage />;
      case '/calculators/unit-converter':
        return <UnitConverterPage />;
      case '/calculators/date-calculator':
        return <DateCalcPage />;
      case '/calculators/binomial-distribution':
        return <BinomialDistPage />;
      case '/calculators/correlation-regression':
        return <CorrelationPage />;
      case '/calculators/anova':
        return <AnovaPage />;
      case '/calculators/chi-square':
        return <ChiSquarePage />;
      case '/calculators/sample-size':
        return <SampleSizePage />;
      case '/calculators/test-selector':
        return <TestSelectorPage />;
      case '/calculators/bmi-calculator':
        return <BmiCalcPage />;
      case '/calculators/calorie-tdee-calculator':
        return <TdeeCalcPage />;
      case '/calculators/compound-interest-calculator':
        return <CompoundInterestPage />;
      case '/calculators/loan-calculator':
        return <LoanCalcPage />;
      case '/calculators/probability-calculator':
        return <ProbabilityCalcPage />;
      case '/calculators/odds-ratio-calculator':
        return <OddsRatioPage />;
      case '/calculators/cronbach-alpha-calculator':
        return <CronbachAlphaPage />;
      case '/about':
        return <AboutPage />;
      case '/privacy':
        return <LegalPage mode="privacy" />;
      case '/terms':
        return <LegalPage mode="terms" />;
      default:
        if (GUIDE_PATHS.has(pathName)) {
          return <GuidesPage />;
        }
        return <NotFoundPage onOpenSearch={openSearch} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 z-50 px-4 py-2 bg-slate-900 text-white rounded-md text-xs font-semibold focus:outline-none"
      >
        Skip to main content
      </a>

      <Header onOpenSearch={openSearch} />

      <main id="main-content" className="flex-1">
        <Suspense fallback={<PageSuspenseFallback />}>{renderPage()}</Suspense>
      </main>

      <Footer />

      {isSearchOpen && (
        <Suspense fallback={null}>
          <SearchModal isOpen={isSearchOpen} onClose={closeSearch} />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AppContent />
    </RouterProvider>
  );
}
