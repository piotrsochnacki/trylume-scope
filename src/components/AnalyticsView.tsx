import {
  CheckCircle2,
  Clock,
  FileStack,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

interface KpiMetric {
  label: string;
  value: string;
  delta: string;
  icon: LucideIcon;
  accentClassName: string;
}

const KPI_METRICS: ReadonlyArray<KpiMetric> = [
  {
    label: "Projects Reviewed",
    value: "142",
    delta: "+18% this quarter",
    icon: FileStack,
    accentClassName: "text-slate-600 dark:text-white/70",
  },
  {
    label: "Approval Rate",
    value: "82%",
    delta: "116 Approved • 26 Blocked",
    icon: CheckCircle2,
    accentClassName: "text-emerald-600 dark:text-emerald-400",
  },
  {
    label: "Capital Protected",
    value: "$2.4M",
    delta: "Risky CAPEX blocked by Veto/Policy gates",
    icon: ShieldCheck,
    accentClassName: "text-rose-600 dark:text-rose-400",
  },
  {
    label: "Team Time Saved",
    value: "320 hrs",
    delta: "~2.2 hrs saved per project review",
    icon: Clock,
    accentClassName: "text-cyan-600 dark:text-cyan-400",
  },
];

interface MonthlyOutcomePoint {
  month: string;
  approvedCount: number;
  blockedCount: number;
  approvedPct: number;
  blockedPct: number;
  approvedBarHeightPct: number;
  blockedBarHeightPct: number;
}

const MONTHLY_OUTCOMES: ReadonlyArray<MonthlyOutcomePoint> = [
  {
    month: "May",
    approvedCount: 15,
    blockedCount: 5,
    approvedPct: 75,
    blockedPct: 25,
    approvedBarHeightPct: 62,
    blockedBarHeightPct: 24,
  },
  {
    month: "Jun",
    approvedCount: 17,
    blockedCount: 5,
    approvedPct: 77,
    blockedPct: 23,
    approvedBarHeightPct: 70,
    blockedBarHeightPct: 24,
  },
  {
    month: "Jul",
    approvedCount: 19,
    blockedCount: 4,
    approvedPct: 83,
    blockedPct: 17,
    approvedBarHeightPct: 78,
    blockedBarHeightPct: 19,
  },
  {
    month: "Aug",
    approvedCount: 20,
    blockedCount: 5,
    approvedPct: 80,
    blockedPct: 20,
    approvedBarHeightPct: 82,
    blockedBarHeightPct: 24,
  },
  {
    month: "Sep",
    approvedCount: 22,
    blockedCount: 4,
    approvedPct: 85,
    blockedPct: 15,
    approvedBarHeightPct: 90,
    blockedBarHeightPct: 19,
  },
  {
    month: "Oct",
    approvedCount: 23,
    blockedCount: 3,
    approvedPct: 88,
    blockedPct: 12,
    approvedBarHeightPct: 95,
    blockedBarHeightPct: 15,
  },
];

interface RiskBottleneckItem {
  name: string;
  explanation: string;
  percentage: number;
  barClassName: string;
  dotClassName: string;
  pctTextClassName: string;
}

const PRIMARY_RISK_BOTTLENECKS: ReadonlyArray<RiskBottleneckItem> = [
  {
    name: "Security & AI Risk Gate",
    explanation: "Caught GDPR data-privacy & AI hallucination risks",
    percentage: 45,
    barClassName: "bg-rose-500/55 opacity-75",
    dotClassName: "bg-rose-500/75",
    pctTextClassName: "text-rose-600/80 dark:text-rose-400/80",
  },
  {
    name: "Timeline & Delivery Reality",
    explanation: "Flagged unrealistic deadlines vs. engineering capacity",
    percentage: 25,
    barClassName: "bg-cyan-500/55 opacity-75",
    dotClassName: "bg-cyan-500/75",
    pctTextClassName: "text-cyan-600/80 dark:text-cyan-400/80",
  },
  {
    name: "Budget & Effort Estimator",
    explanation: "Blocked projects below target profit margin or budget gates",
    percentage: 18,
    barClassName: "bg-emerald-500/55 opacity-75",
    dotClassName: "bg-emerald-500/75",
    pctTextClassName: "text-emerald-600/80 dark:text-emerald-400/80",
  },
  {
    name: "Business Value & Upside",
    explanation: "Identified low-reusability one-off scope distractions",
    percentage: 12,
    barClassName: "bg-purple-500/55 opacity-75",
    dotClassName: "bg-purple-500/75",
    pctTextClassName: "text-purple-600/80 dark:text-purple-400/80",
  },
];

export function AnalyticsView() {
  return (
    <div
      data-testid="analytics-view"
      className="flex-1 flex flex-col font-sans font-normal gap-4"
    >
      {/* 4 Top Crystal-Clear Business Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {KPI_METRICS.map(({ label, value, delta, icon: Icon, accentClassName }) => (
          <div
            key={label}
            data-testid={`analytics-kpi-card-${label.toLowerCase().replace(/\s+/g, "-")}`}
            className="bg-[#f8f8f7] hover:bg-[#f5f5f3] border border-black/[0.08] shadow-sm dark:bg-neutral-950/55 dark:hover:bg-neutral-950/75 dark:border dark:border-white/[0.08] dark:shadow-lg rounded-2xl p-4 flex flex-col justify-between gap-2.5 backdrop-blur-md transition-all duration-200"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-white/85">
                {label}
              </span>
              <Icon
                strokeWidth={1.75}
                className={`h-4 w-4 shrink-0 ${accentClassName}`}
              />
            </div>

            <div>
              <div className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums">
                {value}
              </div>
              <p className="text-xs text-slate-500 dark:text-white/55 mt-1">
                {delta}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1">
        {/* Left Chart (span 2): Monthly Project Outcomes (Approved vs. Blocked) */}
        <div
          data-testid="analytics-monthly-outcomes-card"
          className="lg:col-span-2 bg-[#f8f8f7] hover:bg-[#f5f5f3] border border-black/[0.08] shadow-sm dark:bg-neutral-950/55 dark:hover:bg-neutral-950/75 dark:border dark:border-white/[0.08] dark:shadow-lg rounded-2xl p-5 backdrop-blur-md flex flex-col justify-between gap-4 transition-all duration-200"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Monthly Project Outcomes (Approved vs. Blocked)
              </h3>
              <p className="text-xs text-slate-500 dark:text-white/55 mt-0.5">
                Number of project briefs approved vs. rejected each month
              </p>
            </div>

            {/* Clear Color-Coded Legend */}
            <div
              data-testid="monthly-outcomes-legend"
              className="flex items-center gap-4 text-xs font-medium text-slate-700 dark:text-white/80"
            >
              <span className="inline-flex items-center gap-1.5 text-emerald-600/85 dark:text-emerald-400/80">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-emerald-500/70"
                />
                Approved
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-600/85 dark:text-rose-400/80">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-rose-500/70"
                />
                Blocked
              </span>
            </div>
          </div>

          {/* Side-by-Side Monthly Bars (May - Oct) */}
          <div className="relative pt-6 pb-2 flex-1 flex flex-col justify-end">
            {/* Horizontal Reference Lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-6 bottom-8 flex flex-col justify-between"
            >
              {[25, 20, 15, 10, 5, 0].map((tick) => (
                <div
                  key={tick}
                  className="flex items-center gap-3 w-full border-b border-dashed border-slate-200/80 dark:border-white/[0.07]"
                >
                  <span className="text-[10px] font-mono text-slate-400 dark:text-white/35 tabular-nums -translate-y-2">
                    {tick}
                  </span>
                </div>
              ))}
            </div>

            <div className="relative z-10 grid grid-cols-6 gap-3 pl-7 pt-2 h-52 items-end">
              {MONTHLY_OUTCOMES.map((point) => (
                <div
                  key={point.month}
                  data-testid={`monthly-outcome-${point.month.toLowerCase()}`}
                  className="flex flex-col items-center h-full justify-end gap-2 group"
                >
                  <div className="w-full h-40 flex items-end justify-center gap-1.5 sm:gap-2 px-1">
                    {/* Emerald Bar: Approved */}
                    <div className="flex flex-col items-center justify-end h-full w-full max-w-[22px]">
                      <span className="text-[10px] font-mono font-semibold text-emerald-600/80 dark:text-emerald-400/80 group-hover:opacity-100 mb-1 tabular-nums">
                        {point.approvedCount}
                      </span>
                      <div
                        data-testid={`bar-approved-${point.month.toLowerCase()}`}
                        style={{ height: `${point.approvedBarHeightPct}%` }}
                        title={`${point.month} Approved: ${point.approvedCount} projects (${point.approvedPct}%)`}
                        className="w-full rounded-t-md bg-gradient-to-t from-emerald-500/15 to-emerald-400/45 border-t border-emerald-400/60 dark:from-emerald-500/10 dark:to-emerald-400/40 backdrop-blur-xs transition-all duration-300 group-hover:brightness-110"
                      />
                    </div>

                    {/* Crimson/Rose Bar: Blocked / Vetoed */}
                    <div className="flex flex-col items-center justify-end h-full w-full max-w-[22px]">
                      <span className="text-[10px] font-mono font-semibold text-rose-600/80 dark:text-rose-400/80 group-hover:opacity-100 mb-1 tabular-nums">
                        {point.blockedCount}
                      </span>
                      <div
                        data-testid={`bar-blocked-${point.month.toLowerCase()}`}
                        style={{ height: `${point.blockedBarHeightPct}%` }}
                        title={`${point.month} Blocked / Vetoed: ${point.blockedCount} projects (${point.blockedPct}%)`}
                        className="w-full rounded-t-md bg-gradient-to-t from-rose-500/15 to-rose-400/45 border-t border-rose-400/60 dark:from-rose-500/10 dark:to-rose-400/40 backdrop-blur-xs transition-all duration-300 group-hover:brightness-110"
                      />
                    </div>
                  </div>
                  <span className="text-xs font-medium text-slate-600 dark:text-white/65 tabular-nums">
                    {point.month}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Clean Footer Summary */}
          <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-white/55">
            <span>
              Total 6-month volume:{" "}
              <strong className="font-semibold text-slate-900 dark:text-white">
                116 Approved
              </strong>{" "}
              vs.{" "}
              <strong className="font-semibold text-rose-600 dark:text-rose-400">
                26 Blocked
              </strong>
            </span>
            <span className="tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
              88% Oct Approval Rate
            </span>
          </div>
        </div>

        {/* Right Card (span 1): Primary Risk Bottlenecks */}
        <div
          data-testid="analytics-risk-bottlenecks-card"
          className="lg:col-span-1 bg-[#f8f8f7] hover:bg-[#f5f5f3] border border-black/[0.08] shadow-sm dark:bg-neutral-950/55 dark:hover:bg-neutral-950/75 dark:border dark:border-white/[0.08] dark:shadow-lg rounded-2xl p-5 backdrop-blur-md flex flex-col justify-between gap-4 transition-all duration-200"
        >
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Primary Risk Bottlenecks
            </h3>
            <p className="text-xs text-slate-500 dark:text-white/55 mt-0.5">
              Which review stage catches the most project scope issues
            </p>
          </div>

          {/* 4 Color-Coded Role Bottleneck Bars with Plain 1-Line Explanation */}
          <div className="space-y-4 my-auto">
            {PRIMARY_RISK_BOTTLENECKS.map((item) => (
              <div key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full shrink-0 ${item.dotClassName}`}
                    />
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                      {item.name}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-mono font-semibold tabular-nums ${item.pctTextClassName}`}
                  >
                    {item.percentage}%
                  </span>
                </div>

                <div className="h-2 w-full rounded-full bg-slate-900/[0.06] dark:bg-white/[0.05] overflow-hidden">
                  <div
                    style={{ width: `${item.percentage}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${item.barClassName}`}
                  />
                </div>

                <p className="text-[11px] text-slate-500 dark:text-white/55 leading-snug">
                  {item.explanation}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.08] text-xs text-slate-500 dark:text-white/55">
            Breakdown of 26 blocked or redlined project briefs over the last 6 months.
          </div>
        </div>
      </div>
    </div>
  );
}
