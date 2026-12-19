import { useState, useMemo } from 'react';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon } from '../components/ToolIcon';
import { NextStepCard } from '../components/NextStepCard';
import { ReportBox } from '../components/ReportBox';
import { StepsExplanation } from '../components/StepsExplanation';
import { LearnVerifyBox } from '../components/LearnVerifyBox';
import { FaqAccordion } from '../components/FaqAccordion';
import { calculateChiSquareIndependence } from '../lib/statistics/chisquare';
import { downloadCsvFile } from '../lib/export/reportExport';
import { RotateCcw } from 'lucide-react';

const CHISQUARE_FAQS = [
  {
    question: 'When should expected cell counts be checked in a Chi-Square test?',
    answer:
      'Standard Pearson Chi-Square assumptions expect no cells with expected frequency < 1 and at least 80% of cells with expected frequency ≥ 5. For sparse 2×2 tables, check our Odds Ratio & Fisher Exact calculator.',
  },
  {
    question: 'What is Cramér’s V?',
    answer:
      'Cramér’s V normalizes the χ² statistic onto a 0 to 1 scale so effect strength can be compared across different sample sizes and contingency table dimensions.',
  },
];

export function ChiSquarePage() {
  const [rows, setRows] = useState(2);
  const [cols, setCols] = useState(2);
  const [grid, setGrid] = useState<(string | number)[][]>([
    ['', ''],
    ['', ''],
  ]);
  const [rowLabels, setRowLabels] = useState(['Group A', 'Group B']);
  const [colLabels, setColLabels] = useState(['Success', 'Failure']);
  const [alpha, setAlpha] = useState(0.05);

  const numericGrid = useMemo(() => {
    return grid.map((row) =>
      row.map((val) => {
        if (typeof val === 'number') return val;
        const parsed = parseFloat(val);
        return isNaN(parsed) ? 0 : parsed;
      })
    );
  }, [grid]);

  const hasEnteredData = useMemo(() => {
    return grid.some((row) =>
      row.some((val) => typeof val === 'number' || (typeof val === 'string' && val.trim() !== ''))
    );
  }, [grid]);

  const totalN = useMemo(() => {
    return numericGrid.reduce((sum, row) => sum + row.reduce((rSum, c) => rSum + c, 0), 0);
  }, [numericGrid]);

  const handleCellChange = (r: number, c: number, val: string) => {
    setGrid((prev) => {
      const copy = prev.map((row) => [...row]);
      copy[r][c] = val;
      return copy;
    });
  };

  const handleResize = (newRows: number, newCols: number) => {
    setRows(newRows);
    setCols(newCols);
    setGrid((prev) => {
      const next: (string | number)[][] = [];
      for (let r = 0; r < newRows; r++) {
        next[r] = [];
        for (let c = 0; c < newCols; c++) {
          next[r][c] = prev[r] && prev[r][c] !== undefined ? prev[r][c] : '';
        }
      }
      return next;
    });
    setRowLabels(Array.from({ length: newRows }, (_, i) => `Row ${i + 1}`));
    setColLabels(Array.from({ length: newCols }, (_, i) => `Col ${i + 1}`));
  };

  const loadExample = () => {
    setRows(2);
    setCols(2);
    setRowLabels(['Treatment', 'Control']);
    setColLabels(['Improved', 'No Change']);
    setGrid([
      [25, 15],
      [10, 30],
    ]);
  };

  const clearGrid = () => {
    setGrid(
      Array.from({ length: rows }, () => Array.from({ length: cols }, () => ''))
    );
  };

  const result = useMemo(() => {
    if (!hasEnteredData || totalN <= 0) return { data: null, error: null };
    try {
      const res = calculateChiSquareIndependence(numericGrid, alpha);
      return { data: res, error: null };
    } catch (e: unknown) {
      return { data: null, error: e instanceof Error ? e.message : 'Invalid contingency table.' };
    }
  }, [numericGrid, alpha, hasEnteredData, totalN]);

  const handleExportCsv = () => {
    if (!result.data) return;
    const rowsCsv = numericGrid.flatMap((row, r) =>
      row.map((obs, c) => [
        rowLabels[r] || `Row ${r + 1}`,
        colLabels[c] || `Col ${c + 1}`,
        obs,
        result.data!.expectedMatrix[r][c].toFixed(4),
      ])
    );
    downloadCsvFile(
      'statmetric-chisquare-table.csv',
      ['Row', 'Column', 'Observed Frequency', 'Expected Frequency'],
      rowsCsv
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <SeoHead
        title="Chi-Square Test Calculator — Contingency Tables & Cramér's V"
        description="Free Chi-Square test calculator. Compute χ² test of independence for 2x2 and r×c contingency tables with expected counts, p-value, Cramér's V, CSV export, and APA 7 report."
        path="/calculators/chi-square"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Calculators', path: '/calculators' },
          { name: 'Research', path: '/calculators/research' },
          { name: 'Chi-Square Test', path: '/calculators/chi-square' },
        ]}
        faqItems={CHISQUARE_FAQS}
        schemaType="WebApplication"
      />

      {/* Hero Header with ToolIcon */}
      <div className="mb-6 flex items-start gap-4">
        <ToolIcon toolId="chi-square" size="lg" />
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              Research & Inferential
            </span>
            <span className="text-xs text-slate-500">Contingency Tables · Cramér’s V</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Chi-Square Test of Independence
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Evaluate whether an association exists between two categorical variables by comparing observed frequencies against expected frequencies.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        {/* Contingency Table Editor */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
              Contingency Table Editor ({rows} × {cols})
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Dimensions:</span>
              <button
                onClick={() => handleResize(2, 2)}
                className={`px-2 py-1 text-xs rounded border ${
                  rows === 2 && cols === 2 ? 'bg-blue-50 border-blue-300 text-blue-700 font-bold' : 'border-slate-200 text-slate-600'
                }`}
              >
                2 × 2
              </button>
              <button
                onClick={() => handleResize(3, 3)}
                className={`px-2 py-1 text-xs rounded border ${
                  rows === 3 && cols === 3 ? 'bg-blue-50 border-blue-300 text-blue-700 font-bold' : 'border-slate-200 text-slate-600'
                }`}
              >
                3 × 3
              </button>
            </div>
          </div>

          {/* Grid Inputs */}
          <div data-clarity-mask="true" className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr>
                  <th className="p-2"></th>
                  {colLabels.map((lbl, c) => (
                    <th key={c} className="p-2 text-center">
                      <input
                        type="text"
                        value={lbl}
                        onChange={(e) => {
                          const copy = [...colLabels];
                          copy[c] = e.target.value;
                          setColLabels(copy);
                        }}
                        className="text-xs font-bold text-center text-slate-800 bg-slate-50 border border-slate-200 rounded px-1.5 py-1 w-20"
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {grid.map((row, r) => (
                  <tr key={r}>
                    <td className="p-2 font-bold text-slate-800">
                      <input
                        type="text"
                        value={rowLabels[r]}
                        onChange={(e) => {
                          const copy = [...rowLabels];
                          copy[r] = e.target.value;
                          setRowLabels(copy);
                        }}
                        className="text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded px-1.5 py-1 w-20"
                      />
                    </td>
                    {row.map((val, c) => (
                      <td key={c} className="p-2 text-center">
                        <input
                          type="number"
                          value={val}
                          onChange={(e) => handleCellChange(r, c, e.target.value)}
                          className="w-16 text-center py-1.5 text-xs font-mono font-bold bg-white border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                        />
                        {result.data && (
                          <span className="block text-[10px] text-slate-600 mt-0.5 font-mono">
                            Exp: {result.data.expectedMatrix[r][c].toFixed(1)}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
            <span>Observed (Input) / Expected (Exp)</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={loadExample}
                className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
              >
                Load Example (2×2 Trial)
              </button>
              <button
                type="button"
                onClick={clearGrid}
                className="text-slate-500 hover:text-slate-800 flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3 h-3" /> Clear table
              </button>
            </div>
          </div>
        </div>

        {/* Results Overview */}
        <div className="lg:col-span-5 space-y-4" aria-live="polite">
          {result.error ? (
            <div role="alert" className="p-6 bg-white border border-slate-200 rounded-xl text-center">
              <span className="text-xs text-rose-600 font-medium">{result.error}</span>
            </div>
          ) : result.data ? (
            <>
              {result.data.assumptionWarning && (
                <div
                  role="status"
                  className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-950 leading-relaxed"
                >
                  <strong className="font-semibold block mb-0.5">Assumption Check</strong>
                  {result.data.assumptionWarning}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
                <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-lg text-center">
                  <span className="text-[11px] text-emerald-800 font-medium block">Chi-Square (χ²)</span>
                  <div className="text-2xl font-black text-emerald-950 mt-0.5 font-mono">
                    {result.data.chiSquare.toFixed(2)}
                  </div>
                  <span className="text-[10px] text-emerald-700">df = {result.data.df}</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center">
                  <span className="text-[11px] text-slate-500 font-medium block">P-Value</span>
                  <div className="text-xl font-bold text-slate-800 mt-0.5 font-mono">
                    {result.data.pValue < 0.001 ? '< .001' : result.data.pValue.toFixed(3)}
                  </div>
                  <span className={`text-[10px] font-semibold ${result.data.isSignificant ? 'text-emerald-700' : 'text-slate-600'}`}>
                    {result.data.isSignificant ? 'Significant' : 'Not Significant'}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center">
                  <span className="text-[11px] text-slate-500 font-medium block">Cramér’s V</span>
                  <div className="text-xl font-bold text-slate-800 mt-0.5 font-mono">
                    {result.data.cramersV.toFixed(3)}
                  </div>
                  <span className="text-[10px] text-slate-600">Effect size magnitude</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center">
                  <span className="text-[11px] text-slate-500 font-medium block">Total Sample (N)</span>
                  <div className="text-xl font-bold text-slate-800 mt-0.5 font-mono">
                    {result.data.totalN}
                  </div>
                  <span className="text-[10px] text-slate-600">Observations</span>
                </div>
              </div>

              {/* APA Report Box */}
              <ReportBox
                apaString={result.data.apaReport}
                contextNote="Formatted according to APA 7th Edition style."
                onDownloadCsv={handleExportCsv}
                csvLabel="Export Frequencies CSV"
              />
            </>
          ) : (
            <div className="p-6 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-slate-500 space-y-2">
              <p className="text-xs font-semibold text-slate-700">Contingency test results will appear here</p>
              <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                Enter your observed frequencies in the table on the left, or click &ldquo;Load Example&rdquo; to explore an educational worked example.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Steps & Verification */}
      <StepsExplanation
        title="Chi-Square Formulas & Assumptions"
        formula="χ² = Σ[(Oᵢⱼ − Eᵢⱼ)² / Eᵢⱼ],   Eᵢⱼ = (Rᵢ × Cⱼ) / N"
        steps={[
          {
            title: '1. Expected Cell Frequency (E_ij)',
            content: 'Calculated as row total multiplied by column total divided by overall sample size N.',
          },
          {
            title: '2. Degrees of Freedom (df)',
            content: 'df = (rows - 1) × (cols - 1). For a 2x2 table, df = 1.',
          },
          {
            title: '3. Effect Size (Cramer’s V)',
            content: 'V = sqrt(chi^2 / (N * min(r-1, c-1))) measures the strength of association between categorical variables from 0 to 1.',
          },
        ]}
      />

      <div className="mt-6">
        <LearnVerifyBox
          learnNotes={{
            concept:
              'The Chi-Square test of independence tests whether two categorical variables have statistically different frequency distributions than expected by chance alone.',
            intuition:
              'Each cell compares Observed count (O) against Expected count (E = RowTotal × ColTotal / N). Larger discrepancies increase χ².',
            formulaBreakdown: 'χ² = Σ [(O − E)² / E], df = (rows − 1)(cols − 1).',
            commonTrap:
              'Entering percentages instead of raw integer counts. Chi-Square requires raw frequency counts because sample size N drives statistical power.',
          }}
          manualCheckSteps={[
            'Sum each row, each column, and the grand total N.',
            'Compute expected frequency E_ij = (RowTotal_i × ColTotal_j) / N for every cell.',
            'Sum (O_ij − E_ij)² / E_ij across all cells to obtain χ².',
            'Look up the right-tail p-value using df = (r − 1)(c − 1).',
          ]}
        />
      </div>

      {/* Next Steps */}
      <div className="mt-8">
        <NextStepCard
          options={[
            {
              prompt: 'Need Odds Ratio & Risk Ratio for a 2×2 cohort/case-control table?',
              toolName: 'Odds Ratio & Risk Ratio Calculator',
              path: '/calculators/odds-ratio-calculator',
              description: 'Compute OR, RR, 95% confidence intervals, and Fisher exact p-value.',
            },
            {
              prompt: 'Need to compute exact p-values for distribution test stats?',
              toolName: 'P-Value Calculator',
              path: '/calculators/p-value',
              description: 'Exact tail areas for Z, Student t, Chi-Square, and F distributions.',
            },
            {
              prompt: 'Determine test needed for research design?',
              toolName: 'Statistical Test Selector',
              path: '/calculators/test-selector',
              description: 'Guided questionnaire matching data types to appropriate statistical tests.',
            },
          ]}
        />
      </div>

      <FaqAccordion items={CHISQUARE_FAQS} />
    </div>
  );
}
