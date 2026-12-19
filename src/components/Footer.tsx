import { Link } from '../lib/router';
import { ShieldCheck } from 'lucide-react';
import { StatMetricLogo } from './StatMetricLogo';

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
          {/* Brand & Purpose */}
          <div className="md:col-span-2 lg:col-span-1 space-y-3">
            <Link to="/" className="inline-block" aria-label="StatMetric Home">
              <StatMetricLogo variant="full" size="sm" inverted />
            </Link>
            <p className="text-slate-400 leading-relaxed">
              Free, accurate quantitative platform designed for students, researchers, analysts, and everyday calculations.
            </p>
            <div className="flex items-center gap-1.5 text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>100% Client-side · Zero telemetry on data</span>
            </div>
          </div>

          {/* Research & Statistics */}
          <div>
            <div className="font-semibold text-slate-200 text-sm mb-3">Statistics & Research</div>
            <ul className="space-y-2">
              <li>
                <Link to="/calculators/p-value" className="hover:text-slate-100 transition-colors">
                  P-Value Calculator (Z, t, χ², F)
                </Link>
              </li>
              <li>
                <Link to="/calculators/t-test" className="hover:text-slate-100 transition-colors">
                  T-Test (Welch, Equal & Paired)
                </Link>
              </li>
              <li>
                <Link to="/calculators/confidence-interval" className="hover:text-slate-100 transition-colors">
                  Confidence Interval & Margin of Error
                </Link>
              </li>
              <li>
                <Link to="/calculators/odds-ratio-calculator" className="hover:text-slate-100 transition-colors">
                  Odds Ratio & Risk Ratio
                </Link>
              </li>
              <li>
                <Link to="/calculators/cronbach-alpha-calculator" className="hover:text-slate-100 transition-colors">
                  Cronbach&apos;s Alpha Reliability
                </Link>
              </li>
              <li>
                <Link to="/calculators/correlation-regression" className="hover:text-slate-100 transition-colors">
                  Correlation & Regression
                </Link>
              </li>
              <li>
                <Link to="/calculators/probability-calculator" className="hover:text-slate-100 transition-colors">
                  Probability & Combinatorics
                </Link>
              </li>
            </ul>
          </div>

          {/* Math, Finance & Health */}
          <div>
            <div className="font-semibold text-slate-200 text-sm mb-3">Math, Finance & Health</div>
            <ul className="space-y-2">
              <li>
                <Link to="/calculators/compound-interest-calculator" className="hover:text-slate-100 transition-colors">
                  Compound Interest Calculator
                </Link>
              </li>
              <li>
                <Link to="/calculators/loan-calculator" className="hover:text-slate-100 transition-colors">
                  Loan & Amortization Calculator
                </Link>
              </li>
              <li>
                <Link to="/calculators/bmi-calculator" className="hover:text-slate-100 transition-colors">
                  BMI Calculator (Metric & US)
                </Link>
              </li>
              <li>
                <Link to="/calculators/calorie-tdee-calculator" className="hover:text-slate-100 transition-colors">
                  Calorie / TDEE Calculator
                </Link>
              </li>
              <li>
                <Link to="/calculators/date-calculator" className="hover:text-slate-100 transition-colors">
                  Date, Age & Business Days
                </Link>
              </li>
              <li>
                <Link to="/calculators/gpa" className="hover:text-slate-100 transition-colors">
                  GPA & CGPA Calculator
                </Link>
              </li>
              <li>
                <Link to="/calculators" className="text-sky-400 hover:text-sky-300 transition-colors inline-flex items-center gap-1 font-medium pt-1">
                  Browse All 29 Calculators →
                </Link>
              </li>
            </ul>
          </div>

          {/* Guides & Educational Content */}
          <div>
            <div className="font-semibold text-slate-200 text-sm mb-3">Research Guides</div>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/guides/what-is-a-p-value"
                  className="hover:text-slate-100 transition-colors"
                >
                  What Is a P-Value?
                </Link>
              </li>
              <li>
                <Link
                  to="/guides/confidence-interval-guide"
                  className="hover:text-slate-100 transition-colors"
                >
                  Confidence Intervals Guide
                </Link>
              </li>
              <li>
                <Link
                  to="/guides/sample-size-guide"
                  className="hover:text-slate-100 transition-colors"
                >
                  Sample Size &amp; Power Guide
                </Link>
              </li>
              <li>
                <Link
                  to="/guides/odds-ratio-vs-risk-ratio"
                  className="hover:text-slate-100 transition-colors"
                >
                  Odds Ratio vs. Risk Ratio
                </Link>
              </li>
              <li>
                <Link
                  to="/guides/sample-vs-population"
                  className="hover:text-slate-100 transition-colors"
                >
                  Sample vs. Population SD
                </Link>
              </li>
              <li>
                <Link
                  to="/guides/normal-distribution-guide"
                  className="hover:text-slate-100 transition-colors"
                >
                  Normal Distribution Guide
                </Link>
              </li>
              <li>
                <Link
                  to="/guides"
                  className="text-sky-400 hover:text-sky-300 transition-colors inline-flex items-center gap-1 font-medium pt-1"
                >
                  All 6 Research Guides →
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform & Trust */}
          <div>
            <div className="font-semibold text-slate-200 text-sm mb-3">Platform & Trust</div>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="hover:text-slate-100 transition-colors">
                  Methodology & Mathematical Verification
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-slate-100 transition-colors">
                  Privacy Policy (No Data Storage)
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-slate-100 transition-colors">
                  Terms of Use & Disclaimer
                </Link>
              </li>
              <li>
                <a
                  href="mailto:research@statmetric.org"
                  className="hover:text-slate-100 transition-colors"
                >
                  Feedback & Academic Inquiries
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer & Copyright */}
        <div className="pt-8 border-t border-slate-800 text-slate-400 leading-relaxed space-y-2">
          <p>
            <strong className="text-slate-400">Statistical Disclaimer:</strong> StatMetric provides computational mathematics and statistical calculators designed for educational, research validation, and analytical workflows. All formulas implement peer-reviewed numerical approximations (Acklam, Lanczos, Lentz continued fractions). Calculations do not substitute for formal peer review, experimental power audits, or professional statistical consultation.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 text-slate-400">
            <span>© {new Date().getFullYear()} StatMetric Platform. Free, open, client-side statistical utilities.</span>
            <div className="flex items-center gap-3">
              <span>Calculate</span>
              <span>·</span>
              <span>Understand</span>
              <span>·</span>
              <span>Verify</span>
              <span>·</span>
              <span>Report</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
