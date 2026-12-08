import { useEffect, useState } from "react";
import { Check, Clock, ShieldAlert, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AGENT_AUTHORITY_BADGES,
  LEGAL_VETO_STATUS,
  POLICY_REJECTED_STATUS,
  RULE_ID_GENERAL_RISK,
  calculateRiskAdjustedFinancials,
  extractVetoMatrixNotice,
  formatPolicyCurrency,
  resolveAgentCitedRuleId,
  type BoardAnalysisResult,
  type VerdictDecision,
} from "@/services/vertexBoardService";

export const SAVED_ANALYSES_STORAGE_KEY = "trylume-board-saved-analyses";

export interface SavedBoardAnalysis {
  id: string;
  timestamp: string;
  briefText: string;
  riskAppetite: number;
  activeTags: string[];
  boardResults: BoardAnalysisResult;
}

export const INITIAL_SAVED_ANALYSES: SavedBoardAnalysis[] = [
  {
    id: "archive-deal-01",
    timestamp: "2026-10-18T14:32:00.000Z",
    briefText:
      "Apex Global Financial Services — $1.15M ACV 3-year enterprise license ($320,000 CAPEX). Custom 99.99% uptime SLA with capped 12-month mutual indemnification and Net-45 payment terms.",
    riskAppetite: 3,
    activeTags: ["Enterprise Sales", "Legal Compliance"],
    boardResults: {
      skeptic:
        "Mutual indemnification is cleanly capped at 12 months ACV ($1.15M) and SOC2 Type II data residency terms align with standard enterprise MSA protections.",
      singlePointOfFailure: "Standard 99.99% SLA credit cap verification",
      skepticCitedRule: "[POL-LEG-02]",
      legalVeto: false,
      visionary:
        "Tier-1 banking anchor logo unlocks $1.15M high-margin ARR with strong multi-region expansion upside in Year 2.",
      marketCatalyst: "Tier-1 Financial Services Logo Expansion",
      visionaryCitedRule: "GENERAL_RISK",
      operator:
        "Dedicated multi-region deployment fits within existing Q4 SRE capacity with a 6-week onboarding runway.",
      timeToValue: "6 Weeks to Production Go-Live",
      operatorCitedRule: "[POL-OPS-01]",
      financier:
        "74% gross margin and 8.4-month payback period comfortably outperform corporate capital efficiency gates.",
      hiddenCapex: "$320,000 upfront infrastructure & onboarding CAPEX",
      financierCitedRule: "[POL-FIN-03]",
      extractedFinancials: {
        extracted_capex: 320000,
        projected_annual_return: 850000,
      },
      financialMetrics: calculateRiskAdjustedFinancials(
        { extracted_capex: 320000, projected_annual_return: 850000 },
        3
      ),
      verdict: {
        decision: "GO",
        riskScore: 24,
        successProbability: 89,
        criticalCondition:
          "Execute standard multi-region SLA addendum prior to Q4 provisioning.",
        justification:
          "All 4 sitting directors approved: liability is capped at 1x ACV, gross margin reaches 74%, and payback completes in 8.4 months.",
      },
    },
  },
  {
    id: "archive-deal-02",
    timestamp: "2026-10-14T09:15:00.000Z",
    briefText:
      "Vanguard Defense Logistics — $640,000 annual contract ($480,000 CAPEX) requesting uncapped consequential liability, custom on-prem air-gapped deployment in 3 weeks, and Net-90 billing.",
    riskAppetite: 2,
    activeTags: ["Legal Compliance", "Operations & SLA"],
    boardResults: {
      skeptic:
        "Uncapped consequential liability and unilateral IP assignment trigger an immediate Legal Veto under corporate indemnification policy.",
      singlePointOfFailure: "Uncapped consequential & IP liability exposure",
      skepticCitedRule: "[POL-LEG-01]",
      legalVeto: true,
      visionary:
        "High strategic visibility in defense logistics, but contract terms shift disproportionate balance-sheet risk onto TryLume.",
      marketCatalyst: "Public Sector Reference Account",
      visionaryCitedRule: "GENERAL_RISK",
      operator:
        "3-week air-gapped custom deployment is unfeasible without pulling 4 senior SREs off core cloud reliability.",
      timeToValue: "14 Weeks Realistic Air-Gapped Delivery",
      operatorCitedRule: "[POL-OPS-02]",
      financier:
        "Net-90 payment terms combined with $480,000 upfront CAPEX violate the 14-month payback and Net-45 cash-flow policy.",
      hiddenCapex: "$480,000 custom air-gapped engineering CAPEX",
      financierCitedRule: "[POL-FIN-02]",
      extractedFinancials: {
        extracted_capex: 480000,
        projected_annual_return: 310000,
      },
      financialMetrics: calculateRiskAdjustedFinancials(
        { extracted_capex: 480000, projected_annual_return: 310000 },
        2
      ),
      verdict: {
        decision: LEGAL_VETO_STATUS,
        riskScore: 88,
        successProbability: 22,
        criticalCondition:
          "Cap liability at 12 months fees, extend air-gapped delivery to 12 weeks, and revise billing to Net-45.",
        justification:
          "Veto Matrix Override: Security & AI Risk Gate issued a binding veto due to uncapped liability and IP assignment clauses.",
      },
    },
  },
  {
    id: "archive-deal-03",
    timestamp: "2026-10-09T16:48:00.000Z",
    briefText:
      "Helios Biotech Corp — $520,000 ACV SaaS renewal & expansion ($210,000 CAPEX) with custom HIPAA BAA audit schedule and Net-60 billing request.",
    riskAppetite: 3,
    activeTags: ["Enterprise Sales", "Pricing & Margin"],
    boardResults: {
      skeptic:
        "HIPAA BAA terms are compliant provided annual audit notice is set to 30 business days.",
      singlePointOfFailure: "Custom customer audit notice window",
      skepticCitedRule: "[POL-LEG-02]",
      legalVeto: false,
      visionary:
        "Expands existing life-sciences footprint by 140% NRR with strong multi-year lock-in.",
      marketCatalyst: "140% Net Dollar Retention Expansion",
      visionaryCitedRule: "GENERAL_RISK",
      operator:
        "Existing dedicated cluster supports additional biotech workloads with zero custom engineering.",
      timeToValue: "2 Weeks Provisioning",
      operatorCitedRule: "[POL-OPS-03]",
      financier:
        "69% gross margin meets threshold, though Net-60 billing requires CFO sign-off or redlining to Net-45.",
      hiddenCapex: "$210,000 expansion provisioning CAPEX",
      financierCitedRule: "[POL-FIN-02]",
      extractedFinancials: {
        extracted_capex: 210000,
        projected_annual_return: 440000,
      },
      financialMetrics: calculateRiskAdjustedFinancials(
        { extracted_capex: 210000, projected_annual_return: 440000 },
        3
      ),
      verdict: {
        decision: "CONDITIONAL GO",
        riskScore: 41,
        successProbability: 76,
        criticalCondition:
          "Adjust payment terms from Net-60 to Net-45 and require 30-day advance notice for on-site audits.",
        justification:
          "Strong unit economics (69% margin, 6.9-month payback); proceed upon standardizing payment terms to Net-45.",
      },
    },
  },
];

export function getDecisionBadgeClasses(decision: VerdictDecision): string {
  switch (decision as string) {
    case "GO":
      return "bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 dark:border-emerald-400/30 backdrop-blur-md";
    case "NO GO":
    case POLICY_REJECTED_STATUS:
    case LEGAL_VETO_STATUS:
    case "BLOCKED BY LEGAL VETO":
      return "bg-rose-500/15 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/30 dark:border-rose-400/30 backdrop-blur-md";
    case "CONDITIONAL GO":
    default:
      return "bg-amber-500/15 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30 dark:border-amber-400/30 backdrop-blur-md";
  }
}

function formatDecisionTimestamp(iso: string): string {
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return iso;
  }
}

function formatBriefSnippet(text: string): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= 68) return normalized;
  return `${normalized.slice(0, 68).trim()}...`;
}

function getRiskAppetiteLabel(level: number): string {
  if (level <= 2) return "Defensive";
  if (level >= 4) return "Aggressive";
  return "Balanced";
}

interface PastDecisionsViewProps {
  savedAnalyses: SavedBoardAnalysis[];
  onSavedAnalysesChange?: (updated: SavedBoardAnalysis[]) => void;
}

export function PastDecisionsView({
  savedAnalyses,
  onSavedAnalysesChange,
}: PastDecisionsViewProps) {
  const [internalAnalyses, setInternalAnalyses] =
    useState<SavedBoardAnalysis[]>(savedAnalyses);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] =
    useState<SavedBoardAnalysis | null>(null);

  useEffect(() => {
    setInternalAnalyses(savedAnalyses);
    setSelectedIds((prev) =>
      prev.filter((id) => savedAnalyses.some((item) => item.id === id))
    );
  }, [savedAnalyses]);

  const items = onSavedAnalysesChange ? savedAnalyses : internalAnalyses;

  const commitUpdatedAnalyses = (updated: SavedBoardAnalysis[]) => {
    setInternalAnalyses(updated);
    onSavedAnalysesChange?.(updated);
    try {
      window.localStorage.setItem(
        SAVED_ANALYSES_STORAGE_KEY,
        JSON.stringify(updated)
      );
    } catch {
      // Ignore storage access errors
    }
  };

  const allSelected =
    items.length > 0 && selectedIds.length === items.length;

  const handleToggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((item) => item.id));
    }
  };

  const handleToggleSelectItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSingle = (id: string) => {
    const updated = items.filter((item) => item.id !== id);
    commitUpdatedAnalyses(updated);
    setSelectedIds((prev) => prev.filter((selectedId) => selectedId !== id));
    if (selectedAnalysis?.id === id) {
      setSelectedAnalysis(null);
    }
  };

  const handleBulkDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    const selectedSet = new Set(selectedIds);
    const updated = items.filter((item) => !selectedSet.has(item.id));
    commitUpdatedAnalyses(updated);
    if (selectedAnalysis && selectedSet.has(selectedAnalysis.id)) {
      setSelectedAnalysis(null);
    }
    setSelectedIds([]);
  };

  // Close slide-over on Escape key
  useEffect(() => {
    if (!selectedAnalysis) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedAnalysis(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedAnalysis]);

  return (
    <div className="flex-1 flex flex-col font-sans font-normal">
      {/* Translucent Glass Column: Decision Archive */}
      <div className="bg-[#f8f8f7] border border-black/[0.08] shadow-sm dark:bg-white/[0.04] dark:border dark:border-white/[0.07] rounded-[18px] p-4 backdrop-blur-md flex flex-col gap-3.5">
        {/* Top Action Bar: Select All + Bulk Delete */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1 min-h-[34px]">
          <div className="flex items-center gap-3">
            {items.length > 0 && (
              <label
                data-testid="archive-select-all-label"
                className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-white/80 cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  aria-label="Select All"
                  data-testid="archive-select-all-checkbox"
                  checked={allSelected}
                  onChange={handleToggleSelectAll}
                  className="sr-only peer"
                />
                <span
                  className={cn(
                    "w-4 h-4 rounded-md border flex items-center justify-center transition-all",
                    allSelected
                      ? "bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-900"
                      : "bg-white/70 dark:bg-white/[0.06] border-slate-300 dark:border-white/20 hover:border-slate-500 dark:hover:border-white/40"
                  )}
                >
                  {allSelected && (
                    <Check strokeWidth={2.75} className="w-3 h-3" />
                  )}
                </span>
                <span>Select All</span>
              </label>
            )}
            <span className="text-xs text-slate-500 dark:text-white/50 font-mono">
              {items.length} {items.length === 1 ? "decision" : "decisions"}
            </span>
          </div>

          {selectedIds.length > 0 && (
            <button
              type="button"
              data-testid="archive-bulk-delete-button"
              onClick={handleBulkDeleteSelected}
              className="bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 strokeWidth={1.85} className="h-3.5 w-3.5 shrink-0" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          )}
        </div>

        {/* Inner Dark/Frosted Historical Decisions Card */}
        <div className="bg-[#ffffff] hover:bg-[#fcfcfb] border border-black/[0.08] shadow-sm dark:bg-neutral-950/55 dark:hover:bg-neutral-950/75 dark:border dark:border-white/[0.08] dark:shadow-lg rounded-2xl overflow-hidden transition-all duration-200">
          {items.length === 0 ? (
            <div className="px-6 py-16 flex flex-col items-center justify-center text-center select-none">
              <div className="w-10 h-10 rounded-full bg-slate-900/10 dark:bg-white/15 flex items-center justify-center mb-3 text-slate-700 dark:text-white">
                <Clock strokeWidth={1.75} className="h-4 w-4" />
              </div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-1 tracking-tight">
                No past project decisions recorded yet
              </h3>
              <p className="text-xs font-normal text-slate-600 dark:text-white/75 max-w-sm leading-relaxed">
                Run a feasibility scan in the New Brief view to automatically archive
                project scope analyses, risk scores, and verdicts here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-900/[0.06] dark:border-white/[0.08] text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-white/40">
                    <th className="py-3 pl-4 pr-2 w-10 font-medium">
                      <span className="sr-only">Select</span>
                    </th>
                    <th className="py-3 px-4 font-medium">Date</th>
                    <th className="py-3 px-4 font-medium">Executive Brief</th>
                    <th className="py-3 px-4 font-medium">CAPEX</th>
                    <th className="py-3 px-4 font-medium">Risk Appetite</th>
                    <th className="py-3 px-4 font-medium">Decision</th>
                    <th className="py-3 px-4 font-medium text-right">
                      Risk Score
                    </th>
                    <th className="py-3 pl-2 pr-4 w-12 font-medium text-right">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/[0.06] dark:divide-white/[0.08] text-xs">
                  {items.map((item) => {
                    const rawDecision = item.boardResults.verdict.decision;
                    const decision =
                      (rawDecision as string) === "BLOCKED BY LEGAL VETO"
                        ? LEGAL_VETO_STATUS
                        : rawDecision;
                    const riskScore = item.boardResults.verdict.riskScore;
                    const formattedCapex =
                      item.boardResults.financialMetrics?.formattedAdjustedCapex ??
                      formatPolicyCurrency(
                        item.boardResults.extractedFinancials?.extracted_capex ??
                          0
                      );
                    const isChecked = selectedIds.includes(item.id);
                    return (
                      <tr
                        key={item.id}
                        data-testid={`archive-decision-row-${item.id}`}
                        onClick={() => setSelectedAnalysis(item)}
                        className={cn(
                          "group transition-colors cursor-pointer",
                          isChecked
                            ? "bg-slate-900/[0.04] dark:bg-white/[0.06]"
                            : "hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.04]"
                        )}
                      >
                        <td
                          className="py-3.5 pl-4 pr-2 whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <label className="inline-flex items-center justify-center cursor-pointer">
                            <input
                              type="checkbox"
                              aria-label={`Select decision ${item.id}`}
                              data-testid={`archive-checkbox-${item.id}`}
                              checked={isChecked}
                              onChange={() => handleToggleSelectItem(item.id)}
                              className="sr-only peer"
                            />
                            <span
                              className={cn(
                                "w-4 h-4 rounded-md border flex items-center justify-center transition-all",
                                isChecked
                                  ? "bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-900"
                                  : "bg-white/70 dark:bg-white/[0.06] border-slate-300 dark:border-white/20 hover:border-slate-500 dark:hover:border-white/40"
                              )}
                            >
                              {isChecked && (
                                <Check strokeWidth={2.75} className="w-3 h-3" />
                              )}
                            </span>
                          </label>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-[11px] font-mono text-slate-400 dark:text-white/45 tabular-nums">
                          {formatDecisionTimestamp(item.timestamp)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-900 dark:text-white font-medium max-w-xs sm:max-w-md truncate">
                          {formatBriefSnippet(item.briefText)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap font-mono font-medium tabular-nums text-slate-700 dark:text-white/85">
                          {formattedCapex}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs font-normal text-slate-600 dark:text-white/75">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="font-medium text-slate-900 dark:text-white tabular-nums">
                              {item.riskAppetite}/5
                            </span>
                            <span className="text-slate-400 dark:text-white/45">
                              · {getRiskAppetiteLabel(item.riskAppetite)}
                            </span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={cn(
                              "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide border",
                              getDecisionBadgeClasses(decision)
                            )}
                          >
                            {decision}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-right font-mono font-medium tabular-nums text-slate-900 dark:text-white">
                          {riskScore}%
                        </td>
                        <td
                          className="py-3.5 pl-2 pr-4 whitespace-nowrap text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            aria-label={`Delete decision ${item.id}`}
                            data-testid={`archive-delete-single-${item.id}`}
                            onClick={() => handleDeleteSingle(item.id)}
                            className="text-slate-400 dark:text-white/40 hover:text-rose-400 hover:bg-rose-500/10 p-1.5 rounded-lg transition inline-flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 strokeWidth={1.75} className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Slide-Over Detail Panel */}
      {selectedAnalysis && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/30 dark:bg-black/60 backdrop-blur-xs transition-opacity"
          onClick={() => setSelectedAnalysis(null)}
        >
          <div
            className="relative w-full max-w-2xl h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-gray-200 via-gray-100 to-zinc-200 dark:bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] dark:from-zinc-800 dark:via-zinc-950 dark:to-slate-900 border-l border-white/60 dark:border-white/10 flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Slide-Over Header */}
            <div className="h-16 px-6 flex items-center justify-between bg-white/40 backdrop-blur-2xl border-b border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:bg-white/5 dark:backdrop-blur-2xl dark:border-b dark:border-white/10 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] shrink-0">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium tracking-wide border",
                    getDecisionBadgeClasses(
                      selectedAnalysis.boardResults.verdict.decision
                    )
                  )}
                >
                  {(selectedAnalysis.boardResults.verdict.decision as string) ===
                  "BLOCKED BY LEGAL VETO"
                    ? LEGAL_VETO_STATUS
                    : selectedAnalysis.boardResults.verdict.decision}
                </span>
                <span className="text-xs font-normal text-gray-600 dark:text-gray-400 tabular-nums">
                  {formatDecisionTimestamp(selectedAnalysis.timestamp)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAnalysis(null)}
                aria-label="Close decision details"
                className="p-1.5 rounded-full text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-white/50 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X strokeWidth={1.75} className="h-4 w-4" />
              </button>
            </div>

            {/* Slide-Over Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {selectedAnalysis.boardResults.policyGate?.violated &&
                selectedAnalysis.boardResults.policyGate.bannerMessage && (
                  <div
                    role="alert"
                    className="rounded-2xl px-4 py-3.5 bg-rose-500/15 dark:bg-rose-500/20 backdrop-blur-2xl border border-rose-500/35 dark:border-rose-400/35 shadow-[0_8px_30px_rgba(244,63,94,0.12)] flex items-start gap-3"
                  >
                    <ShieldAlert
                      strokeWidth={1.75}
                      className="h-4 w-4 text-rose-700 dark:text-rose-300 shrink-0 mt-0.5"
                    />
                    <span className="text-xs font-semibold text-rose-800 dark:text-rose-200 leading-relaxed">
                      {selectedAnalysis.boardResults.policyGate.bannerMessage}
                    </span>
                  </div>
                )}

              {/* Archived Executive Brief */}
              <div className="bg-white/40 backdrop-blur-2xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:bg-white/5 dark:backdrop-blur-2xl dark:border dark:border-white/10 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] hover:bg-white/50 dark:hover:bg-white/10 rounded-2xl p-5 flex flex-col gap-3 transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gray-600 dark:text-gray-400">
                    Executive Brief
                  </h3>
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400 tabular-nums">
                    Risk Appetite: {selectedAnalysis.riskAppetite}/5 (
                    {getRiskAppetiteLabel(selectedAnalysis.riskAppetite)})
                  </span>
                </div>
                <p className="text-[13px] font-normal text-gray-900 dark:text-gray-100 leading-relaxed whitespace-pre-wrap">
                  {selectedAnalysis.briefText}
                </p>
                {selectedAnalysis.activeTags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/60 dark:border-white/10">
                    {selectedAnalysis.activeTags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-0.5 rounded-full text-[11px] font-medium bg-white/50 dark:bg-black/20 backdrop-blur-md border border-gray-300/50 dark:border-white/10 text-gray-900 dark:text-gray-100"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Full Verdict Card */}
              <div className="bg-white/40 backdrop-blur-2xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:bg-white/5 dark:backdrop-blur-2xl dark:border dark:border-white/10 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] hover:bg-white/50 dark:hover:bg-white/10 rounded-2xl p-5 flex flex-col gap-4 transition-colors">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 tracking-tight">
                    THE VERDICT
                  </h3>
                  <span
                    className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium tracking-wide border",
                      getDecisionBadgeClasses(
                        selectedAnalysis.boardResults.verdict.decision
                      )
                    )}
                  >
                    {selectedAnalysis.boardResults.verdict.decision}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-3 border-y border-white/60 dark:border-white/10">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400">
                        Risk Score
                      </span>
                      <span className="text-lg font-semibold tabular-nums text-gray-900 dark:text-gray-100">
                        {selectedAnalysis.boardResults.verdict.riskScore}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/50 dark:bg-black/20 backdrop-blur-md border border-gray-300/50 dark:border-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gray-600 dark:bg-gray-400"
                        style={{
                          width: `${selectedAnalysis.boardResults.verdict.riskScore}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400">
                        Success Probability
                      </span>
                      <span className="text-lg font-semibold tabular-nums text-gray-900 dark:text-gray-100">
                        {
                          selectedAnalysis.boardResults.verdict
                            .successProbability
                        }
                        %
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/50 dark:bg-black/20 backdrop-blur-md border border-gray-300/50 dark:border-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gray-900 dark:bg-gray-100"
                        style={{
                          width: `${selectedAnalysis.boardResults.verdict.successProbability}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {(() => {
                  const { cleanJustification, vetoNotice } =
                    extractVetoMatrixNotice(
                      selectedAnalysis.boardResults.verdict.justification
                    );
                  return (
                    <>
                      <p className="text-[13px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed">
                        {cleanJustification}
                      </p>
                      {vetoNotice && (
                        <div className="rounded-xl px-3.5 py-2.5 bg-rose-500/10 dark:bg-rose-500/15 border border-rose-500/35 dark:border-rose-400/35 flex items-start gap-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                          <ShieldAlert
                            strokeWidth={1.9}
                            className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5"
                          />
                          <span className="font-mono text-[11px] leading-relaxed">
                            {vetoNotice}
                          </span>
                        </div>
                      )}
                    </>
                  );
                })()}

                <div className="pt-2 border-t border-white/60 dark:border-white/10 flex flex-col gap-1">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400">
                    Critical Condition
                  </span>
                  <span className="text-xs font-normal text-gray-900 dark:text-gray-100 leading-snug">
                    {selectedAnalysis.boardResults.verdict.criticalCondition}
                  </span>
                </div>
              </div>

              {/* 4 Agent Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white/40 backdrop-blur-2xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:bg-white/5 dark:backdrop-blur-2xl dark:border dark:border-white/10 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] hover:bg-white/50 dark:hover:bg-white/10 rounded-2xl p-5 flex flex-col gap-2.5 transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 tracking-tight">
                      Security &amp; AI Risk Gate
                    </h4>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-medium tracking-[0.08em] uppercase bg-transparent text-rose-600 dark:text-rose-400 border border-rose-500/35 dark:border-rose-400/30">
                        {AGENT_AUTHORITY_BADGES.skeptic}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-white/50 dark:bg-black/20 text-gray-800 dark:text-gray-200 border border-gray-300/50 dark:border-white/10">
                        {resolveAgentCitedRuleId(
                          "skeptic",
                          selectedAnalysis.boardResults.skepticCitedRule,
                          selectedAnalysis.boardResults.skeptic,
                          selectedAnalysis.boardResults.singlePointOfFailure,
                          selectedAnalysis.boardResults.legalVeto
                        )}
                      </span>
                    </div>
                  </div>
                  <p className="text-[13px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed">
                    {selectedAnalysis.boardResults.skeptic}
                  </p>
                  <div className="mt-auto pt-3 border-t border-white/60 dark:border-white/10 flex flex-col gap-1">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400">
                      Single Point of Failure
                    </span>
                    <span className="text-xs font-normal text-gray-900 dark:text-gray-100 leading-snug">
                      {selectedAnalysis.boardResults.singlePointOfFailure}
                    </span>
                  </div>
                </div>

                <div className="bg-white/40 dark:bg-white/5 backdrop-blur-2xl border border-purple-500/40 hover:border-purple-400/60 shadow-[0_0_25px_-5px_rgba(168,85,247,0.25)] hover:bg-white/50 dark:hover:bg-white/10 rounded-2xl p-5 flex flex-col gap-2.5 transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 tracking-tight">
                      Business Value &amp; Upside
                    </h4>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-medium tracking-[0.08em] uppercase bg-purple-500/10 text-purple-300 border border-purple-500/30">
                        {AGENT_AUTHORITY_BADGES.visionary}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-white/50 dark:bg-black/20 text-gray-800 dark:text-gray-200 border border-gray-300/50 dark:border-white/10">
                        {selectedAnalysis.boardResults.visionaryCitedRule ??
                          RULE_ID_GENERAL_RISK}
                      </span>
                    </div>
                  </div>
                  <p className="text-[13px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed">
                    {selectedAnalysis.boardResults.visionary}
                  </p>
                  <div className="mt-auto pt-3 border-t border-white/60 dark:border-white/10 flex flex-col gap-1">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400">
                      Market Catalyst
                    </span>
                    <span className="text-xs font-normal text-gray-900 dark:text-gray-100 leading-snug">
                      {selectedAnalysis.boardResults.marketCatalyst}
                    </span>
                  </div>
                </div>

                <div className="bg-white/40 backdrop-blur-2xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:bg-white/5 dark:backdrop-blur-2xl dark:border dark:border-white/10 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] hover:bg-white/50 dark:hover:bg-white/10 rounded-2xl p-5 flex flex-col gap-2.5 transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 tracking-tight">
                      Timeline &amp; Delivery Reality
                    </h4>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-medium tracking-[0.08em] uppercase bg-transparent text-sky-600 dark:text-sky-400 border border-sky-500/35 dark:border-sky-400/30">
                        {AGENT_AUTHORITY_BADGES.operator}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-white/50 dark:bg-black/20 text-gray-800 dark:text-gray-200 border border-gray-300/50 dark:border-white/10">
                        {resolveAgentCitedRuleId(
                          "operator",
                          selectedAnalysis.boardResults.operatorCitedRule,
                          selectedAnalysis.boardResults.operator,
                          selectedAnalysis.boardResults.timeToValue
                        )}
                      </span>
                    </div>
                  </div>
                  <p className="text-[13px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed">
                    {selectedAnalysis.boardResults.operator}
                  </p>
                  <div className="mt-auto pt-3 border-t border-white/60 dark:border-white/10 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400">
                      Time to Value
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/50 dark:bg-black/20 backdrop-blur-md border border-gray-300/50 dark:border-white/10 text-gray-900 dark:text-gray-100">
                      {selectedAnalysis.boardResults.timeToValue}
                    </span>
                  </div>
                </div>

                <div className="bg-white/40 backdrop-blur-2xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:bg-white/5 dark:backdrop-blur-2xl dark:border dark:border-white/10 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] hover:bg-white/50 dark:hover:bg-white/10 rounded-2xl p-5 flex flex-col gap-3 transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 tracking-tight">
                        Budget &amp; Effort Estimator
                      </h4>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-medium tracking-[0.08em] uppercase bg-transparent text-emerald-600 dark:text-emerald-400 border border-emerald-500/35 dark:border-emerald-400/30">
                        {AGENT_AUTHORITY_BADGES.financier}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-white/50 dark:bg-black/20 text-gray-800 dark:text-gray-200 border border-gray-300/50 dark:border-white/10">
                        {resolveAgentCitedRuleId(
                          "financier",
                          selectedAnalysis.boardResults.financierCitedRule,
                          selectedAnalysis.boardResults.financier,
                          selectedAnalysis.boardResults.hiddenCapex
                        )}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 dark:border-emerald-400/30 backdrop-blur-md shadow-[0_0_16px_rgba(16,185,129,0.12)]">
                      <Check strokeWidth={2.25} className="h-3 w-3 shrink-0" />
                      <span>Deterministic Engine Verified</span>
                    </span>
                  </div>
                  {(() => {
                    const metrics =
                      selectedAnalysis.boardResults.financialMetrics ??
                      calculateRiskAdjustedFinancials(
                        selectedAnalysis.boardResults.extractedFinancials,
                        selectedAnalysis.riskAppetite
                      );
                    return (
                      <div className="rounded-xl p-3 bg-white/50 dark:bg-black/25 backdrop-blur-md border border-emerald-500/25 dark:border-emerald-400/20 grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[10px] font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400">
                            Risk-Adjusted ROI
                          </span>
                          <span className="text-base font-semibold tabular-nums text-gray-900 dark:text-gray-100">
                            {`${metrics.riskAdjustedRoi > 0 ? "+" : ""}${metrics.riskAdjustedRoi.toFixed(1)}%`}
                          </span>
                        </div>
                        <div className="flex flex-col gap-0.5 border-l border-white/60 dark:border-white/10 pl-3">
                          <span className="text-[10px] font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400">
                            Payback Period
                          </span>
                          <span className="text-base font-semibold tabular-nums text-gray-900 dark:text-gray-100">
                            {`${metrics.paybackPeriodMonths.toFixed(1)} mos`}
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                  <p className="text-[13px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed">
                    {selectedAnalysis.boardResults.financier}
                  </p>
                  <div className="mt-auto pt-3 border-t border-white/60 dark:border-white/10 flex flex-col gap-1">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400">
                      Hidden CAPEX
                    </span>
                    <span className="text-xs font-normal text-gray-900 dark:text-gray-100 leading-snug">
                      {selectedAnalysis.boardResults.hiddenCapex}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
