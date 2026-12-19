import { useState } from 'react';
import { useRouter, Link } from '../lib/router';
import { Search, Menu, X } from 'lucide-react';
import { StatMetricLogo } from './StatMetricLogo';

interface HeaderProps {
  onOpenSearch?: () => void;
}

export function Header({ onOpenSearch }: HeaderProps) {
  const { currentPath } = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Calculators', path: '/calculators' },
    { label: 'Research', path: '/calculators/research' },
    { label: 'Statistics', path: '/calculators/statistics' },
    { label: 'Finance', path: '/calculators/finance' },
    { label: 'Health', path: '/calculators/health' },
    { label: 'Math', path: '/calculators/mathematics' },
    { label: 'Guides', path: '/guides' },
    { label: 'About', path: '/about' },
  ];

  const cleanCurrentPath = currentPath.split('?')[0];

  const isActive = (path: string) => {
    if (path === '/calculators') {
      return cleanCurrentPath === '/calculators';
    }
    if (path === '/guides') {
      return cleanCurrentPath.startsWith('/guides');
    }
    return cleanCurrentPath === path;
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0" aria-label="StatMetric Home">
            <StatMetricLogo variant="full" size="md" />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`transition-colors py-1 whitespace-nowrap ${
                  isActive(link.path)
                    ? 'text-slate-950 font-semibold border-b-2 border-slate-900'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Search Trigger & Mobile Menu Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenSearch?.()}
              className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-500 bg-slate-100 hover:bg-slate-200/80 rounded-md border border-slate-200/80 transition-colors"
              aria-label="Search calculators and guides"
            >
              <Search className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Search calculators...</span>
              <span className="sm:hidden">Search</span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white border border-slate-300 rounded text-slate-600">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md"
              aria-label="Toggle navigation menu"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation-menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        {isMobileMenuOpen && (
          <div id="mobile-navigation-menu" className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-lg">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-sm font-medium ${
                  isActive(link.path)
                    ? 'bg-slate-100 text-slate-950 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-slate-100">
              <span className="block px-3 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Popular Tools
              </span>
              {[
                { label: 'P-Value Calculator', path: '/calculators/p-value' },
                { label: 'T-Test (Independent & Paired)', path: '/calculators/t-test' },
                { label: 'Odds Ratio & Risk Ratio', path: '/calculators/odds-ratio-calculator' },
                { label: "Cronbach's Alpha", path: '/calculators/cronbach-alpha-calculator' },
                { label: 'Compound Interest', path: '/calculators/compound-interest-calculator' },
                { label: 'Loan & Amortization', path: '/calculators/loan-calculator' },
                { label: 'BMI & TDEE Health', path: '/calculators/bmi-calculator' },
                { label: 'Probability & Combinatorics', path: '/calculators/probability-calculator' },
              ].map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-1.5 text-sm text-slate-700 hover:text-slate-900"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
