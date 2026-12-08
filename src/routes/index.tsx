import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import {
  Activity,
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Copy,
  FileText,
  Folder,
  HelpCircle,
  Loader2,
  Menu,
  Mic,
  Moon,
  Paperclip,
  Settings,
  ShieldAlert,
  SquarePen,
  Sun,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  MODEL_TELEMETRY_PROFILES,
  WorkspaceSettingsProvider,
  getUiTranslations,
  useWorkspaceSettings,
  type LegalVetoSensitivity,
  type NavTabId,
} from "@/context/WorkspaceSettingsContext";
import {
  AgentRosterView,
  INITIAL_BOARD_AGENTS,
  type BoardAgentProfile,
} from "@/components/AgentRosterView";
import { AnalyticsView } from "@/components/AnalyticsView";
import {
  INITIAL_KNOWLEDGE_DOCUMENTS,
  KnowledgeBaseView,
  type KnowledgeDocument,
} from "@/components/KnowledgeBaseView";
import {
  INITIAL_SAVED_ANALYSES,
  PastDecisionsView,
  SAVED_ANALYSES_STORAGE_KEY,
  getDecisionBadgeClasses,
  type SavedBoardAnalysis,
} from "@/components/PastDecisionsView";
import {
  DEFAULT_MAX_CAPEX_LIMIT,
  DEFAULT_MAX_PAYBACK_MONTHS,
  LEGAL_VETO_STATUS,
  MAX_ACTIVE_BOARD_AGENTS,
  POLICY_REJECTED_STATUS,
  PRE_FLIGHT_FAILED_MESSAGE,
  STRESS_TEST_BREACH_LABEL,
  applyVetoMatrixToVerdict,
  calculateRiskAdjustedFinancials,
  calculateStressTestedFinancials,
  calculateSwarmFinOpsTelemetry,
  createPolicyViolationVerdict,
  evaluatePolicyGate,
  extractFinancialsFromBriefRegex,
  extractVetoMatrixNotice,
  formatPolicyCurrency,
  generatePathToGreenRemediation,
  getCurrencySymbol,
  replaceLegacyReviewerNames,
  resolveSeatModelConfig,
  runVertexBoardAnalysis,
  validatePreFlightBrief,
  type AnalysisPipelineStage,
  type BaseCurrency,
  type BoardAnalysisResult,
  type LlmRoutingModel,
  type SeatTier,
  type SystemLanguage,
} from "@/services/vertexBoardService";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TryLume Scope — AI Project Feasibility & Risk Scanner" },
      {
        name: "description",
        content: "TryLume Scope — AI Project Feasibility & Risk Scanner.",
      },
      {
        property: "og:title",
        content: "TryLume Scope — AI Project Feasibility & Risk Scanner",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: TryLumeCouncilShell,
});

const SAMPLE_BRIEF_PILLS = [
  {
    id: "software",
    label: "AI Voice Assistant",
    brief:
      "Hands-free AI voice assistant for 400 delivery drivers ($45,000 budget, $15,000 upfront setup), 3-week deadline, GDPR voice recording rules & full IP transfer.",
  },
  {
    id: "hvac",
    label: "Vision AI Scan-to-Basket",
    brief:
      "Mobile camera Scan-to-Basket feature for $180,000 ($135,000 engineering & GPU cost, 18% margin), Net-90 terms, 24/7 support & zero-hallucination SKU matching.",
  },
  {
    id: "enterprise",
    label: "IoT Water Sensor",
    brief:
      "Smart IoT water leak sensor network across 14 buildings ($420,000 CAPEX, $260,000 annual savings), 99.95% alert uptime SLA & Net-60 terms.",
  },
] as const;

interface IntelligentRoutingModeOption {
  id: "Smart Triage" | "Balanced Pro" | "Hybrid Brain" | "Apex Argon";
  shortLabel: string;
  title: string;
  badgeText: string;
  badgeClassName: string;
  subtitle: string;
}

const INTELLIGENT_ROUTING_MODES: ReadonlyArray<IntelligentRoutingModeOption> = [
  {
    id: "Smart Triage",
    shortLabel: "Smart Triage",
    title: "Smart Triage",
    badgeText: "~89% savings",
    badgeClassName:
      "bg-black/[0.05] text-[#2b2b2b] dark:bg-white/[0.08] dark:text-white/80 border border-black/[0.1] dark:border-white/[0.12]",
    subtitle:
      "Lean and fast. Uses 3.5 Flash-Lite for math/timeline, 3.8 Flash for risk/business, and 3.1 Pro for the final verdict.",
  },
  {
    id: "Balanced Pro",
    shortLabel: "Balanced Pro",
    title: "Balanced Pro",
    badgeText: "~78% savings",
    badgeClassName:
      "bg-black/[0.05] text-[#2b2b2b] dark:bg-white/[0.08] dark:text-white/80 border border-black/[0.1] dark:border-white/[0.12]",
    subtitle:
      "Executive cost-performance. 3.1 Pro audits legal risks, while 4 Argon handles the final multi-agent conflict resolution.",
  },
  {
    id: "Hybrid Brain",
    shortLabel: "Hybrid Brain",
    title: "Hybrid Brain",
    badgeText: "Default, ~62% savings",
    badgeClassName:
      "bg-[#71d2c5]/25 text-[#0b3b35] dark:bg-[#71d2c5]/15 dark:text-[#71d2c5] border border-[#71d2c5]/50",
    subtitle:
      "Cognitive cascade. 4 Argon handles both Security and the Final Verdict, delegating structural tasks to cheaper Swarm models.",
  },
  {
    id: "Apex Argon",
    shortLabel: "Apex Argon",
    title: "Apex Argon",
    badgeText: "Baseline",
    badgeClassName:
      "bg-[#0a0a0a] text-white dark:bg-white dark:text-[#0a0a0a] border border-[#0a0a0a] dark:border-white",
    subtitle:
      "Maximum rigor. Dispatches all 5 seats to the flagship Gemini 4 Argon for multi-million enterprise requests.",
  },
];

const SYMMETRICAL_SOUNDWAVE_BARS: ReadonlyArray<{
  heightPx: number;
  delayMs: number;
}> = [
  { heightPx: 6, delayMs: 0 },
  { heightPx: 9, delayMs: 60 },
  { heightPx: 12, delayMs: 120 },
  { heightPx: 15, delayMs: 180 },
  { heightPx: 18, delayMs: 240 },
  { heightPx: 21, delayMs: 300 },
  { heightPx: 24, delayMs: 360 },
  { heightPx: 26, delayMs: 420 },
  { heightPx: 26, delayMs: 420 },
  { heightPx: 24, delayMs: 360 },
  { heightPx: 21, delayMs: 300 },
  { heightPx: 18, delayMs: 240 },
  { heightPx: 15, delayMs: 180 },
  { heightPx: 12, delayMs: 120 },
  { heightPx: 9, delayMs: 60 },
  { heightPx: 6, delayMs: 0 },
];

function resolveRoutingModeOption(
  routing: LlmRoutingModel
): IntelligentRoutingModeOption {
  const matched = INTELLIGENT_ROUTING_MODES.find((mode) => mode.id === routing);
  if (matched) return matched;
  if (routing === "Deep Brain" || routing === "4 Argon") {
    return INTELLIGENT_ROUTING_MODES[3];
  }
  if (routing === "Hybrid Swarm" || routing === "3.1 Pro") {
    return INTELLIGENT_ROUTING_MODES[1];
  }
  if (
    routing === "Fast Swarm" ||
    routing === "3.5 Flash-Lite" ||
    routing === "3.8 Flash"
  ) {
    return INTELLIGENT_ROUTING_MODES[0];
  }
  return INTELLIGENT_ROUTING_MODES[2];
}

function resolveAgentTierTag(
  routing: LlmRoutingModel,
  seatRole:
    | "legal"
    | "commercial"
    | "ops"
    | "finance"
    | "moderator"
    | "skeptic"
    | "visionary"
    | "operator"
    | "financier",
  executedTier?: SeatTier
): SeatTier {
  if (executedTier === "BRAIN" || executedTier === "SWARM") {
    return executedTier;
  }
  return resolveSeatModelConfig(seatRole, routing).tier;
}

const AGENT_MICRO_STEPS = {
  skeptic: [
    "Scanning liability & IP clauses...",
    "Checking [POL-LEG-01] veto triggers...",
  ],
  visionary: [
    "Evaluating ACV & logo expansion...",
    "Scoring market positioning...",
  ],
  operator: [
    "Auditing 24/7 SRE capacity...",
    "Verifying rollout timeline...",
  ],
  financier: [
    "Extracting CAPEX, OPEX & Net terms...",
    "Preparing deterministic stress model...",
  ],
  verdict: [
    "Synthesizing multi-agent risk weights...",
    "Resolving binding Veto Matrix gates...",
  ],
} as const;

interface BrowserSpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly 0: { readonly transcript: string };
}

interface BrowserSpeechRecognitionEvent {
  readonly resultIndex: number;
  readonly results: ArrayLike<BrowserSpeechRecognitionResult>;
}

interface BrowserSpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type BrowserSpeechRecognitionConstructor =
  new () => BrowserSpeechRecognitionInstance;

const SIMULATED_VOICE_TRANSCRIPTS: Record<SystemLanguage, string> = {
  English:
    "Enterprise cloud migration RFP with $420,000 CAPEX, $260,000 projected annual return, 99.95% custom SLA uptime, and Net-60 payment terms.",
  Polish:
    "Kontrakt migracji chmurowej Enterprise: CAPEX $420,000, przewidywany roczny zwrot $260,000, niestandardowe SLA 99.95% oraz płatność Net-60.",
  German:
    "Enterprise-Cloud-Migrationsvertrag mit $420,000 CAPEX, $260,000 prognostiziertem Jahresertrag, 99.95% individuellem SLA und Net-60-Zahlungsziel.",
};

interface SampleDealScenario {
  id: "software" | "hvac" | "enterprise";
  title: string;
  badge: string;
  badgeClass: string;
  description: string;
  brief: string;
}

const SAMPLE_DEAL_BUTTON_LABELS: Record<SystemLanguage, string> = {
  English: "Load Sample Brief",
  Polish: "Wczytaj Przykładowy Projekt",
  German: "Beispiel-Projekt laden",
};

const SAMPLE_DEAL_SCENARIOS: Record<SystemLanguage, SampleDealScenario[]> = {
  English: [
    {
      id: "software",
      title: "AI Voice Assistant for Field Drivers",
      badge: "AI Voice / Fleet Scope",
      badgeClass:
        "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30",
      description:
        "Hands-free AI voice assistant for 400 delivery drivers ($45,000 budget, $15,000 upfront setup), 3-week deadline, GDPR voice recording rules & full IP transfer.",
      brief:
        "A logistics client wants an AI Voice Assistant for Field Drivers built for $45,000 ($15,000 upfront setup and cloud speech API cost), demanding rollout across 400 delivery vans in just 3 weeks, Net-60 payment terms, a $5,000/week delay penalty, GDPR voice recording compliance, and full transfer of all source code and reusable voice prompts.",
    },
    {
      id: "hvac",
      title: "Vision AI Scan-to-Basket Feature",
      badge: "Retail Vision AI Scope",
      badgeClass:
        "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
      description:
        "Mobile camera Scan-to-Basket feature for $180,000 ($135,000 engineering & GPU cost, 18% margin), Net-90 terms, 24/7 support & zero-hallucination SKU matching.",
      brief:
        "A retail chain orders a Vision AI Scan-to-Basket Feature for their mobile app for $180,000. Engineering and GPU training costs (CAPEX) are $135,000, leaving a tight 18% margin. The client demands 90-day payment terms, 5-year 24/7 emergency support within 2 hours, GDPR customer photo privacy, and uncapped penalties if AI SKU recognition accuracy drops below 99.5%.",
    },
    {
      id: "enterprise",
      title: "Automated Facility Water Sensor",
      badge: "IoT / Smart Facility Scope",
      badgeClass:
        "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
      description:
        "Smart IoT water leak sensor network across 14 buildings ($420,000 CAPEX, $260,000 annual savings), 99.95% alert uptime SLA & Net-60 terms.",
      brief:
        "An enterprise property group requests an Automated Facility Water Sensor rollout across 14 commercial buildings with $420,000 hardware and cloud CAPEX, $260,000 projected annual return, 99.95% custom alert SLA uptime across all facilities, and Net-60 payment terms.",
    },
  ],
  Polish: [
    {
      id: "software",
      title: "AI Voice Assistant for Field Drivers",
      badge: "AI Voice / Flota",
      badgeClass:
        "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30",
      description:
        "Asystent głosowy AI dla 400 kierowców ($45,000 budżetu, $15,000 kosztów chmury i wdrożenia), termin 3 tygodnie, wymogi RODO i pełne przekazanie kodu.",
      brief:
        "Klient logistyczny zamawia wdrożenie AI Voice Assistant for Field Drivers za $45,000 ($15,000 kosztów konfiguracji i modeli głosowych CAPEX), wymagając uruchomienia dla 400 kierowców w zaledwie 3 tygodnie, płatności Net-60, kary umownej $5,000 za tydzień opóźnienia, zgodności nagrań głosowych z RODO/GDPR oraz pełnego przekazania kodu źródłowego.",
    },
    {
      id: "hvac",
      title: "Vision AI Scan-to-Basket Feature",
      badge: "Retail Vision AI",
      badgeClass:
        "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
      description:
        "Funkcja skanowania produktów kamerą telefonu za $180,000 (CAPEX $135,000, 18% marży), płatność 90 dni, serwis 24/7 w 2h i kary bez limitu.",
      brief:
        "Sieć handlowa zamawia funkcję Vision AI Scan-to-Basket Feature do aplikacji mobilnej za $180,000. Koszty zespołu i trenowania modeli GPU (CAPEX) wynoszą $135,000, co zostawia napiętą marżę 18%. Klient żąda 90-dniowego terminu płatności (Net-90), 5-letniego darmowego serwisu 24/7 z reakcją w 2 godziny, ochrony prywatności zdjęć RODO oraz nielimitowanych kar za błędy rozpoznawania towarów.",
    },
    {
      id: "enterprise",
      title: "Automated Facility Water Sensor",
      badge: "IoT / Smart Facility",
      badgeClass:
        "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
      description:
        "Automatyczne czujniki wycieku wody w 14 obiektach (CAPEX $420,000, zwrot $260,000/rok), SLA 99.95% oraz płatność Net-60.",
      brief:
        "Grupa nieruchomości zamawia wdrożenie Automated Facility Water Sensor oraz telemetrii chmurowej w 14 budynkach: CAPEX $420,000, przewidywany roczny zwrot $260,000, niestandardowe SLA 99.95% oraz płatność Net-60.",
    },
  ],
  German: [
    {
      id: "software",
      title: "AI Voice Assistant for Field Drivers",
      badge: "KI-Sprachassistent / Flotte",
      badgeClass:
        "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30",
      description:
        "KI-Sprachassistent für 400 Fahrer ($45,000 Budget, $15,000 Vorabkosten), 3 Wochen Frist, DSGVO-Sprachschutz & voller Quellcode-Transfer.",
      brief:
        "Ein Logistikkunde möchte einen AI Voice Assistant for Field Drivers für $45,000 entwickeln lassen ($15,000 Vorabkosten CAPEX für Setup und Sprach-API) und fordert die Fertigstellung für 400 Lieferfahrzeuge in nur 3 Wochen, Net-60-Zahlungsbedingungen, $5,000 Vertragsstrafe pro Woche Verzögerung, DSGVO-Datenschutz sowie die vollständige Übertragung des gesamten Quellcodes.",
    },
    {
      id: "hvac",
      title: "Vision AI Scan-to-Basket Feature",
      badge: "Retail Vision KI",
      badgeClass:
        "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
      description:
        "Kamera-Scan-to-Basket-Funktion für $180,000 ($135,000 CAPEX, 18% Marge), 90 Tage Zahlungsziel, 5 Jahre 24/7-Support in 2 Std.",
      brief:
        "Eine Handelskette bestellt ein Vision AI Scan-to-Basket Feature für $180,000. Engineering- und GPU-Trainingskosten (CAPEX) liegen bei $135,000, was eine knappe Marge von 18% lässt. Der Auftraggeber fordert 90 Tage Zahlungsziel, 5 Jahre kostenlosen 24/7-Notdienst innerhalb von 2 Stunden, DSGVO-Kameraschutz und unbegrenzte Vertragsstrafen bei KI-Erkennungsfehlern.",
    },
    {
      id: "enterprise",
      title: "Automated Facility Water Sensor",
      badge: "IoT / Smart Building",
      badgeClass:
        "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
      description:
        "Automatische IoT-Wassersensoren in 14 Gebäuden ($420,000 CAPEX, $260,000 Jahresertrag), 99.95% individuelles SLA und Net-60 Zahlungsziel.",
      brief:
        "Rollout von Automated Facility Water Sensor und Cloud-Telemetrie in 14 Gewerbeobjekten mit $420,000 CAPEX, $260,000 prognostiziertem Jahresertrag, 99.95% individuellem SLA und Net-60-Zahlungsziel.",
    },
  ],
};

type ThemeMode = "light" | "dark";

interface AttachedDocument {
  id: string;
  name: string;
  size: number;
}

const NAV_ITEMS: ReadonlyArray<{
  id: NavTabId;
  icon: LucideIcon;
}> = [
  { id: "New Brief", icon: SquarePen },
  { id: "Past Decisions", icon: Clock },
  { id: "Knowledge Base", icon: Folder },
  { id: "Agent Roster", icon: Users },
  { id: "Analytics", icon: Activity },
  { id: "Workspace Settings", icon: Settings },
];

const THEME_STORAGE_KEY = "trylume-board-theme";

const TRYLUME_VOICE_LOGO_FONT =
  '"Inter", "DM Sans", ui-sans-serif, system-ui, sans-serif';

const LINEAR_GLOBAL_UI_FONT =
  '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

function BrandLogo() {
  return (
    <div
      data-testid="brand-logo"
      className="font-logo flex flex-col items-start select-none py-0.5 leading-none"
      style={{ fontFamily: TRYLUME_VOICE_LOGO_FONT }}
    >
      <span
        data-testid="brand-logo-wordmark"
        className="font-logo inline-flex items-center gap-[9px] text-[1.24rem] font-semibold tracking-[-0.025em] text-[#0a0a0a] dark:text-white leading-none"
        style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}
      >
        <span>TryLume</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          data-testid="brand-logo-mark"
          className="w-[22px] h-[22px] shrink-0 block"
        >
          <path fill="currentColor" d="M10.8 1.5A9.2 9.2 0 0 0 10.8 19.9V1.5Z" />
          <path fill="currentColor" d="M13.2 4.1A9.2 9.2 0 0 1 13.2 22.5V4.1Z" />
        </svg>
      </span>
      <span
        data-testid="brand-logo-subtitle"
        className="font-logo text-[10px] font-bold uppercase tracking-[0.28em] opacity-60 text-[#5e5e5e] dark:text-white/55 mt-1.5 pl-[1px] leading-none"
        style={{ fontFamily: TRYLUME_VOICE_LOGO_FONT }}
      >
        SCOPE
      </span>
    </div>
  );
}

function localizeCurrencyText(text: string, currency: BaseCurrency): string {
  const symbol = getCurrencySymbol(currency);
  if (currency === "USD") return text;
  return text.replace(/\$(?=\d)/g, symbol);
}

function stripPolicyCodes(text: string): string {
  if (!text) return "";
  const cleaned = replaceLegacyReviewerNames(text)
    .replace(
      /\s*\(\s*\[POL-[A-Z0-9-]+\](?:\s*(?:,|and|or|i|oraz|und|oder)\s*\[POL-[A-Z0-9-]+\])*\s*\)/gi,
      ""
    )
    .replace(
      /\s*,?\s*(?:to satisfy|per|under|pursuant to|in violation of|that directly breach|violating|violates|breaching|breaches|contravening|contravenes|citing|które bezpośrednio naruszają|naruszając|wbrew|zgodnie z|die gegen)\s+\[POL-[A-Z0-9-]+\](?:\s*(?:,|and|or|i|oraz|und|oder)\s*\[POL-[A-Z0-9-]+\])*(?:\s+verstoßen)?/gi,
      ""
    )
    .replace(
      /\s*\[POL-[A-Z0-9-]+\](?:\s*(?:,|and|or|i|oraz|und|oder)\s*\[POL-[A-Z0-9-]+\])*\s*:?\s*/gi,
      " "
    )
    .replace(
      /\s*,?\s*\b(?:violating|violates|breaching|breaches|contravening|contravenes|citing|under|per|pursuant\s+to|in\s+violation\s+of|against|naruszając|wbrew)\s*([.!?])/gi,
      "$1"
    )
    .replace(/\s+([.,;:])/g, "$1")
    .replace(/:\s*:/g, ":")
    .replace(/\s{2,}/g, " ")
    .trim();

  if (!cleaned) return "";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function splitIntoSentences(text: string): string[] {
  const cleaned = stripPolicyCodes(text);
  if (!cleaned) return [];
  return cleaned
    .replace(/\b(e\.g|i\.e|vs)\.\s+/gi, "$1\u0000 ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/\u0000/g, ".").trim())
    .filter(Boolean);
}

function getFirstSentence(text: string): string {
  const sentences = splitIntoSentences(text);
  return sentences[0] ?? stripPolicyCodes(text);
}

function formatVerdictSummary(text: string): string {
  const sentences = splitIntoSentences(text);
  return sentences.slice(0, 2).join(" ");
}

function formatShortPathToGreenAction(proposal: string): string {
  if (!proposal) return "";
  const withoutStepNumber = proposal.replace(/^\s*\d+[.)]\s*/, "");
  const withoutParentheticalMath = withoutStepNumber.replace(
    /\s*\([^)]*\)/g,
    ""
  );
  const withoutPolicyClauses = withoutParentheticalMath
    .replace(
      /\s+to satisfy\s+\[POL-[A-Z0-9-]+\](?:\s+and\s+\[POL-[A-Z0-9-]+\])*(?:\s+and\s+lift\s+the\s+Legal\s+Veto)?/gi,
      ""
    )
    .replace(
      /\s*,?\s*aby spełnić(?:\s+wymogi)?\s+\[POL-[A-Z0-9-]+\](?:\s+(?:i|oraz)\s+\[POL-[A-Z0-9-]+\])*(?:\s+i\s+uchylić\s+Weto\s+Prawne)?/gi,
      ""
    )
    .replace(
      /\s*(?:zur Erfüllung von|um|gemäß)\s+\[POL-[A-Z0-9-]+\](?:\s+und\s+\[POL-[A-Z0-9-]+\])*(?:\s+zu erfüllen(?:\s+und\s+das\s+Rechts-Veto\s+aufzuheben)?)?/gi,
      ""
    );
  const stripped = stripPolicyCodes(withoutPolicyClauses).replace(/[,;:]$/, "");
  if (!stripped) return "";
  return /[.!?]$/.test(stripped) ? stripped : `${stripped}.`;
}

export function TryLumeCouncilShell() {
  return (
    <WorkspaceSettingsProvider>
      <TryLumeCouncilWorkspace />
    </WorkspaceSettingsProvider>
  );
}

function TryLumeCouncilWorkspace() {
  const {
    systemLanguage,
    baseCurrency,
    llmRouting,
    enableDeveloperTelemetry,
    salesforceCrmSync,
    jiraIssueExport,
    defaultEngineeringRate,
    minAcceptableMarginPct,
    defaultScopeCreepBufferPct,
    autoMaskPii,
    legalVetoSensitivity,
    slackAutoAlertOnVeto,
    confluenceNotionSync,
    monthlyTokenBudgetLimit,
    forceSmartTriageForJuniorPms,
    setLlmRouting,
    applySettings,
    t: contextTranslations,
  } = useWorkspaceSettings();

  const t = contextTranslations ?? getUiTranslations(systemLanguage);

  const [draftSystemLanguage, setDraftSystemLanguage] =
    useState<SystemLanguage>(systemLanguage);
  const [draftBaseCurrency, setDraftBaseCurrency] =
    useState<BaseCurrency>(baseCurrency);
  const [draftLlmRouting, setDraftLlmRouting] =
    useState<LlmRoutingModel>(llmRouting);
  const [draftEnableDeveloperTelemetry, setDraftEnableDeveloperTelemetry] =
    useState<boolean>(enableDeveloperTelemetry);
  const [draftSalesforceCrmSync, setDraftSalesforceCrmSync] =
    useState<boolean>(salesforceCrmSync);
  const [draftJiraIssueExport, setDraftJiraIssueExport] =
    useState<boolean>(jiraIssueExport);
  const [draftEngineeringRate, setDraftEngineeringRate] = useState<number>(
    defaultEngineeringRate ?? 85
  );
  const [draftMinMarginPct, setDraftMinMarginPct] = useState<number>(
    minAcceptableMarginPct ?? 25
  );
  const [draftScopeCreepBufferPct, setDraftScopeCreepBufferPct] =
    useState<number>(defaultScopeCreepBufferPct ?? 15);
  const [draftAutoMaskPii, setDraftAutoMaskPii] = useState<boolean>(
    autoMaskPii ?? true
  );
  const [draftLegalVetoSensitivity, setDraftLegalVetoSensitivity] =
    useState<LegalVetoSensitivity>(legalVetoSensitivity ?? "Strict");
  const [draftSlackAutoAlertOnVeto, setDraftSlackAutoAlertOnVeto] =
    useState<boolean>(slackAutoAlertOnVeto ?? true);
  const [draftConfluenceNotionSync, setDraftConfluenceNotionSync] =
    useState<boolean>(confluenceNotionSync ?? false);
  const [draftMonthlyTokenBudgetLimit, setDraftMonthlyTokenBudgetLimit] =
    useState<number>(monthlyTokenBudgetLimit ?? 2500);
  const [draftForceSmartTriageForJuniorPms, setDraftForceSmartTriageForJuniorPms] =
    useState<boolean>(forceSmartTriageForJuniorPms ?? false);
  const [settingsToast, setSettingsToast] = useState<string | null>(null);

  const [theme, setTheme] = useState<ThemeMode>("light");
  const [activeTab, setActiveTab] = useState<NavTabId>("New Brief");
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [briefText, setBriefText] = useState<string>("");
  const [attachedFiles, setAttachedFiles] = useState<AttachedDocument[]>([]);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const speechRecognitionRef = useRef<BrowserSpeechRecognitionInstance | null>(
    null
  );
  const [boardResults, setBoardResults] = useState<BoardAnalysisResult | null>(
    null
  );
  const [savedAnalyses, setSavedAnalyses] = useState<SavedBoardAnalysis[]>(
    INITIAL_SAVED_ANALYSES
  );
  const [knowledgeDocuments, setKnowledgeDocuments] = useState<
    KnowledgeDocument[]
  >(INITIAL_KNOWLEDGE_DOCUMENTS);
  const [companyDna, setCompanyDna] = useState<string>("");
  const [maxCapexLimit, setMaxCapexLimit] = useState<number>(
    DEFAULT_MAX_CAPEX_LIMIT
  );
  const [boardAgents, setBoardAgents] =
    useState<BoardAgentProfile[]>(INITIAL_BOARD_AGENTS);
  const [analysisStage, setAnalysisStage] =
    useState<AnalysisPipelineStage>("idle");
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [preFlightWarning, setPreFlightWarning] = useState<string | null>(null);
  const [isModelDropdownOpen, setIsModelDropdownOpen] =
    useState<boolean>(false);
  const modelDropdownRef = useRef<HTMLDivElement | null>(null);
  const [isSampleDealOpen, setIsSampleDealOpen] = useState<boolean>(false);
  const sampleDealDropdownRef = useRef<HTMLDivElement | null>(null);
  const [syncingSystems, setSyncingSystems] = useState<{
    Salesforce: boolean;
    Jira: boolean;
  }>({
    Salesforce: false,
    Jira: false,
  });
  const [integrationToast, setIntegrationToast] = useState<string | null>(null);
  const [stressDelayMonths, setStressDelayMonths] = useState<number>(0);
  const [stressCostOverrunPct, setStressCostOverrunPct] = useState<number>(0);
  const [isRailExpanded, setIsRailExpanded] = useState<boolean>(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [thinkingStepIndex, setThinkingStepIndex] = useState<number>(0);
  const [thinkingProgressPct, setThinkingProgressPct] = useState<number>(0);
  const [voiceRecordingSeconds, setVoiceRecordingSeconds] = useState<number>(4);
  const [areReviewersEntered, setAreReviewersEntered] = useState<boolean>(false);
  const [isVerdictEntered, setIsVerdictEntered] = useState<boolean>(false);
  const [isVerdictSynthesisExpanded, setIsVerdictSynthesisExpanded] =
    useState<boolean>(false);
  const [expandedReasoning, setExpandedReasoning] = useState<
    Record<string, boolean>
  >({});
  const briefTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const voiceFallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const voiceStreamIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );
  const syncTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const isAnalyzing = analysisStage !== "idle";
  const isSpotlightIdle = analysisStage === "idle" && boardResults === null;
  const activeRoutingMode = resolveRoutingModeOption(llmRouting);

  useEffect(() => {
    const el = briefTextareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = briefText
      ? Math.min(220, Math.max(36, el.scrollHeight))
      : 36;
    el.style.height = `${nextHeight}px`;
  }, [briefText, isSpotlightIdle]);

  useEffect(() => {
    if (!isSpotlightIdle) {
      setAreReviewersEntered(true);
    } else {
      setAreReviewersEntered(false);
    }
  }, [isSpotlightIdle, analysisStage]);

  useEffect(() => {
    if (boardResults && !isSpotlightIdle) {
      setIsVerdictEntered(true);
    } else {
      setIsVerdictEntered(false);
    }
  }, [boardResults, isSpotlightIdle]);

  useEffect(() => {
    if (!isAnalyzing) {
      setThinkingStepIndex(0);
      setThinkingProgressPct(0);
      return;
    }
    const stepIntervalId = setInterval(() => {
      setThinkingStepIndex((prev) => (prev + 1) % 2);
    }, 700);
    const progressIntervalId = setInterval(() => {
      setThinkingProgressPct((prev) => Math.min(94, prev + 3));
    }, 45);
    return () => {
      clearInterval(stepIntervalId);
      clearInterval(progressIntervalId);
    };
  }, [isAnalyzing]);

  useEffect(() => {
    if (!isRecordingVoice) {
      setVoiceRecordingSeconds(4);
      return;
    }
    const timerId = setInterval(() => {
      setVoiceRecordingSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timerId);
  }, [isRecordingVoice]);

  const formattedVoiceTimer = useMemo(() => {
    const mins = Math.floor(voiceRecordingSeconds / 60)
      .toString()
      .padStart(2, "0");
    const secs = (voiceRecordingSeconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  }, [voiceRecordingSeconds]);

  useEffect(() => {
    if (!isModelDropdownOpen && !isSampleDealOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        modelDropdownRef.current &&
        !modelDropdownRef.current.contains(event.target as Node)
      ) {
        setIsModelDropdownOpen(false);
      }
      if (
        sampleDealDropdownRef.current &&
        !sampleDealDropdownRef.current.contains(event.target as Node)
      ) {
        setIsSampleDealOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsModelDropdownOpen(false);
        setIsSampleDealOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModelDropdownOpen, isSampleDealOpen]);

  const stopVoiceTimers = () => {
    if (voiceFallbackTimerRef.current) {
      clearTimeout(voiceFallbackTimerRef.current);
      voiceFallbackTimerRef.current = null;
    }
    if (voiceStreamIntervalRef.current) {
      clearInterval(voiceStreamIntervalRef.current);
      voiceStreamIntervalRef.current = null;
    }
  };

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = "TryLume Scope — AI Project Feasibility & Risk Scanner";
    }
    return () => {
      syncTimersRef.current.forEach((timer) => clearTimeout(timer));
      stopVoiceTimers();
      if (speechRecognitionRef.current) {
        try {
          speechRecognitionRef.current.stop();
        } catch {
          // Ignore stop errors
        }
      }
    };
  }, []);

  const appendDictatedText = (snippet: string) => {
    setBriefText((prev) => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} ${snippet}` : snippet;
    });
    if (preFlightWarning) {
      setPreFlightWarning(null);
    }
  };

  const startSimulatedVoiceStream = () => {
    stopVoiceTimers();
    const transcript =
      SIMULATED_VOICE_TRANSCRIPTS[systemLanguage] ??
      SIMULATED_VOICE_TRANSCRIPTS.English;
    const words = transcript.split(/\s+/).filter(Boolean);
    if (words.length === 0) return;

    let wordIndex = 0;
    const appendNextWord = () => {
      if (wordIndex >= words.length) {
        if (voiceStreamIntervalRef.current) {
          clearInterval(voiceStreamIntervalRef.current);
          voiceStreamIntervalRef.current = null;
        }
        return;
      }
      const nextWord = words[wordIndex];
      wordIndex += 1;
      appendDictatedText(nextWord);
    };

    // Immediately stream the first word, then smoothly stream word-by-word
    appendNextWord();
    voiceStreamIntervalRef.current = setInterval(appendNextWord, 35);
  };

  const handleToggleVoiceRecording = () => {
    if (isRecordingVoice) {
      setIsRecordingVoice(false);
      stopVoiceTimers();
      if (speechRecognitionRef.current) {
        try {
          speechRecognitionRef.current.stop();
        } catch {
          // Ignore stop errors
        }
        speechRecognitionRef.current = null;
      }
      return;
    }

    setIsRecordingVoice(true);
    stopVoiceTimers();
    const speechWindow = window as unknown as {
      SpeechRecognition?: BrowserSpeechRecognitionConstructor;
      webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
    };
    const SpeechRecognitionCtor =
      speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;

    if (SpeechRecognitionCtor) {
      try {
        const recognition = new SpeechRecognitionCtor();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang =
          systemLanguage === "Polish"
            ? "pl-PL"
            : systemLanguage === "German"
              ? "de-DE"
              : "en-US";
        let receivedResult = false;
        let fallbackStarted = false;
        const triggerFallbackStreamOnce = () => {
          if (receivedResult || fallbackStarted) return;
          fallbackStarted = true;
          startSimulatedVoiceStream();
        };

        // If silent after 1.5s, smoothly stream a realistic live voice-to-text project scope sentence word-by-word
        voiceFallbackTimerRef.current = setTimeout(
          triggerFallbackStreamOnce,
          1500
        );

        recognition.onresult = (event) => {
          const finalChunks: string[] = [];
          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const item = event.results[i];
            if (item?.isFinal && item[0]?.transcript) {
              finalChunks.push(item[0].transcript.trim());
            }
          }
          const combined = finalChunks.filter(Boolean).join(" ");
          if (combined) {
            receivedResult = true;
            stopVoiceTimers();
            appendDictatedText(combined);
          } else {
            // Even interim speech cancels the silent fallback timer
            for (let i = event.resultIndex; i < event.results.length; i += 1) {
              if (event.results[i]?.[0]?.transcript?.trim()) {
                receivedResult = true;
                stopVoiceTimers();
                break;
              }
            }
          }
        };
        recognition.onerror = () => {
          // Keep isRecordingVoice active so the 1.5s fallback streams smoothly into briefText
          speechRecognitionRef.current = null;
        };
        recognition.onend = () => {
          speechRecognitionRef.current = null;
        };
        speechRecognitionRef.current = recognition;
        recognition.start();
        return;
      } catch {
        // Fall through to clean word-by-word simulated stream
      }
    }

    startSimulatedVoiceStream();
  };

  useEffect(() => {
    if (activeTab === "Workspace Settings") {
      setDraftSystemLanguage(systemLanguage);
      setDraftBaseCurrency(baseCurrency);
      setDraftLlmRouting(llmRouting);
      setDraftEnableDeveloperTelemetry(enableDeveloperTelemetry);
      setDraftSalesforceCrmSync(salesforceCrmSync);
      setDraftJiraIssueExport(jiraIssueExport);
      setDraftEngineeringRate(defaultEngineeringRate ?? 85);
      setDraftMinMarginPct(minAcceptableMarginPct ?? 25);
      setDraftScopeCreepBufferPct(defaultScopeCreepBufferPct ?? 15);
      setDraftAutoMaskPii(autoMaskPii ?? true);
      setDraftLegalVetoSensitivity(legalVetoSensitivity ?? "Strict");
      setDraftSlackAutoAlertOnVeto(slackAutoAlertOnVeto ?? true);
      setDraftConfluenceNotionSync(confluenceNotionSync ?? false);
      setDraftMonthlyTokenBudgetLimit(monthlyTokenBudgetLimit ?? 2500);
      setDraftForceSmartTriageForJuniorPms(forceSmartTriageForJuniorPms ?? false);
    }
  }, [
    activeTab,
    systemLanguage,
    baseCurrency,
    llmRouting,
    enableDeveloperTelemetry,
    salesforceCrmSync,
    jiraIssueExport,
    defaultEngineeringRate,
    minAcceptableMarginPct,
    defaultScopeCreepBufferPct,
    autoMaskPii,
    legalVetoSensitivity,
    slackAutoAlertOnVeto,
    confluenceNotionSync,
    monthlyTokenBudgetLimit,
    forceSmartTriageForJuniorPms,
  ]);

  const handleApplyWorkspaceSettings = () => {
    const nextTranslations = getUiTranslations(draftSystemLanguage);
    applySettings({
      systemLanguage: draftSystemLanguage,
      baseCurrency: draftBaseCurrency,
      llmRouting: draftLlmRouting,
      enableDeveloperTelemetry: draftEnableDeveloperTelemetry,
      salesforceCrmSync: draftSalesforceCrmSync,
      jiraIssueExport: draftJiraIssueExport,
      defaultEngineeringRate: draftEngineeringRate,
      minAcceptableMarginPct: draftMinMarginPct,
      defaultScopeCreepBufferPct: draftScopeCreepBufferPct,
      autoMaskPii: draftAutoMaskPii,
      legalVetoSensitivity: draftLegalVetoSensitivity,
      slackAutoAlertOnVeto: draftSlackAutoAlertOnVeto,
      confluenceNotionSync: draftConfluenceNotionSync,
      monthlyTokenBudgetLimit: draftMonthlyTokenBudgetLimit,
      forceSmartTriageForJuniorPms: draftForceSmartTriageForJuniorPms,
    });
    setSettingsToast(nextTranslations.settings.appliedToast);
    const toastTimer = setTimeout(() => {
      setSettingsToast(null);
    }, 4000);
    syncTimersRef.current.push(toastTimer);
  };

  const handleExportToPipeline = (system: "Salesforce" | "Jira") => {
    if (syncingSystems[system]) return;
    setSyncingSystems((prev) => ({ ...prev, [system]: true }));
    const syncTimer = setTimeout(() => {
      setSyncingSystems((prev) => ({ ...prev, [system]: false }));
      setIntegrationToast(`Successfully synced to ${system} pipeline.`);
    }, 1500);
    syncTimersRef.current.push(syncTimer);
  };

  // Load saved historical board analyses and theme preference on mount
  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
      }
      const rawHistory = window.localStorage.getItem(
        SAVED_ANALYSES_STORAGE_KEY
      );
      if (rawHistory) {
        const parsed = JSON.parse(rawHistory);
        if (Array.isArray(parsed)) {
          setSavedAnalyses(parsed as SavedBoardAnalysis[]);
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  // Sync theme state to DOM and localStorage
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    if (theme === "dark") {
      root.classList.add("dark");
      body.classList.add("dark");
    } else {
      root.classList.remove("dark");
      body.classList.remove("dark");
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const toggleTag = (tag: string) => {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const addFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const filesArray = Array.from(fileList);
    const incoming: AttachedDocument[] = filesArray.map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}`,
      name: file.name,
      size: file.size,
    }));
    setAttachedFiles((prev) => {
      const existingNames = new Set(prev.map((item) => item.name));
      const uniqueIncoming = incoming.filter(
        (item) => !existingNames.has(item.name)
      );
      return [...prev, ...uniqueIncoming];
    });

    filesArray.forEach((file) => {
      try {
        const reader = new FileReader();
        reader.onload = () => {
          const textContent =
            typeof reader.result === "string" ? reader.result.trim() : "";
          if (textContent) {
            appendDictatedText(textContent);
          }
        };
        reader.readAsText(file);
      } catch {
        // Ignore read errors in unsupported environments
      }
    });
  };

  const removeAttachedFile = (id: string) => {
    setAttachedFiles((prev) => prev.filter((file) => file.id !== id));
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    addFiles(event.dataTransfer.files);
  };

  const activeAgents = boardAgents
    .filter((agent) => agent.active)
    .slice(0, MAX_ACTIVE_BOARD_AGENTS);

  const effectiveStrictnessScore =
    legalVetoSensitivity === "Lenient"
      ? 4
      : legalVetoSensitivity === "Standard"
        ? 3
        : 2;
  const riskAppetite = effectiveStrictnessScore;

  const activeCommitteePills = [
    {
      key: "skeptic",
      title: t.agents.skepticTitle,
      description: t.agents.skepticDesc,
      dotClass: "text-rose-500 dark:text-rose-400",
    },
    {
      key: "visionary",
      title: t.agents.visionaryTitle,
      description: t.agents.visionaryDesc,
      dotClass: "text-purple-500 dark:text-purple-400",
    },
    {
      key: "operator",
      title: t.agents.operatorTitle,
      description: t.agents.operatorDesc,
      dotClass: "text-cyan-500 dark:text-cyan-400",
    },
    {
      key: "financier",
      title: t.agents.financierTitle,
      description: t.agents.financierDesc,
      dotClass: "text-emerald-500 dark:text-emerald-400",
    },
  ] as const;

  const handleConveneBoard = async (
    activeSystemLanguage: SystemLanguage = systemLanguage
  ) => {
    if (!briefText.trim() || isAnalyzing) return;

    // Phase 5: Pre-Flight Completeness Validator (Fail-Fast Token Saver)
    const preFlight = validatePreFlightBrief(briefText);
    if (!preFlight.valid) {
      setPreFlightWarning(preFlight.message ?? PRE_FLIGHT_FAILED_MESSAGE);
      setBoardResults(null);
      setAnalysisError(null);
      setAnalysisStage("idle");
      return;
    }

    const resolvedLanguage: SystemLanguage =
      activeSystemLanguage === "Polish" ||
      activeSystemLanguage === "German" ||
      activeSystemLanguage === "English"
        ? activeSystemLanguage
        : systemLanguage;

    setAreReviewersEntered(false);
    setIsVerdictEntered(false);
    setIsVerdictSynthesisExpanded(false);
    setExpandedReasoning({});
    setPreFlightWarning(null);
    setStressDelayMonths(0);
    setStressCostOverrunPct(0);
    setAnalysisStage("stage-1");
    setBoardResults(null);
    setAnalysisError(null);
    try {
      const payload =
        attachedFiles.length > 0
          ? `${briefText}\n\nAttached supporting documents: ${attachedFiles
              .map((file) => file.name)
              .join(", ")}`
          : briefText;
      const result = await runVertexBoardAnalysis(
        payload,
        activeTags,
        effectiveStrictnessScore,
        (stage) => setAnalysisStage(stage),
        activeAgents,
        {
          maxCapex: maxCapexLimit,
          companyDna,
          currency: baseCurrency,
        },
        resolvedLanguage,
        {
          systemLanguage: resolvedLanguage,
          baseCurrency,
          llmRouting,
          autoMaskPii,
        }
      );
      const normalizedFinancialMetrics =
        result.financialMetrics ??
        calculateRiskAdjustedFinancials(
          result.extractedFinancials ??
            extractFinancialsFromBriefRegex(briefText),
          effectiveStrictnessScore,
          baseCurrency
        );
      const normalizedPolicyGate =
        result.policyGate ??
        evaluatePolicyGate(
          result.extractedFinancials ?? normalizedFinancialMetrics,
          {
            maxCapex: maxCapexLimit,
            companyDna,
            currency: baseCurrency,
          },
          baseCurrency
        );
      const normalizedVerdict = normalizedPolicyGate.violated
        ? createPolicyViolationVerdict(
            normalizedPolicyGate,
            result.verdict,
            baseCurrency
          )
        : applyVetoMatrixToVerdict(result.verdict, result, systemLanguage);
      const normalizedResult = {
        ...result,
        extractedFinancials: result.extractedFinancials ?? {
          extracted_capex: normalizedFinancialMetrics.extracted_capex,
          projected_annual_return:
            normalizedFinancialMetrics.projected_annual_return,
          missing_financial_data:
            normalizedFinancialMetrics.missing_financial_data,
        },
        financialMetrics: normalizedFinancialMetrics,
        policyGate: normalizedPolicyGate,
        verdict: normalizedVerdict,
      };

      setBoardResults(normalizedResult);

      const newEntry: SavedBoardAnalysis = {
        id:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `analysis-${Date.now()}`,
        timestamp: new Date().toISOString(),
        briefText: briefText.trim(),
        riskAppetite: effectiveStrictnessScore,
        activeTags: [...activeTags],
        boardResults: normalizedResult,
      };

      setSavedAnalyses((prev) => {
        const updated = [newEntry, ...prev];
        try {
          window.localStorage.setItem(
            SAVED_ANALYSES_STORAGE_KEY,
            JSON.stringify(updated)
          );
        } catch {
          // Ignore storage access errors
        }
        return updated;
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to convene the Board via Google Cloud Vertex AI.";
      setAnalysisError(message);
    } finally {
      setAnalysisStage("idle");
    }
  };

  const ActiveTabIcon =
    NAV_ITEMS.find((item) => item.id === activeTab)?.icon ?? Folder;

  const activeFinancialMetrics = boardResults
    ? calculateRiskAdjustedFinancials(
        boardResults.extractedFinancials ?? boardResults.financialMetrics,
        effectiveStrictnessScore,
        baseCurrency
      )
    : null;

  const stressTestedFinancials = activeFinancialMetrics
    ? calculateStressTestedFinancials(
        activeFinancialMetrics,
        stressDelayMonths,
        stressCostOverrunPct,
        DEFAULT_MAX_PAYBACK_MONTHS
      )
    : null;

  // Phase 4: Deterministic Hard-Coded Policy Gate Verification against Knowledge Base rules
  const activePolicyGate = boardResults
    ? evaluatePolicyGate(
        boardResults.extractedFinancials ?? boardResults.financialMetrics,
        {
          maxCapex: maxCapexLimit,
          companyDna,
          currency: baseCurrency,
        },
        baseCurrency
      )
    : null;

  // Phase 5: Veto Matrix Logic + Phase 4 Hard Policy Gate
  const vetoEvaluatedVerdict = boardResults
    ? applyVetoMatrixToVerdict(
        boardResults.verdict,
        boardResults,
        systemLanguage
      )
    : null;

  const effectiveVerdict =
    boardResults && vetoEvaluatedVerdict
      ? activePolicyGate?.violated
        ? createPolicyViolationVerdict(
            activePolicyGate,
            vetoEvaluatedVerdict,
            baseCurrency
          )
        : vetoEvaluatedVerdict
      : null;

  const verdictJustificationParts = effectiveVerdict
    ? extractVetoMatrixNotice(effectiveVerdict.justification, systemLanguage)
    : null;

  const isVerdictBlocked = Boolean(
    effectiveVerdict &&
      (effectiveVerdict.decision === LEGAL_VETO_STATUS ||
        effectiveVerdict.decision === POLICY_REJECTED_STATUS ||
        effectiveVerdict.decision === "NO GO")
  );

  const showPathToGreen = Boolean(
    effectiveVerdict && effectiveVerdict.decision !== "GO"
  );

  const pathToGreenRemediation =
    showPathToGreen && effectiveVerdict && boardResults
      ? generatePathToGreenRemediation({
          briefText,
          boardResults,
          effectiveVerdict,
          activePolicyGate,
          stressMetrics: stressTestedFinancials,
          baseCurrency,
          systemLanguage,
        })
      : null;

  const getSeatExecutedTier = (
    seatKey: "skeptic" | "visionary" | "operator" | "financier" | "moderator"
  ): SeatTier | undefined => {
    if (isAnalyzing || !boardResults) return undefined;
    if (seatKey === "moderator") {
      return (
        boardResults.verdict?.executionMeta?.tier ??
        boardResults.seatExecutionMeta?.moderator?.tier
      );
    }
    const directMeta = boardResults.seatExecutionMeta?.[seatKey];
    if (directMeta?.tier) return directMeta.tier;
    const threadMatch = boardResults.agentThreads?.find(
      (th) => th.iconKey === seatKey
    );
    return threadMatch?.executionMeta?.tier;
  };

  const liveFinOpsTelemetry = boardResults
    ? calculateSwarmFinOpsTelemetry(
        boardResults,
        llmRouting || boardResults.llmEngine,
        boardResults.executionLatencyMs
      )
    : null;

  const handleCopyRedlineEmail = async () => {
    if (!effectiveVerdict || !boardResults) return;
    const redlineDraft = pathToGreenRemediation
      ? pathToGreenRemediation.redlineEmailBody
      : `Subject: Scope Feasibility Counter-Proposal — ${effectiveVerdict.decision}`;

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(redlineDraft);
      }
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
    setIntegrationToast(
      pathToGreenRemediation?.copiedToastMessage ?? t.verdict.redlineCopiedToast
    );
  };

  return (
    <div
      className={cn(
        theme === "dark" && "dark",
        "font-sans relative min-h-screen h-screen w-full flex overflow-hidden antialiased text-[#111111] dark:text-white bg-[#ffffff] dark:bg-[#050505] font-normal transition-colors duration-300"
      )}
      style={{
        fontFamily: LINEAR_GLOBAL_UI_FONT,
      }}
    >
      {/* 1. Clean Swiss-Editorial Backdrop */}
      <div
        aria-hidden="true"
        data-testid="coastal-architectural-backdrop"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#ffffff] dark:bg-[#050505]"
      >
        <div
          data-testid="directional-lighting-overlay"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_center,_rgba(113,210,197,0.08),_transparent_60%)] dark:bg-[radial-gradient(ellipse_at_top_center,_rgba(113,210,197,0.06),_transparent_55%)]"
        />
      </div>

      {/* Full-Bleed Crisp TryLume Scope Workspace */}
      <div
        data-testid="floating-desktop-window"
        className="relative w-full h-dvh flex overflow-hidden bg-[#ffffff] text-[#111111] dark:bg-[#050505] dark:text-white transition-colors duration-300"
      >
        {/* Mobile Slide-Over Navigation Drawer (< 768px only) */}
        {isMobileMenuOpen && (
          <div
            data-testid="mobile-nav-drawer"
            className="fixed inset-0 z-50 md:hidden flex"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
          >
            <div
              className="fixed inset-0 bg-black/45 backdrop-blur-sm"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <div className="relative z-10 w-64 max-w-[82vw] h-full flex flex-col py-5 px-4 bg-[#f8f8f7] dark:bg-[#0a0a0a] border-r border-black/[0.08] dark:border-white/[0.09] shadow-2xl">
              <div className="flex items-center justify-between px-1 pb-4 border-b border-black/[0.08] dark:border-white/[0.09]">
                <BrandLogo />
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#5e5e5e] dark:text-white/65 hover:bg-black/[0.06] dark:hover:bg-white/[0.08] cursor-pointer"
                >
                  <X strokeWidth={1.75} className="h-4 w-4" />
                </button>
              </div>
              <nav className="flex flex-col gap-1.5 mt-4 flex-1 overflow-y-auto">
                {NAV_ITEMS.map(({ id, icon: Icon }) => {
                  const isActive = activeTab === id;
                  const localizedLabel = t.nav[id] ?? id;
                  return (
                    <button
                      key={`mobile-${id}`}
                      type="button"
                      onClick={() => {
                        setActiveTab(id);
                        setIsMobileMenuOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-sm font-medium transition-all cursor-pointer",
                        isActive
                          ? "bg-[#0a0a0a] text-white dark:bg-white dark:text-[#0a0a0a]"
                          : "text-[#5e5e5e] dark:text-white/65 hover:text-[#111111] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
                      )}
                    >
                      <Icon strokeWidth={1.75} className="h-4 w-4 shrink-0" />
                      <span className="truncate">{localizedLabel}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="pt-3 mt-3 border-t border-black/[0.08] dark:border-white/[0.09] flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("Help & User Manual");
                    setIsMobileMenuOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-sm font-medium transition-all cursor-pointer",
                    activeTab === "Help & User Manual"
                      ? "bg-[#0a0a0a] text-white dark:bg-white dark:text-[#0a0a0a]"
                      : "text-[#5e5e5e] dark:text-white/65 hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
                  )}
                >
                  <HelpCircle strokeWidth={1.75} className="h-4 w-4 shrink-0" />
                  <span className="truncate">{t.helpButton}</span>
                </button>
                <div className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-mono text-[#2b2b2b] dark:text-white/75 bg-white dark:bg-white/[0.05] border border-black/[0.09] dark:border-white/[0.1]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#38b2a3]" />
                  <span>{activeAgents.length} Active Seats</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. Left Vertical Icon Rail (Desktop >= 768px) */}
        <aside
          data-testid="left-icon-rail"
          className={cn(
            "relative z-20 shrink-0 h-full hidden md:flex flex-col py-6 border-r border-black/[0.08] dark:border-white/[0.09] bg-[#f8f8f7] dark:bg-[#0a0a0a] select-none transition-all duration-200",
            isRailExpanded
              ? "w-60 px-4 items-stretch"
              : "w-[68px] items-center"
          )}
        >
          {/* Top: Clean Typographic Wordmark (Hidden in Narrow Collapsed Mode) */}
          <div
            className={cn(
              "flex items-center",
              isRailExpanded ? "px-2" : "justify-center"
            )}
          >
            <div className={cn(isRailExpanded ? "block" : "sr-only")}>
              <BrandLogo />
            </div>
          </div>

          {/* Top-Aligned Navigation Items */}
          <nav
            className={cn(
              "flex flex-col justify-start gap-1.5 mt-8",
              isRailExpanded ? "w-full" : "items-center"
            )}
          >
            {NAV_ITEMS.map(({ id, icon: Icon }) => {
              const isActive = activeTab === id;
              const localizedLabel = t.nav[id] ?? id;
              return (
                <button
                  key={id}
                  type="button"
                  title={localizedLabel}
                  data-testid={`nav-item-${id.toLowerCase().replace(/\s+/g, "-")}`}
                  onClick={() => setActiveTab(id)}
                  className={cn(
                    "group relative flex items-center transition-all cursor-pointer",
                    isRailExpanded
                      ? "w-full gap-2.5 px-3.5 py-2.5 rounded-full text-sm font-medium"
                      : "flex-col justify-center w-10 h-10 rounded-full text-sm font-medium",
                    isActive
                      ? "bg-[#0a0a0a] text-white dark:bg-white dark:text-[#0a0a0a]"
                      : "text-[#5e5e5e] dark:text-white/55 hover:text-[#111111] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
                  )}
                >
                  <Icon
                    strokeWidth={1.75}
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      isActive
                        ? "text-white dark:text-[#0a0a0a]"
                        : "text-[#5e5e5e] dark:text-white/55 group-hover:text-[#111111] dark:group-hover:text-white"
                    )}
                  />
                  <span className={cn(isRailExpanded ? "truncate" : "sr-only")}>
                    {localizedLabel}
                  </span>
                  {isActive && (
                    <span
                      data-testid={`nav-active-dot-${id.toLowerCase().replace(/\s+/g, "-")}`}
                      className={cn(
                        "w-1.5 h-1.5 rounded-full bg-[#71d2c5] dark:bg-[#0a0a0a]",
                        isRailExpanded ? "ml-auto" : "mt-1"
                      )}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom: Help Icon & Collapse/Expand Double-Chevron (>>) */}
          <div
            className={cn(
              "mt-auto flex flex-col gap-2.5",
              isRailExpanded ? "w-full" : "items-center"
            )}
          >
            <button
              type="button"
              onClick={() => setActiveTab("Help & User Manual")}
              aria-label="Help & User Manual"
              title={t.helpButton}
              data-testid="sidebar-help-button"
              className={cn(
                "group relative flex items-center transition-all cursor-pointer",
                isRailExpanded
                  ? "w-full gap-2.5 px-3.5 py-2.5 rounded-full text-sm font-medium"
                  : "flex-col justify-center w-10 h-10 rounded-full text-sm font-medium",
                activeTab === "Help & User Manual"
                  ? "bg-[#0a0a0a] text-white dark:bg-white dark:text-[#0a0a0a]"
                  : "text-[#5e5e5e] dark:text-white/55 hover:text-[#111111] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
              )}
            >
              <HelpCircle
                strokeWidth={1.75}
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  activeTab === "Help & User Manual"
                    ? "text-white dark:text-[#0a0a0a]"
                    : "text-[#5e5e5e] dark:text-white/55 group-hover:text-[#111111] dark:group-hover:text-white"
                )}
              />
              <span className={cn(isRailExpanded ? "truncate" : "sr-only")}>
                {t.helpButton}
              </span>
              {activeTab === "Help & User Manual" && (
                <span
                  data-testid="nav-active-dot-help-&-user-manual"
                  className={cn(
                    "w-1.5 h-1.5 rounded-full bg-[#71d2c5] dark:bg-[#0a0a0a]",
                    isRailExpanded ? "ml-auto" : "mt-1"
                  )}
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsRailExpanded((prev) => !prev)}
              aria-label={
                isRailExpanded ? "Collapse navigation rail" : "Expand navigation rail"
              }
              data-testid="rail-expand-toggle"
              className={cn(
                "flex items-center justify-center w-9 h-9 rounded-full text-[#5e5e5e] dark:text-white/45 hover:text-[#111111] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.06] transition-colors cursor-pointer",
                isRailExpanded && "self-end"
              )}
            >
              {isRailExpanded ? (
                <ChevronsLeft strokeWidth={1.75} className="h-4 w-4" />
              ) : (
                <ChevronsRight strokeWidth={1.75} className="h-4 w-4" />
              )}
            </button>
          </div>
        </aside>

        {/* Right Main Workspace Area */}
        <div className="relative z-10 flex-1 min-w-0 flex flex-col overflow-y-auto overflow-x-hidden">
          {/* 3. Ultra-Minimalist Top Header Bar */}
          <header className="sticky top-0 z-40 px-4 sm:px-8 py-3 sm:py-4 bg-[#ffffff]/90 dark:bg-[#050505]/90 backdrop-blur-md border-b border-black/[0.08] dark:border-white/[0.09] grid grid-cols-3 items-center gap-2 sm:gap-3 shrink-0 transition-colors duration-200">
            <div className="flex items-center justify-start">
              <button
                type="button"
                data-testid="mobile-menu-trigger"
                onClick={() => setIsMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="md:hidden w-9 h-9 rounded-full flex items-center justify-center bg-[#f8f8f7] dark:bg-white/[0.06] border border-black/[0.1] dark:border-white/[0.1] text-[#111111] dark:text-white cursor-pointer"
              >
                <Menu strokeWidth={1.75} className="h-4 w-4" />
              </button>
            </div>

            <h1
              data-testid="top-bar-page-title"
              className="text-[14px] sm:text-[15px] font-semibold tracking-[-0.02em] text-center truncate text-[#111111] dark:text-white"
            >
              {t.nav[activeTab] ?? activeTab}
            </h1>

            <div className="flex items-center justify-end gap-2 sm:gap-3">
              <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono text-[#2b2b2b] dark:text-white/75 bg-[#f8f8f7] dark:bg-white/[0.05] border border-black/[0.09] dark:border-white/[0.1]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#38b2a3]" />
                <span>{activeAgents.length} Active Seats</span>
              </span>

              {/* Theme Toggle Switch */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
                className="flex items-center gap-1 bg-[#f8f8f7] dark:bg-white/[0.06] rounded-full p-1 border border-black/[0.1] dark:border-white/[0.1] hover:border-black/[0.22] dark:hover:border-white/[0.2] cursor-pointer transition-all"
              >
                <span
                  className={cn(
                    "flex items-center justify-center h-5 w-5 rounded-full transition-all",
                    theme === "light"
                      ? "bg-[#0a0a0a] text-white"
                      : "text-[#5e5e5e] dark:text-white/50"
                  )}
                >
                  <Sun strokeWidth={1.75} className="h-3 w-3" />
                </span>
                <span
                  className={cn(
                    "flex items-center justify-center h-5 w-5 rounded-full transition-all",
                    theme === "dark"
                      ? "bg-white text-[#0a0a0a]"
                      : "text-[#5e5e5e] dark:text-white/50"
                  )}
                >
                  <Moon strokeWidth={1.75} className="h-3 w-3" />
                </span>
              </button>
            </div>
          </header>

          {/* Main Spatial Glass Workspace Content */}
          <main className="flex-1 w-full max-w-none mx-auto px-4 sm:px-8 pt-4 sm:pt-5 pb-16 flex flex-col overflow-visible">
            {activeTab === "New Brief" ? (
              <>
                {/* Phase 4: Prominent Red-Tinted Glassmorphic Hard Policy Violation Banner at the very top of the board */}
                {activePolicyGate?.violated && activePolicyGate.bannerMessage && (
                  <div
                    role="alert"
                    data-testid="hard-policy-violation-banner"
                    className="mb-4 rounded-2xl px-5 py-4 bg-rose-500/15 dark:bg-rose-500/20 backdrop-blur-2xl border border-rose-500/40 dark:border-rose-400/40 shadow-[0_8px_30px_rgba(244,63,94,0.16)] flex items-center justify-between gap-4 transition-all duration-200"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-rose-500/20 dark:bg-rose-500/25 border border-rose-500/40 flex items-center justify-center shrink-0 text-rose-700 dark:text-rose-200">
                        <ShieldAlert strokeWidth={1.75} className="h-4 w-4" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[13px] font-semibold text-rose-900 dark:text-rose-100 tracking-tight">
                          {activePolicyGate.bannerMessage}
                        </span>
                        <span className="text-xs font-normal text-rose-800/90 dark:text-rose-200/80">
                          Deterministic Policy Gate intercepted LLM synthesis · Final status forced to &apos;{POLICY_REJECTED_STATUS}&apos;
                        </span>
                      </div>
                    </div>

                    <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide bg-rose-600/20 dark:bg-rose-500/30 text-rose-900 dark:text-rose-100 border border-rose-500/40 shrink-0">
                      {POLICY_REJECTED_STATUS}
                    </span>
                  </div>
                )}

                {/* Main Input Capsule Stage (Vertically centered on idle, smoothly transitions to top of canvas when evaluating/showing results) */}
                <div
                  data-testid="executive-spotlight-stage"
                  className={cn(
                    "max-w-4xl mx-auto w-full transition-all duration-500 ease-out flex flex-col justify-center",
                    isSpotlightIdle ? "my-auto" : "my-0 mb-5"
                  )}
                >
                  {/* 1. Centered Hero Heading Above the Capsule (shown in idle spotlight state) */}
                  {isSpotlightIdle && (
                    <>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5e5e5e] dark:text-white/45 mb-3 text-center">
                        {systemLanguage === "Polish"
                          ? "SKANER WYKONALNOŚCI I RYZYK B2B"
                          : systemLanguage === "German"
                            ? "KI-PROJEKTPRÜFUNG"
                            : "AI FEASIBILITY & RISK SCANNER"}
                      </p>
                      <h1
                        data-testid="spotlight-hero-heading"
                        className="text-3xl md:text-[2.55rem] font-medium tracking-[-0.035em] leading-[1.1] text-[#111111] dark:text-white mb-7 text-center"
                      >
                        {systemLanguage === "Polish" ? (
                          <>
                            Jaki projekt dziś{" "}
                            <span className="italic font-normal">prześwietlamy?</span>
                          </>
                        ) : systemLanguage === "German" ? (
                          <>
                            Welchen Projektumfang{" "}
                            <span className="italic font-normal">prüfen wir heute?</span>
                          </>
                        ) : (
                          <>
                            What project scope are we{" "}
                            <span className="italic font-normal">auditing?</span>
                          </>
                        )}
                      </h1>
                    </>
                  )}

                  {/* 2. Sleek, Auto-Expanding Capsule Input (Always Fully Visible!) */}
                  <div
                    data-testid="glass-column-brief-intake"
                    data-recording={isRecordingVoice ? "true" : "false"}
                    onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={[
                        "relative overflow-visible w-full max-w-[760px] mx-auto rounded-[28px] bg-[#ffffff] dark:bg-[#111111] border px-4 py-3 backdrop-blur-2xl transition-all duration-300 flex flex-col gap-2.5",
                        isModelDropdownOpen ? "z-[9999]" : "z-30",
                        isRecordingVoice
                          ? "border-cyan-400/80 dark:border-cyan-400/80 shadow-[0_0_40px_-5px_rgba(6,182,212,0.45),0_0_20px_-5px_rgba(168,85,247,0.35)] bg-[linear-gradient(110deg,rgba(6,182,212,0.12)_15%,rgba(168,85,247,0.14)_50%,rgba(6,182,212,0.12)_85%)] bg-[length:200%_100%] animate-[shimmer_2.2s_ease-in-out_infinite]"
                          : isDragging
                            ? "border-[#0a0a0a] dark:border-white/35 shadow-2xl"
                            : "border-black/[0.14] dark:border-white/[0.14] shadow-2xl",
                      ].join(" ")}
                    >
                      {/* Full-Capsule Liquid Aurora Shimmer Overlay (Same Style as Thinking Agent Cards!) */}
                      {isRecordingVoice && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-[28px] overflow-hidden z-0"
                        >
                          <div
                            data-testid="capsule-aurora-mesh"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-cyan-400/15 via-purple-500/15 to-indigo-500/15 animate-pulse"
                          />
                          <div
                            data-testid="capsule-liquid-shimmer"
                            className="pointer-events-none absolute inset-0 bg-[linear-gradient(110deg,rgba(6,182,212,0.12)_15%,rgba(168,85,247,0.14)_50%,rgba(6,182,212,0.12)_85%)] bg-[length:200%_100%] animate-[shimmer_2.2s_ease-in-out_infinite]"
                          />
                        </div>
                      )}

                      {/* Seamless Auto-Expanding Textarea & File Chips */}
                      <div className="relative z-10 flex flex-col gap-2 overflow-visible px-1">
                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          data-testid="composer-file-input"
                          accept=".txt,.md,.csv,.json,.pdf,.doc,.docx,text/plain,text/markdown,text/csv,application/json,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                          onChange={(e) => {
                            addFiles(e.target.files);
                            e.target.value = "";
                          }}
                          className="hidden"
                        />

                        {attachedFiles.length > 0 && (
                          <div
                            data-testid="attached-files-row"
                            className="flex flex-wrap items-center gap-2 pb-1"
                          >
                            {attachedFiles.map((file) => (
                              <span
                                key={file.id}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-900/[0.06] dark:bg-white/10 backdrop-blur-md border border-slate-300/60 dark:border-white/15 text-slate-900 dark:text-white"
                              >
                                <FileText
                                  strokeWidth={1.75}
                                  className="h-3 w-3 shrink-0 text-slate-500 dark:text-white/60"
                                />
                                <span className="truncate max-w-[200px]">
                                  {file.name}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeAttachedFile(file.id);
                                  }}
                                  aria-label={`Remove ${file.name}`}
                                  className="ml-0.5 text-slate-500 dark:text-white/60 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                                >
                                  <X strokeWidth={1.75} className="h-3 w-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}

                        <div
                          data-testid="composer-input-bubble"
                          data-recording={isRecordingVoice ? "true" : "false"}
                          className="relative overflow-visible transition-all duration-300"
                        >
                          <textarea
                            ref={briefTextareaRef}
                            rows={1}
                            value={briefText}
                            onChange={(e) => {
                              setBriefText(e.target.value);
                              if (preFlightWarning) {
                                setPreFlightWarning(null);
                              }
                            }}
                            disabled={isAnalyzing}
                            spellCheck={false}
                            autoComplete="off"
                            placeholder={t.briefPlaceholder}
                            className="min-h-[36px] max-h-[220px] resize-none overflow-y-auto w-full border-none bg-transparent p-0 text-base font-normal text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/40 leading-relaxed focus:outline-none focus:ring-0 disabled:opacity-60 transition-colors block"
                          />
                        </div>
                      </div>

                      {/* Bottom/Inline Capsule Controls */}
                      <div className="relative z-[9999] overflow-visible flex items-center justify-between gap-3 pt-1">
                        {/* Left Controls: Paperclip Attach Button & Model Selector Pill */}
                        <div className="relative z-[9999] overflow-visible flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="Attach file"
                            data-testid="attach-file-button"
                            disabled={isAnalyzing}
                            onClick={() => fileInputRef.current?.click()}
                            className="h-8 w-8 rounded-full flex items-center justify-center bg-[#f8f8f7] dark:bg-white/[0.07] hover:bg-[#eeeeec] dark:hover:bg-white/[0.12] border border-black/[0.1] dark:border-white/[0.12] text-[#111111] dark:text-white/85 transition-all cursor-pointer disabled:opacity-50 shrink-0"
                          >
                            <Paperclip strokeWidth={1.75} className="h-4 w-4" />
                          </button>

                          <div
                            ref={modelDropdownRef}
                            className="relative z-[9999] inline-flex items-center overflow-visible"
                          >
                            <button
                              type="button"
                              aria-label="Select AI Model"
                              aria-haspopup="listbox"
                              aria-expanded={isModelDropdownOpen}
                              data-testid="composer-model-selector"
                              disabled={isAnalyzing}
                              onClick={() => {
                                setIsSampleDealOpen(false);
                                setIsModelDropdownOpen((prev) => !prev);
                              }}
                              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-[#f8f8f7] dark:bg-white/[0.07] border border-black/[0.1] dark:border-white/[0.12] hover:bg-[#eeeeec] dark:hover:bg-white/[0.12] text-[#111111] dark:text-white/85 focus:outline-none transition cursor-pointer disabled:opacity-50"
                            >
                              <span>{activeRoutingMode.shortLabel}</span>
                              <ChevronDown
                                strokeWidth={1.75}
                                className={cn(
                                  "h-3 w-3 text-slate-400 dark:text-white/45 transition-transform duration-150",
                                  isModelDropdownOpen && "rotate-180"
                                )}
                              />
                            </button>

                            {isModelDropdownOpen && (
                              <div
                                role="listbox"
                                aria-label="AI Model Options"
                                data-testid="composer-model-dropdown-menu"
                                className="absolute bottom-full left-0 mb-2 origin-bottom-left z-[9999] w-[380px] sm:w-[420px] min-w-[380px] max-w-[calc(100vw-2rem)] overflow-visible transition-all duration-200 ease-out animate-in fade-in zoom-in-95 rounded-2xl p-1.5 flex flex-col gap-1 bg-white/95 backdrop-blur-2xl border border-slate-200/90 text-slate-900 shadow-[0_20px_50px_rgba(15,23,42,0.15)] dark:bg-neutral-900/95 dark:backdrop-blur-2xl dark:border-white/15 dark:text-white dark:shadow-[0_25px_60px_rgba(0,0,0,0.8)]"
                              >
                                {INTELLIGENT_ROUTING_MODES.map((modeOption) => {
                                  const isSelected =
                                    activeRoutingMode.id === modeOption.id;
                                  return (
                                    <button
                                      key={modeOption.id}
                                      type="button"
                                      role="option"
                                      aria-selected={isSelected}
                                      data-testid={`composer-model-option-${modeOption.id}`}
                                      onClick={() => {
                                        setLlmRouting(modeOption.id);
                                        setDraftLlmRouting(modeOption.id);
                                        setIsModelDropdownOpen(false);
                                      }}
                                      className={cn(
                                        "w-full text-left px-3 py-1.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-0.5",
                                        isSelected
                                          ? "bg-slate-100/90 border-slate-300 text-slate-900 dark:bg-white/[0.1] dark:border-white/25 dark:text-white shadow-sm"
                                          : "bg-transparent hover:bg-slate-100/80 border-transparent hover:border-slate-200/80 text-slate-800 dark:bg-white/[0.02] dark:hover:bg-white/[0.06] dark:hover:border-white/10 dark:text-white/85"
                                      )}
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                                          <span>{modeOption.shortLabel}</span>
                                        </span>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                          <span
                                            className={cn(
                                              "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide",
                                              modeOption.badgeClassName
                                            )}
                                          >
                                            {modeOption.badgeText}
                                          </span>
                                          {isSelected && (
                                            <Check
                                              strokeWidth={2}
                                              className="h-3.5 w-3.5 shrink-0 text-slate-900 dark:text-white"
                                            />
                                          )}
                                        </div>
                                      </div>
                                      <p className="text-[11px] font-normal text-slate-600 dark:text-white/65 leading-tight">
                                        {modeOption.subtitle}
                                      </p>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Right Controls: Listening Indicator + Microphone Dictation Button + Circular Up-Arrow Submit Button */}
                        <div className="flex items-center gap-2">
                          {isRecordingVoice && (
                            <div
                              data-testid="voice-live-overlay-bar"
                              className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-gradient-to-r from-cyan-500/15 via-purple-500/15 to-rose-500/15 border border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.25)] select-none"
                            >
                              <div
                                data-testid="voice-listening-badge"
                                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-cyan-700 dark:text-cyan-200"
                              >
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-85" />
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500 shadow-[0_0_8px_#f43f5e]" />
                                </span>
                                <span>Listening...</span>
                              </div>

                              <div
                                data-testid="voice-live-waveform"
                                aria-hidden="true"
                                className="hidden sm:flex items-center justify-center gap-0.5 h-3.5 px-1"
                              >
                                {SYMMETRICAL_SOUNDWAVE_BARS.map((bar, idx) => (
                                  <span
                                    key={idx}
                                    data-testid={`voice-wave-bar-${idx + 1}`}
                                    style={{
                                      height: `${Math.max(4, Math.round(bar.heightPx * 0.5))}px`,
                                      animationDelay: `${bar.delayMs}ms`,
                                    }}
                                    className="w-0.5 rounded-full bg-gradient-to-t from-cyan-400 via-purple-500 to-indigo-500 origin-center animate-[siri-wave_0.75s_ease-in-out_infinite]"
                                  />
                                ))}
                              </div>

                              <span
                                data-testid="voice-recording-timer"
                                className="font-mono text-[10px] font-semibold tabular-nums text-cyan-600 dark:text-cyan-300"
                              >
                                {formattedVoiceTimer}
                              </span>
                            </div>
                          )}

                          <div className="relative inline-flex items-center justify-center">
                            {isRecordingVoice && (
                              <span
                                aria-hidden="true"
                                data-testid="voice-sonar-ripple"
                                className="pointer-events-none absolute inset-0 rounded-full bg-cyan-400/40 dark:bg-cyan-400/35 ring-2 ring-rose-400/60 animate-ping"
                              />
                            )}
                            <button
                              type="button"
                              aria-label={
                                isRecordingVoice
                                  ? "Stop voice dictation"
                                  : "Start voice dictation"
                              }
                              aria-pressed={isRecordingVoice}
                              data-testid="composer-voice-button"
                              disabled={isAnalyzing}
                              onClick={handleToggleVoiceRecording}
                              className={cn(
                                "relative z-10 h-9 w-9 rounded-full flex items-center justify-center border transition-all cursor-pointer disabled:opacity-50 shrink-0",
                                isRecordingVoice
                                  ? "bg-gradient-to-br from-cyan-400/25 via-purple-500/25 to-rose-500/30 border-cyan-400/80 ring-2 ring-cyan-400/50 text-rose-500 dark:text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.5),0_0_12px_rgba(244,63,94,0.35)]"
                                  : "bg-[#f8f8f7] dark:bg-white/[0.07] hover:bg-[#eeeeec] dark:hover:bg-white/[0.12] border-black/[0.1] dark:border-white/[0.12] text-[#111111] dark:text-white/85"
                              )}
                            >
                              <Mic strokeWidth={1.75} className="h-4 w-4" />
                            </button>
                          </div>

                          <button
                            type="button"
                            data-testid="convene-board-button"
                            aria-label={
                              isAnalyzing ? t.conveningBoard : t.conveneBoard
                            }
                            title={
                              isAnalyzing ? t.conveningBoard : t.conveneBoard
                            }
                            onClick={() => handleConveneBoard(systemLanguage)}
                            disabled={isAnalyzing || !briefText.trim()}
                            className={cn(
                              "w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer disabled:cursor-not-allowed shrink-0 text-base font-semibold",
                              briefText.trim() && !isAnalyzing
                                ? "bg-[#0a0a0a] hover:bg-[#222222] text-white shadow-[0_8px_20px_rgba(0,0,0,0.18)] dark:bg-white dark:hover:bg-neutral-200 dark:text-[#0a0a0a] active:scale-95"
                                : "bg-[#f2f2f0] dark:bg-white/10 text-[#999999] dark:text-white/35 border border-black/[0.06] dark:border-white/10 opacity-70"
                            )}
                          >
                            {isAnalyzing ? (
                              <Loader2
                                strokeWidth={2}
                                className="h-4 w-4 animate-spin shrink-0"
                              />
                            ) : (
                              <span aria-hidden="true" className="leading-none">
                                ↑
                              </span>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Phase 5: Pre-Flight Completeness Validator Warning Card (Fail-Fast Token Saver) */}
                      {preFlightWarning && (
                        <div
                          role="alert"
                          data-testid="pre-flight-warning-card"
                          className="rounded-2xl px-4 py-3.5 bg-amber-500/15 dark:bg-amber-500/20 backdrop-blur-2xl border border-amber-500/40 dark:border-amber-400/40 flex items-start gap-3 transition-all duration-200"
                        >
                          <div className="w-7 h-7 rounded-xl bg-amber-500/20 dark:bg-amber-500/25 border border-amber-500/40 flex items-center justify-center shrink-0 text-amber-700 dark:text-amber-300 mt-0.5">
                            <AlertTriangle strokeWidth={1.75} className="h-4 w-4" />
                          </div>
                          <div className="flex flex-col gap-1 min-w-0">
                            <span className="text-xs font-semibold text-amber-900 dark:text-amber-100 tracking-tight leading-snug">
                              {preFlightWarning}
                            </span>
                            <span className="text-xs font-normal text-amber-800/90 dark:text-amber-200/80">
                              Provide at least 15 words and include numeric/financial parameters (e.g., $, %, budget, margin, SLA uptime, or Net payment terms) before running the Scope review.
                            </span>
                          </div>
                        </div>
                      )}

                      {analysisError && (
                        <div className="rounded-2xl px-4 py-3 bg-red-500/10 backdrop-blur-md border border-red-500/25 text-xs font-normal text-red-700 dark:text-red-300">
                          {analysisError}
                        </div>
                      )}
                    </div>

                    {/* Quick-Start Sample Scenario Chips Underneath the Capsule */}
                    <div
                      data-testid="sample-scenario-chips-row"
                      className="flex flex-wrap items-center justify-center gap-2 mt-4"
                    >
                      {SAMPLE_BRIEF_PILLS.map((pill) => {
                        const isActive = briefText === pill.brief;
                        return (
                          <button
                            key={pill.id}
                            type="button"
                            data-testid={`sample-scenario-${pill.id}`}
                            aria-pressed={isActive}
                            onClick={() => {
                              setBriefText(pill.brief);
                              setActiveTags([pill.label]);
                              setPreFlightWarning(null);
                            }}
                            className={cn(
                              "px-3.5 py-1.5 rounded-full text-xs font-medium backdrop-blur-md transition-all duration-150 cursor-pointer",
                              isActive
                                ? "bg-[#0a0a0a] text-white border border-[#0a0a0a] dark:bg-white dark:text-[#0a0a0a] dark:border-white"
                                : "bg-[#f8f8f7] dark:bg-[#111111] border border-black/[0.1] dark:border-white/[0.1] text-[#2b2b2b] dark:text-white/75 hover:bg-[#0a0a0a] hover:text-white hover:border-[#0a0a0a] dark:hover:bg-white dark:hover:text-[#0a0a0a]"
                            )}
                          >
                            {pill.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* 3. Subtle Reviewer Dots Below (shown in idle spotlight state) */}
                    {isSpotlightIdle && (
                      <div
                        data-testid="active-committee-pill-dock"
                        className="flex flex-wrap items-center justify-center gap-2.5 mt-4 opacity-75 hover:opacity-100 scale-95 transition-all duration-200"
                      >
                        {activeCommitteePills.map((pill) => (
                          <div
                            key={pill.key}
                            tabIndex={0}
                            title={pill.description}
                            data-testid={`committee-pill-${pill.key}`}
                            className="group relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#ffffff] hover:bg-[#f8f8f7] dark:bg-[#111111] dark:hover:bg-[#181818] backdrop-blur-md border border-black/[0.09] dark:border-white/[0.1] text-[#2b2b2b] dark:text-white/80 opacity-75 hover:opacity-100 scale-95 transition-all duration-200 cursor-default select-none"
                          >
                            <span
                              aria-hidden="true"
                              className={cn("text-[10px] leading-none", pill.dotClass)}
                            >
                              ●
                            </span>{" "}
                            <span>{pill.title}</span>
                            <span
                              role="tooltip"
                              data-testid={`committee-pill-tooltip-${pill.key}`}
                              className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50 whitespace-nowrap px-3 py-1.5 rounded-xl text-[11px] font-normal bg-white/95 dark:bg-neutral-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-white/15 text-slate-700 dark:text-white/85 shadow-[0_12px_30px_rgba(15,23,42,0.14)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.65)] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200"
                            >
                              {pill.description}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                {!isSpotlightIdle && (
                  <div className="flex flex-col gap-5 overflow-visible">
                    {/* Staggered Spring Reveal of the 4 Reviewers */}
                    <div
                      data-testid="glass-column-agent-grid"
                      className="grid grid-cols-1 md:grid-cols-2 gap-3.5 transition-opacity duration-200"
                    >
                      {/* 1) Legal & Compliance Auditor (LC) */}
                      <div
                        data-testid="agent-laser-beam-skeptic"
                        data-transition-from="opacity-0 translate-y-6 scale-95 blur-sm"
                        style={
                          isAnalyzing
                            ? ({
                                "--agent-color": "#f43f5e",
                                "--agent-glow": "rgba(244,63,94,0.28)",
                              } as React.CSSProperties)
                            : undefined
                        }
                        className={cn(
                          "rounded-2xl transition-all duration-500 delay-[0ms] starting:opacity-0 starting:translate-y-6 starting:scale-95 starting:blur-sm",
                          areReviewersEntered
                            ? "opacity-100 translate-y-0 scale-100 blur-0"
                            : "opacity-0 translate-y-6 scale-95 blur-sm"
                        )}
                      >
                        <div
                          data-testid="agent-card-skeptic"
                          data-loading={isAnalyzing ? "true" : "false"}
                          style={
                            isAnalyzing
                              ? ({
                                  "--agent-color": "#f43f5e",
                                  "--agent-glow": "rgba(244,63,94,0.28)",
                                } as React.CSSProperties)
                              : undefined
                          }
                          className={cn(
                            "relative h-full overflow-hidden bg-white/80 hover:bg-white/95 dark:bg-neutral-950/75 dark:hover:bg-neutral-950/85 border rounded-2xl p-4 flex flex-col gap-2 transition-all duration-500 delay-[0ms] shadow-sm dark:shadow-lg",
                            areReviewersEntered
                              ? "opacity-100 translate-y-0 scale-100 blur-0"
                              : "opacity-0 translate-y-6 scale-95 blur-sm",
                            isAnalyzing
                              ? "border-rose-500/70 dark:border-rose-400/70 shadow-[0_0_30px_-5px_var(--agent-glow)]"
                              : "border-slate-200/70 dark:border-white/[0.08]"
                          )}
                        >
                        {isAnalyzing && (
                          <>
                            <div
                              aria-hidden="true"
                              data-testid="agent-perimeter-glow-skeptic"
                              className="agent-perimeter-glow agent-perimeter-glow--rose"
                            />
                            <div
                              aria-hidden="true"
                              data-testid="agent-aurora-mesh-skeptic"
                              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,var(--agent-glow),transparent_70%)] animate-pulse"
                            />
                            <div
                              aria-hidden="true"
                              data-testid="agent-liquid-shimmer-skeptic"
                              className="pointer-events-none absolute inset-0 bg-[linear-gradient(110deg,transparent_20%,var(--agent-glow)_50%,transparent_80%)] bg-[length:200%_100%] animate-[shimmer_2.5s_ease-in-out_infinite]"
                            />
                          </>
                        )}
                        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">
                              {t.agents.skepticTitle}
                            </h3>
                            {(isAnalyzing || Boolean(boardResults)) && (
                              <span
                                data-testid="agent-tier-tag-skeptic"
                                className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider uppercase bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/30"
                              >
                                {resolveAgentTierTag(
                                  llmRouting,
                                  "skeptic",
                                  getSeatExecutedTier("skeptic")
                                )}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={cn(
                                "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase border transition-colors",
                                isAnalyzing
                                  ? "bg-rose-500/10 text-rose-600 dark:text-rose-300 border-rose-500/35 dark:border-rose-400/35"
                                  : "bg-slate-900/[0.04] dark:bg-white/5 text-slate-500 dark:text-white/55 border-slate-300/60 dark:border-white/10"
                              )}
                            >
                              {t.agents.skepticBadge}
                            </span>
                          </div>
                        </div>
                        {isAnalyzing ? (
                          <div className="relative z-10 py-2 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 text-rose-600 dark:text-rose-300 min-w-0">
                              <span
                                aria-hidden="true"
                                data-testid="agent-orbital-spinner-skeptic"
                                className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0"
                              />
                              <span
                                data-testid="agent-micro-step-skeptic"
                                className="font-mono text-xs font-medium tracking-tight truncate"
                              >
                                {AGENT_MICRO_STEPS.skeptic[thinkingStepIndex]}
                              </span>
                            </div>
                            <span
                              data-testid="agent-progress-pct-skeptic"
                              className="font-mono text-xs font-bold tabular-nums text-rose-600 dark:text-rose-300 shrink-0"
                            >
                              {thinkingProgressPct}%
                            </span>
                          </div>
                        ) : boardResults ? (
                          <div className="flex flex-col flex-1 gap-2">
                            <p
                              data-testid="agent-takeaway-skeptic"
                              className="text-base font-medium leading-relaxed text-slate-800 dark:text-white/90 my-2"
                            >
                              {stripPolicyCodes(
                                localizeCurrencyText(
                                  boardResults.singlePointOfFailure.trim() ||
                                    getFirstSentence(boardResults.skeptic),
                                  baseCurrency
                                )
                              )}
                            </p>
                            {expandedReasoning.skeptic && (
                              <p
                                data-testid="agent-full-reasoning-skeptic"
                                className="text-sm font-medium text-slate-600 dark:text-white/75 leading-relaxed pt-2 border-t border-slate-200/70 dark:border-white/[0.08]"
                              >
                                {stripPolicyCodes(
                                  localizeCurrencyText(
                                    boardResults.skeptic,
                                    baseCurrency
                                  )
                                )}
                              </p>
                            )}
                            <button
                              type="button"
                              data-testid="toggle-reasoning-skeptic"
                              aria-expanded={Boolean(expandedReasoning.skeptic)}
                              onClick={() =>
                                setExpandedReasoning((prev) => ({
                                  ...prev,
                                  skeptic: !prev.skeptic,
                                }))
                              }
                              className="text-xs font-medium text-slate-400 hover:text-white transition cursor-pointer mt-auto self-start"
                            >
                              Read full reasoning ▾
                            </button>
                          </div>
                        ) : (
                          <p className="text-sm font-medium text-slate-600 dark:text-white/75 leading-relaxed mt-1">
                            {t.agents.skepticDesc}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* 4) Commercial & Growth Lead */}
                    <div
                      data-testid="agent-laser-beam-visionary"
                      data-transition-from="opacity-0 translate-y-6 scale-95 blur-sm"
                      style={
                        isAnalyzing
                          ? ({
                              "--agent-color": "#a855f7",
                              "--agent-glow": "rgba(168,85,247,0.28)",
                            } as React.CSSProperties)
                          : undefined
                      }
                      className={cn(
                        "rounded-2xl transition-all duration-500 delay-[90ms] starting:opacity-0 starting:translate-y-6 starting:scale-95 starting:blur-sm",
                        areReviewersEntered
                          ? "opacity-100 translate-y-0 scale-100 blur-0"
                          : "opacity-0 translate-y-6 scale-95 blur-sm"
                      )}
                    >
                      <div
                        data-testid="agent-card-visionary"
                        data-loading={isAnalyzing ? "true" : "false"}
                        style={
                          isAnalyzing
                            ? ({
                                "--agent-color": "#a855f7",
                                "--agent-glow": "rgba(168,85,247,0.28)",
                              } as React.CSSProperties)
                            : undefined
                        }
                        className={cn(
                          "relative h-full overflow-hidden bg-white/80 hover:bg-white/95 dark:bg-neutral-950/75 dark:hover:bg-neutral-950/85 border rounded-2xl p-4 flex flex-col gap-2 transition-all duration-500 delay-[90ms] shadow-sm dark:shadow-lg",
                          areReviewersEntered
                            ? "opacity-100 translate-y-0 scale-100 blur-0"
                            : "opacity-0 translate-y-6 scale-95 blur-sm",
                          isAnalyzing
                            ? "border-purple-500/70 dark:border-purple-400/70 shadow-[0_0_30px_-5px_var(--agent-glow)]"
                            : "border-slate-200/70 dark:border-white/[0.08]"
                        )}
                      >
                        {isAnalyzing && (
                          <>
                            <div
                              aria-hidden="true"
                              data-testid="agent-perimeter-glow-visionary"
                              className="agent-perimeter-glow agent-perimeter-glow--purple"
                            />
                            <div
                              aria-hidden="true"
                              data-testid="agent-aurora-mesh-visionary"
                              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,var(--agent-glow),transparent_70%)] animate-pulse"
                            />
                            <div
                              aria-hidden="true"
                              data-testid="agent-liquid-shimmer-visionary"
                              className="pointer-events-none absolute inset-0 bg-[linear-gradient(110deg,transparent_20%,var(--agent-glow)_50%,transparent_80%)] bg-[length:200%_100%] animate-[shimmer_2.5s_ease-in-out_infinite]"
                            />
                          </>
                        )}
                        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">
                              {t.agents.visionaryTitle}
                            </h3>
                            {(isAnalyzing || Boolean(boardResults)) && (
                              <span
                                data-testid="agent-tier-tag-visionary"
                                className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider uppercase bg-purple-500/15 text-purple-600 dark:text-purple-300 border border-purple-500/30"
                              >
                                {resolveAgentTierTag(
                                  llmRouting,
                                  "visionary",
                                  getSeatExecutedTier("visionary")
                                )}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={cn(
                                "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase border transition-colors",
                                isAnalyzing
                                  ? "bg-purple-500/10 text-purple-600 dark:text-purple-300 border-purple-500/30"
                                  : "bg-slate-900/[0.04] dark:bg-white/5 text-slate-500 dark:text-white/55 border-slate-300/60 dark:border-white/10"
                              )}
                            >
                              {t.agents.visionaryBadge}
                            </span>
                          </div>
                        </div>
                        {isAnalyzing ? (
                          <div className="relative z-10 py-2 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 text-purple-600 dark:text-purple-300 min-w-0">
                              <span
                                aria-hidden="true"
                                data-testid="agent-orbital-spinner-visionary"
                                className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0"
                              />
                              <span
                                data-testid="agent-micro-step-visionary"
                                className="font-mono text-xs font-medium tracking-tight truncate"
                              >
                                {AGENT_MICRO_STEPS.visionary[thinkingStepIndex]}
                              </span>
                            </div>
                            <span
                              data-testid="agent-progress-pct-visionary"
                              className="font-mono text-xs font-bold tabular-nums text-purple-600 dark:text-purple-300 shrink-0"
                            >
                              {thinkingProgressPct}%
                            </span>
                          </div>
                        ) : boardResults ? (
                          <div className="flex flex-col flex-1 gap-2">
                            <p
                              data-testid="agent-takeaway-visionary"
                              className="text-base font-medium leading-relaxed text-slate-800 dark:text-white/90 my-2"
                            >
                              {stripPolicyCodes(
                                localizeCurrencyText(
                                  boardResults.marketCatalyst.trim() ||
                                    getFirstSentence(boardResults.visionary),
                                  baseCurrency
                                )
                              )}
                            </p>
                            {expandedReasoning.visionary && (
                              <p
                                data-testid="agent-full-reasoning-visionary"
                                className="text-sm font-medium text-slate-600 dark:text-white/75 leading-relaxed pt-2 border-t border-slate-200/70 dark:border-white/[0.08]"
                              >
                                {stripPolicyCodes(
                                  localizeCurrencyText(
                                    boardResults.visionary,
                                    baseCurrency
                                  )
                                )}
                              </p>
                            )}
                            <button
                              type="button"
                              data-testid="toggle-reasoning-visionary"
                              aria-expanded={Boolean(
                                expandedReasoning.visionary
                              )}
                              onClick={() =>
                                setExpandedReasoning((prev) => ({
                                  ...prev,
                                  visionary: !prev.visionary,
                                }))
                              }
                              className="text-xs font-medium text-slate-400 hover:text-white transition cursor-pointer mt-auto self-start"
                            >
                              Read full reasoning ▾
                            </button>
                          </div>
                        ) : (
                          <p className="text-sm font-medium text-slate-600 dark:text-white/75 leading-relaxed mt-1">
                            {t.agents.visionaryDesc}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* 3) SLA & Operations Capacity */}
                    <div
                      data-testid="agent-laser-beam-operator"
                      data-transition-from="opacity-0 translate-y-6 scale-95 blur-sm"
                      style={
                        isAnalyzing
                          ? ({
                              "--agent-color": "#06b6d4",
                              "--agent-glow": "rgba(6,182,212,0.28)",
                            } as React.CSSProperties)
                          : undefined
                      }
                      className={cn(
                        "rounded-2xl transition-all duration-500 delay-[180ms] starting:opacity-0 starting:translate-y-6 starting:scale-95 starting:blur-sm",
                        areReviewersEntered
                          ? "opacity-100 translate-y-0 scale-100 blur-0"
                          : "opacity-0 translate-y-6 scale-95 blur-sm"
                      )}
                    >
                      <div
                        data-testid="agent-card-operator"
                        data-loading={isAnalyzing ? "true" : "false"}
                        style={
                          isAnalyzing
                            ? ({
                                "--agent-color": "#06b6d4",
                                "--agent-glow": "rgba(6,182,212,0.28)",
                              } as React.CSSProperties)
                            : undefined
                        }
                        className={cn(
                          "relative h-full overflow-hidden bg-white/80 hover:bg-white/95 dark:bg-neutral-950/75 dark:hover:bg-neutral-950/85 border rounded-2xl p-4 flex flex-col gap-2 transition-all duration-500 delay-[180ms] shadow-sm dark:shadow-lg",
                          areReviewersEntered
                            ? "opacity-100 translate-y-0 scale-100 blur-0"
                            : "opacity-0 translate-y-6 scale-95 blur-sm",
                          isAnalyzing
                            ? "border-cyan-500/70 dark:border-cyan-400/70 shadow-[0_0_30px_-5px_var(--agent-glow)]"
                            : "border-slate-200/70 dark:border-white/[0.08]"
                        )}
                      >
                        {isAnalyzing && (
                          <>
                            <div
                              aria-hidden="true"
                              data-testid="agent-perimeter-glow-operator"
                              className="agent-perimeter-glow agent-perimeter-glow--blue"
                            />
                            <div
                              aria-hidden="true"
                              data-testid="agent-aurora-mesh-operator"
                              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,var(--agent-glow),transparent_70%)] animate-pulse"
                            />
                            <div
                              aria-hidden="true"
                              data-testid="agent-liquid-shimmer-operator"
                              className="pointer-events-none absolute inset-0 bg-[linear-gradient(110deg,transparent_20%,var(--agent-glow)_50%,transparent_80%)] bg-[length:200%_100%] animate-[shimmer_2.5s_ease-in-out_infinite]"
                            />
                          </>
                        )}
                        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">
                              {t.agents.operatorTitle}
                            </h3>
                            {(isAnalyzing || Boolean(boardResults)) && (
                              <span
                                data-testid="agent-tier-tag-operator"
                                className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider uppercase bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30"
                              >
                                {resolveAgentTierTag(
                                  llmRouting,
                                  "operator",
                                  getSeatExecutedTier("operator")
                                )}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={cn(
                                "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase border transition-colors",
                                isAnalyzing
                                  ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border-cyan-500/35 dark:border-cyan-400/35"
                                  : "bg-slate-900/[0.04] dark:bg-white/5 text-slate-500 dark:text-white/55 border-slate-300/60 dark:border-white/10"
                              )}
                            >
                              {t.agents.operatorBadge}
                            </span>
                          </div>
                        </div>
                        {isAnalyzing ? (
                          <div className="relative z-10 py-2 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 text-cyan-600 dark:text-cyan-300 min-w-0">
                              <span
                                aria-hidden="true"
                                data-testid="agent-orbital-spinner-operator"
                                className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0"
                              />
                              <span
                                data-testid="agent-micro-step-operator"
                                className="font-mono text-xs font-medium tracking-tight truncate"
                              >
                                {AGENT_MICRO_STEPS.operator[thinkingStepIndex]}
                              </span>
                            </div>
                            <span
                              data-testid="agent-progress-pct-operator"
                              className="font-mono text-xs font-bold tabular-nums text-cyan-600 dark:text-cyan-300 shrink-0"
                            >
                              {thinkingProgressPct}%
                            </span>
                          </div>
                        ) : boardResults ? (
                          <div className="flex flex-col flex-1 gap-2">
                            <p
                              data-testid="agent-takeaway-operator"
                              className="text-base font-medium leading-relaxed text-slate-800 dark:text-white/90 my-2"
                            >
                              {stripPolicyCodes(
                                localizeCurrencyText(
                                  boardResults.timeToValue.trim() ||
                                    getFirstSentence(boardResults.operator),
                                  baseCurrency
                                )
                              )}
                            </p>
                            {expandedReasoning.operator && (
                              <p
                                data-testid="agent-full-reasoning-operator"
                                className="text-sm font-medium text-slate-600 dark:text-white/75 leading-relaxed pt-2 border-t border-slate-200/70 dark:border-white/[0.08]"
                              >
                                {stripPolicyCodes(
                                  localizeCurrencyText(
                                    boardResults.operator,
                                    baseCurrency
                                  )
                                )}
                              </p>
                            )}
                            <button
                              type="button"
                              data-testid="toggle-reasoning-operator"
                              aria-expanded={Boolean(
                                expandedReasoning.operator
                              )}
                              onClick={() =>
                                setExpandedReasoning((prev) => ({
                                  ...prev,
                                  operator: !prev.operator,
                                }))
                              }
                              className="text-xs font-medium text-slate-400 hover:text-white transition cursor-pointer mt-auto self-start"
                            >
                              Read full reasoning ▾
                            </button>
                          </div>
                        ) : (
                          <p className="text-sm font-medium text-slate-600 dark:text-white/75 leading-relaxed mt-1">
                            {t.agents.operatorDesc}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* 2) Margin & Finance Controller */}
                    <div
                      data-testid="agent-laser-beam-financier"
                      data-transition-from="opacity-0 translate-y-6 scale-95 blur-sm"
                      style={
                        isAnalyzing
                          ? ({
                              "--agent-color": "#10b981",
                              "--agent-glow": "rgba(16,185,129,0.28)",
                            } as React.CSSProperties)
                          : undefined
                      }
                      className={cn(
                        "rounded-2xl transition-all duration-500 delay-[270ms] starting:opacity-0 starting:translate-y-6 starting:scale-95 starting:blur-sm",
                        areReviewersEntered
                          ? "opacity-100 translate-y-0 scale-100 blur-0"
                          : "opacity-0 translate-y-6 scale-95 blur-sm"
                      )}
                    >
                      <div
                        data-testid="agent-card-financier"
                        data-loading={isAnalyzing ? "true" : "false"}
                        data-stress-breached={
                          stressTestedFinancials?.isBreached ? "true" : "false"
                        }
                        style={
                          isAnalyzing
                            ? ({
                                "--agent-color": "#10b981",
                                "--agent-glow": "rgba(16,185,129,0.28)",
                              } as React.CSSProperties)
                            : undefined
                        }
                        className={cn(
                          "relative h-full overflow-hidden bg-white/80 hover:bg-white/95 dark:bg-neutral-950/75 dark:hover:bg-neutral-950/85 border rounded-2xl p-4 flex flex-col gap-2.5 transition-all duration-500 delay-[270ms] shadow-sm dark:shadow-lg",
                          areReviewersEntered
                            ? "opacity-100 translate-y-0 scale-100 blur-0"
                            : "opacity-0 translate-y-6 scale-95 blur-sm",
                          stressTestedFinancials?.isBreached && !isAnalyzing
                            ? "border-rose-500/60 dark:border-rose-400/60 shadow-[0_0_24px_rgba(244,63,94,0.18)]"
                            : isAnalyzing
                              ? "border-emerald-500/70 dark:border-emerald-400/70 shadow-[0_0_30px_-5px_var(--agent-glow)]"
                              : "border-slate-200/70 dark:border-white/[0.08]"
                        )}
                      >
                        {isAnalyzing && (
                          <>
                            <div
                              aria-hidden="true"
                              data-testid="agent-perimeter-glow-financier"
                              className="agent-perimeter-glow agent-perimeter-glow--emerald"
                            />
                            <div
                              aria-hidden="true"
                              data-testid="agent-aurora-mesh-financier"
                              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,var(--agent-glow),transparent_70%)] animate-pulse"
                            />
                            <div
                              aria-hidden="true"
                              data-testid="agent-liquid-shimmer-financier"
                              className="pointer-events-none absolute inset-0 bg-[linear-gradient(110deg,transparent_20%,var(--agent-glow)_50%,transparent_80%)] bg-[length:200%_100%] animate-[shimmer_2.5s_ease-in-out_infinite]"
                            />
                          </>
                        )}
                        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">
                              {t.agents.financierTitle}
                            </h3>
                            {(isAnalyzing || Boolean(boardResults)) && (
                              <span
                                data-testid="agent-tier-tag-financier"
                                className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider uppercase bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30"
                              >
                                {resolveAgentTierTag(
                                  llmRouting,
                                  "financier",
                                  getSeatExecutedTier("financier")
                                )}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              data-testid="financier-authority-status-badge"
                              className={cn(
                                "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase border transition-colors",
                                stressTestedFinancials?.isBreached && !isAnalyzing
                                  ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/45 dark:border-rose-400/45"
                                  : isAnalyzing
                                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/35 dark:border-emerald-400/35"
                                    : "bg-slate-900/[0.04] dark:bg-white/5 text-slate-500 dark:text-white/55 border-slate-300/60 dark:border-white/10"
                              )}
                            >
                              {stressTestedFinancials?.isBreached && !isAnalyzing
                                ? STRESS_TEST_BREACH_LABEL
                                : t.agents.financierBadge}
                            </span>
                          </div>
                        </div>

                        {isAnalyzing ? (
                          <div className="relative z-10 py-2 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 text-emerald-600 dark:text-emerald-300 min-w-0">
                              <span
                                aria-hidden="true"
                                data-testid="agent-orbital-spinner-financier"
                                className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0"
                              />
                              <span
                                data-testid="agent-micro-step-financier"
                                className="font-mono text-xs font-medium tracking-tight truncate"
                              >
                                {AGENT_MICRO_STEPS.financier[thinkingStepIndex]}
                              </span>
                            </div>
                            <span
                              data-testid="agent-progress-pct-financier"
                              className="font-mono text-xs font-bold tabular-nums text-emerald-600 dark:text-emerald-300 shrink-0"
                            >
                              {thinkingProgressPct}%
                            </span>
                          </div>
                        ) : boardResults ? (
                        <>
                          {/* Deterministic Math Engine Metrics Box */}
                          <div
                            data-testid="deterministic-math-metrics-box"
                            className="rounded-xl p-3 bg-slate-900/[0.04] dark:bg-black/30 backdrop-blur-md border border-slate-200/70 dark:border-white/10 grid grid-cols-3 gap-3 transition-colors mt-1"
                          >
                            <div className="flex flex-col gap-0.5">
                              <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-white/50">
                                {t.agents.adjustedCapex}
                              </span>
                              <span
                                data-testid="metric-adjusted-capex"
                                className="text-base font-semibold tabular-nums text-slate-900 dark:text-white"
                              >
                                {stressTestedFinancials
                                  ? stressTestedFinancials.formattedAdjustedCapex
                                  : activeFinancialMetrics
                                    ? activeFinancialMetrics.formattedAdjustedCapex ??
                                      formatPolicyCurrency(
                                        activeFinancialMetrics.adjustedCapex,
                                        baseCurrency
                                      )
                                    : "—"}
                              </span>
                            </div>
                            <div className="flex flex-col gap-0.5 border-l border-slate-200/70 dark:border-white/10 pl-3">
                              <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-white/50">
                                {t.agents.riskAdjustedRoi}
                              </span>
                              <span
                                data-testid="metric-risk-adjusted-roi"
                                className={cn(
                                  "text-base font-semibold tabular-nums transition-colors",
                                  stressTestedFinancials?.roiBreached
                                    ? "text-rose-600 dark:text-rose-400"
                                    : "text-slate-900 dark:text-white"
                                )}
                              >
                                {stressTestedFinancials
                                  ? `${stressTestedFinancials.riskAdjustedRoi > 0 ? "+" : ""}${stressTestedFinancials.riskAdjustedRoi.toFixed(1)}%`
                                  : activeFinancialMetrics
                                    ? `${activeFinancialMetrics.riskAdjustedRoi > 0 ? "+" : ""}${activeFinancialMetrics.riskAdjustedRoi.toFixed(1)}%`
                                    : "—"}
                              </span>
                            </div>
                            <div className="flex flex-col gap-0.5 border-l border-slate-200/70 dark:border-white/10 pl-3">
                              <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-white/50">
                                {t.agents.paybackPeriod}
                              </span>
                              <span
                                data-testid="metric-payback-period"
                                className={cn(
                                  "text-base font-semibold tabular-nums transition-colors",
                                  stressTestedFinancials?.paybackBreached
                                    ? "text-rose-600 dark:text-rose-400"
                                    : "text-slate-900 dark:text-white"
                                )}
                              >
                                {stressTestedFinancials
                                  ? `${stressTestedFinancials.paybackPeriodMonths.toFixed(1)} mos`
                                  : activeFinancialMetrics
                                    ? `${activeFinancialMetrics.paybackPeriodMonths.toFixed(1)} mos`
                                    : "—"}
                              </span>
                            </div>
                          </div>

                          {/* Phase 6: Interactive Live Stress-Test ("What-If") Sub-Panel */}
                          <div
                            data-testid="live-stress-test-panel"
                            className="rounded-xl p-3 bg-slate-900/[0.03] dark:bg-black/20 backdrop-blur-md border border-slate-200/70 dark:border-white/10 flex flex-col gap-2.5 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold tracking-tight text-slate-900 dark:text-white">
                                Live Stress-Test (What-If)
                              </span>
                              {(stressDelayMonths > 0 ||
                                stressCostOverrunPct > 0) && (
                                <button
                                  type="button"
                                  data-testid="stress-test-reset-button"
                                  onClick={() => {
                                    setStressDelayMonths(0);
                                    setStressCostOverrunPct(0);
                                  }}
                                  className="text-[10px] font-medium text-slate-500 dark:text-white/60 hover:text-slate-900 dark:hover:text-white underline cursor-pointer"
                                >
                                  Reset
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {/* Slider A: Implementation Delay (Time-to-Value) (0 to +6 months) */}
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center justify-between text-[11px]">
                                  <label
                                    htmlFor="stress-slider-delay"
                                    className="font-medium text-slate-700 dark:text-white/75"
                                  >
                                    Implementation Delay (Time-to-Value)
                                  </label>
                                  <span
                                    data-testid="stress-delay-value"
                                    className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white"
                                  >
                                    +{stressDelayMonths} mos
                                  </span>
                                </div>
                                <input
                                  id="stress-slider-delay"
                                  data-testid="stress-slider-delay"
                                  aria-label="Implementation Delay (Time-to-Value)"
                                  type="range"
                                  min={0}
                                  max={6}
                                  step={1}
                                  value={stressDelayMonths}
                                  onChange={(e) =>
                                    setStressDelayMonths(Number(e.target.value))
                                  }
                                  className="w-full h-1.5 rounded-lg appearance-none bg-slate-300/80 dark:bg-white/15 accent-slate-900 dark:accent-white cursor-pointer"
                                />
                                <div className="flex justify-between text-[9px] font-mono text-slate-400 dark:text-white/40">
                                  <span>0 mos</span>
                                  <span>+6 months</span>
                                </div>
                              </div>

                              {/* Slider B: Scope Creep / Extra Work (0% to +30%) */}
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center justify-between text-[11px]">
                                  <label
                                    htmlFor="stress-slider-overrun"
                                    className="font-medium text-slate-700 dark:text-white/75"
                                  >
                                    Scope Creep / Extra Work
                                  </label>
                                  <span
                                    data-testid="stress-overrun-value"
                                    className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white"
                                  >
                                    +{stressCostOverrunPct}%
                                  </span>
                                </div>
                                <input
                                  id="stress-slider-overrun"
                                  data-testid="stress-slider-overrun"
                                  aria-label="Scope Creep / Extra Work"
                                  type="range"
                                  min={0}
                                  max={30}
                                  step={1}
                                  value={stressCostOverrunPct}
                                  onChange={(e) =>
                                    setStressCostOverrunPct(Number(e.target.value))
                                  }
                                  className="w-full h-1.5 rounded-lg appearance-none bg-slate-300/80 dark:bg-white/15 accent-slate-900 dark:accent-white cursor-pointer"
                                />
                                <div className="flex justify-between text-[9px] font-mono text-slate-400 dark:text-white/40">
                                  <span>0%</span>
                                  <span>+30%</span>
                                </div>
                              </div>
                            </div>

                            {stressTestedFinancials?.isBreached && (
                              <div
                                role="alert"
                                data-testid="stress-test-breach-alert"
                                className="rounded-lg px-2.5 py-1.5 bg-rose-500/15 dark:bg-rose-500/20 border border-rose-500/40 dark:border-rose-400/40 flex items-center gap-2 text-[11px] font-semibold text-rose-800 dark:text-rose-200"
                              >
                                <AlertTriangle
                                  strokeWidth={2}
                                  className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400 shrink-0"
                                />
                                <span>
                                  Threshold Breach: ROI &lt; 15% or Payback &gt; 18m
                                </span>
                              </div>
                            )}
                          </div>
                        </>
                      ) : (
                        <p className="text-sm font-medium text-slate-600 dark:text-white/75 leading-relaxed mt-1">
                          {t.agents.financierDesc}
                        </p>
                      )}
                      </div>
                    </div>

                    {/* Dynamic Custom Active Board Agents */}
                    {activeAgents
                      .filter((agent) => agent.iconKey === "custom")
                      .map((customAgent) => {
                        const customThread = boardResults?.agentThreads?.find(
                          (thread) =>
                            thread.id === customAgent.id ||
                            thread.name === customAgent.name
                        );
                        const customTakeaway = (
                          customThread?.highlightValue ||
                          customThread?.keyMetricValue ||
                          ""
                        ).trim();

                        return (
                          <div
                            key={customAgent.id}
                            className="bg-white/80 hover:bg-white/95 dark:bg-neutral-950/55 dark:hover:bg-neutral-950/75 border border-slate-200/70 dark:border-white/[0.08] rounded-2xl p-4 flex flex-col gap-2 transition-all duration-200 shadow-sm dark:shadow-lg"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <h3 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">
                                  {customAgent.name}
                                </h3>
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-slate-900/[0.04] dark:bg-white/5 text-slate-500 dark:text-white/55 border border-slate-300/60 dark:border-white/10">
                                  {customAgent.role}
                                </span>
                              </div>
                            </div>
                            {customThread ? (
                              <div className="flex flex-col flex-1 gap-2">
                                <p className="text-base font-medium leading-relaxed text-slate-800 dark:text-white/90 my-2">
                                  {stripPolicyCodes(
                                    localizeCurrencyText(
                                      customTakeaway ||
                                        getFirstSentence(customThread.analysis),
                                      baseCurrency
                                    )
                                  )}
                                </p>
                                {expandedReasoning[customAgent.id] && (
                                  <p className="text-sm font-medium text-slate-600 dark:text-white/75 leading-relaxed pt-2 border-t border-slate-200/70 dark:border-white/[0.08]">
                                    {stripPolicyCodes(
                                      localizeCurrencyText(
                                        customThread.analysis,
                                        baseCurrency
                                      )
                                    )}
                                  </p>
                                )}
                                <button
                                  type="button"
                                  aria-expanded={Boolean(
                                    expandedReasoning[customAgent.id]
                                  )}
                                  onClick={() =>
                                    setExpandedReasoning((prev) => ({
                                      ...prev,
                                      [customAgent.id]: !prev[customAgent.id],
                                    }))
                                  }
                                  className="text-xs font-medium text-slate-400 hover:text-white transition cursor-pointer mt-auto self-start"
                                >
                                  Read full reasoning ▾
                                </button>
                              </div>
                            ) : (
                              <p className="text-sm font-medium text-slate-600 dark:text-white/75 leading-relaxed mt-1">
                                {customAgent.directive}
                              </p>
                            )}
                          </div>
                        );
                      })}
                  </div>

                  {/* 3. The Verdict Card (Calm Neutral Glass Interior + Subtle 1px 4-Color Border) */}
                  {boardResults && (
                    <div
                      data-testid="agent-laser-beam-verdict"
                      data-transition-from="opacity-0 translate-y-6 scale-95 blur-sm"
                      style={
                        isAnalyzing
                          ? ({
                              "--agent-color": "#06b6d4",
                              "--agent-glow": "rgba(6,182,212,0.05)",
                            } as React.CSSProperties)
                          : undefined
                      }
                      className={[
                        "p-px rounded-2xl transition-all duration-500 delay-[350ms] starting:opacity-0 starting:translate-y-6 starting:scale-95 starting:blur-sm bg-gradient-to-r from-rose-500/25 via-purple-500/20 via-cyan-500/20 to-emerald-500/25 bg-[linear-gradient(90deg,rgba(244,63,94,0.25),rgba(168,85,247,0.2),rgba(6,182,212,0.2),rgba(16,185,129,0.25))]",
                        isAnalyzing
                          ? "shadow-[0_0_24px_-4px_rgba(6,182,212,0.05)]"
                          : "shadow-sm dark:shadow-lg",
                        isVerdictEntered
                          ? "opacity-100 translate-y-0 scale-100 blur-0"
                          : "opacity-0 translate-y-6 scale-95 blur-sm",
                      ].join(" ")}
                    >
                      <div
                        data-testid="glass-column-verdict"
                        data-loading={isAnalyzing ? "true" : "false"}
                        style={
                          isAnalyzing
                            ? ({
                                "--agent-color": "#06b6d4",
                                "--agent-glow": "rgba(6,182,212,0.05)",
                              } as React.CSSProperties)
                            : undefined
                        }
                        className={cn(
                          "relative overflow-hidden bg-white/85 dark:bg-neutral-950/80 backdrop-blur-2xl border rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5 transition-all duration-500 delay-[350ms] shadow-sm dark:shadow-lg",
                          isVerdictEntered
                            ? "opacity-100 translate-y-0 scale-100 blur-0"
                            : "opacity-0 translate-y-6 scale-95 blur-sm",
                          isAnalyzing
                            ? "border-transparent"
                            : effectiveVerdict &&
                                (effectiveVerdict.decision === LEGAL_VETO_STATUS ||
                                  Boolean(verdictJustificationParts?.vetoNotice))
                              ? "border-rose-500/30 dark:border-rose-400/30"
                              : effectiveVerdict
                                ? "border-cyan-500/25 dark:border-cyan-400/25"
                                : "border-slate-200/70 dark:border-white/[0.08]"
                        )}
                      >
                        {isAnalyzing && (
                          <>
                            <div
                              aria-hidden="true"
                              data-testid="agent-perimeter-glow-verdict"
                              className="agent-perimeter-glow agent-perimeter-glow--fusion opacity-5"
                            />
                            <div
                              aria-hidden="true"
                              data-testid="agent-aurora-mesh-verdict"
                              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(6,182,212,0.05),transparent_70%)] animate-pulse"
                            />
                            <div
                              aria-hidden="true"
                              data-testid="agent-liquid-shimmer-verdict"
                              className="pointer-events-none absolute inset-0 bg-[linear-gradient(110deg,rgba(244,63,94,0.05)_15%,rgba(168,85,247,0.05)_40%,rgba(6,182,212,0.05)_65%,rgba(16,185,129,0.05)_90%)] bg-[length:200%_100%] animate-[shimmer_3s_ease-in-out_infinite]"
                            />
                          </>
                        )}
                        <div className="relative z-10 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <h3
                              className={cn(
                                "text-base font-semibold tracking-tight",
                                !isAnalyzing &&
                                  effectiveVerdict &&
                                  (effectiveVerdict.decision ===
                                    LEGAL_VETO_STATUS ||
                                    Boolean(verdictJustificationParts?.vetoNotice))
                                  ? "text-rose-600 dark:text-rose-400"
                                  : "text-slate-900 dark:text-white"
                              )}
                            >
                              {t.verdict.title}
                            </h3>
                            {(isAnalyzing || Boolean(boardResults)) && (
                              <span
                                data-testid="agent-tier-tag-verdict"
                                className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider uppercase bg-gradient-to-r from-rose-500/15 via-cyan-500/15 to-emerald-500/15 text-slate-800 dark:text-white border border-white/20"
                              >
                                {resolveAgentTierTag(
                                  llmRouting,
                                  "moderator",
                                  getSeatExecutedTier("moderator")
                                )}
                              </span>
                            )}
                          </div>
                          {effectiveVerdict && !isAnalyzing && (
                            <span
                              data-testid="verdict-decision-badge"
                              className={cn(
                                "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wider border",
                                getDecisionBadgeClasses(effectiveVerdict.decision)
                              )}
                            >
                              {effectiveVerdict.decision}
                            </span>
                          )}
                        </div>

                        {isAnalyzing ? (
                          <div className="relative z-10 py-2 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 text-cyan-600 dark:text-cyan-300 min-w-0">
                              <span
                                aria-hidden="true"
                                data-testid="agent-orbital-spinner-verdict"
                                className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0"
                              />
                              <span
                                data-testid="agent-micro-step-verdict"
                                className="font-mono text-xs font-medium tracking-tight truncate"
                              >
                                {AGENT_MICRO_STEPS.verdict[thinkingStepIndex]}
                              </span>
                            </div>
                            <span
                              data-testid="agent-progress-pct-verdict"
                              className="font-mono text-xs font-bold tabular-nums text-cyan-600 dark:text-cyan-300 shrink-0"
                            >
                              {thinkingProgressPct}%
                            </span>
                          </div>
                        ) : effectiveVerdict ? (
                          <>
                            {/* Quantified Risk & Success Probability Bars */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-3 border-y border-slate-200/70 dark:border-white/[0.08]">
                              <div className="flex flex-col gap-1.5">
                                <div className="flex items-baseline justify-between">
                                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-white/55">
                                    {t.verdict.riskScore}
                                  </span>
                                  <span className="text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                                    {effectiveVerdict.riskScore}%
                                  </span>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-slate-900/[0.06] dark:bg-black/30 backdrop-blur-md border border-slate-200/70 dark:border-white/[0.08] overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-rose-500/75 to-purple-500/75 transition-all duration-500"
                                    style={{
                                      width: `${effectiveVerdict.riskScore}%`,
                                    }}
                                  />
                                </div>
                              </div>

                              <div className="flex flex-col gap-1.5">
                                <div className="flex items-baseline justify-between">
                                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-white/55">
                                    {t.verdict.successProbability}
                                  </span>
                                  <span className="text-lg font-semibold tabular-nums text-cyan-600 dark:text-cyan-300">
                                    {effectiveVerdict.successProbability}%
                                  </span>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-slate-900/[0.06] dark:bg-black/30 backdrop-blur-md border border-slate-200/70 dark:border-white/[0.08] overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all duration-500"
                                    style={{
                                      width: `${effectiveVerdict.successProbability}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Executive 2-Sentence Summary (stripped of any raw VETO MATRIX or [POL-*] codes) */}
                            <p
                              data-testid="verdict-justification-text"
                              className="max-w-4xl text-base font-medium leading-relaxed text-slate-800 dark:text-white/90"
                            >
                              {formatVerdictSummary(
                                localizeCurrencyText(
                                  verdictJustificationParts?.cleanJustification ??
                                    effectiveVerdict.justification,
                                  baseCurrency
                                )
                              )}
                            </p>

                            <button
                              type="button"
                              data-testid="toggle-verdict-synthesis"
                              onClick={() =>
                                setIsVerdictSynthesisExpanded((prev) => !prev)
                              }
                              className="self-start text-xs font-medium text-slate-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
                            >
                              {isVerdictSynthesisExpanded
                                ? "Hide Full Synthesis ▴"
                                : "+ Read Full Synthesis"}
                            </button>

                            {isVerdictSynthesisExpanded && (
                              <div
                                data-testid="verdict-full-synthesis"
                                className="text-xs font-normal leading-relaxed text-slate-600 dark:text-white/70 pt-2 border-t border-slate-200/50 dark:border-white/[0.06] flex flex-col gap-1.5"
                              >
                                <p>
                                  {stripPolicyCodes(
                                    localizeCurrencyText(
                                      verdictJustificationParts?.cleanJustification ??
                                        effectiveVerdict.justification,
                                      baseCurrency
                                    )
                                  )}
                                </p>
                                {effectiveVerdict.criticalCondition && (
                                  <p className="text-slate-500 dark:text-white/60">
                                    {stripPolicyCodes(
                                      localizeCurrencyText(
                                        effectiveVerdict.criticalCondition,
                                        baseCurrency
                                      )
                                    )}
                                  </p>
                                )}
                              </div>
                            )}
                          </>
                        ) : (
                          <p className="text-sm font-medium text-slate-600 dark:text-white/75 leading-relaxed mt-1">
                            {t.verdict.emptyState}
                          </p>
                        )}

                        {/* CRM & Jira Integrations (Rendered Strictly After Verdict Generation) */}
                        {effectiveVerdict &&
                          (salesforceCrmSync ||
                            jiraIssueExport ||
                            integrationToast) && (
                            <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.08] flex flex-col gap-3">
                              {(salesforceCrmSync || jiraIssueExport) && (
                                <div className="flex flex-wrap items-center justify-end gap-2.5">
                                  {salesforceCrmSync && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleExportToPipeline("Salesforce")
                                      }
                                      disabled={syncingSystems.Salesforce}
                                      data-testid="export-salesforce-button"
                                      className={cn(
                                        "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer disabled:opacity-70",
                                        isVerdictBlocked
                                          ? "bg-amber-500/10 dark:bg-amber-500/15 hover:bg-amber-500/20 dark:hover:bg-amber-500/25 border border-amber-500/40 dark:border-amber-400/40 text-amber-800 dark:text-amber-200"
                                          : "bg-slate-900/[0.05] dark:bg-black/30 hover:bg-slate-900/[0.08] dark:hover:bg-white/10 border border-slate-300/60 dark:border-white/15 text-slate-900 dark:text-white"
                                      )}
                                    >
                                      {syncingSystems.Salesforce && (
                                        <Loader2
                                          strokeWidth={2}
                                          className="h-3.5 w-3.5 animate-spin text-emerald-600 dark:text-emerald-400 shrink-0"
                                        />
                                      )}
                                      <span>
                                        {isVerdictBlocked
                                          ? t.verdict.logVetoSalesforce
                                          : t.verdict.exportSalesforce}
                                      </span>
                                    </button>
                                  )}

                                  {jiraIssueExport && (
                                    <button
                                      type="button"
                                      onClick={() => handleExportToPipeline("Jira")}
                                      disabled={syncingSystems.Jira}
                                      data-testid="export-jira-button"
                                      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium bg-slate-900/[0.05] dark:bg-black/30 hover:bg-slate-900/[0.08] dark:hover:bg-white/10 border border-slate-300/60 dark:border-white/15 text-slate-900 dark:text-white transition-all cursor-pointer disabled:opacity-70"
                                    >
                                      {syncingSystems.Jira && (
                                        <Loader2
                                          strokeWidth={2}
                                          className="h-3.5 w-3.5 animate-spin text-emerald-600 dark:text-emerald-400 shrink-0"
                                        />
                                      )}
                                      <span>{t.verdict.exportJira}</span>
                                    </button>
                                  )}
                                </div>
                              )}

                              {integrationToast && (
                                <div
                                  role="status"
                                  aria-live="polite"
                                  data-testid="integration-sync-toast"
                                  className="rounded-xl px-4 py-2.5 bg-emerald-500/15 dark:bg-emerald-500/20 backdrop-blur-2xl border border-emerald-500/40 dark:border-emerald-400/40 shadow-[0_8px_24px_rgba(16,185,129,0.16)] flex items-center justify-between gap-3 text-xs font-medium text-emerald-900 dark:text-emerald-200 transition-all duration-200"
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="h-4 w-4 rounded-full bg-emerald-500/25 border border-emerald-500/50 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0">
                                      <Check strokeWidth={2.25} className="h-2.5 w-2.5" />
                                    </span>
                                    <span>{integrationToast}</span>
                                  </div>
                                  <button
                                    type="button"
                                    aria-label="Dismiss integration notification"
                                    onClick={() => setIntegrationToast(null)}
                                    className="text-emerald-800/80 dark:text-emerald-200/80 hover:text-emerald-950 dark:hover:text-white cursor-pointer"
                                  >
                                    <X strokeWidth={1.75} className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                      </div>
                    </div>
                  )}

                  {/* 4. Path to Green Card */}
                  {pathToGreenRemediation && (
                    <div
                      data-testid="path-to-green-panel"
                      data-transition-from="opacity-0 translate-y-6 scale-95 blur-sm"
                      className={cn(
                        "bg-white/80 hover:bg-white/95 border border-slate-200/70 dark:bg-neutral-950/55 dark:hover:bg-neutral-950/75 dark:border dark:border-white/[0.08] rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5 transition-all duration-500 delay-[350ms] starting:opacity-0 starting:translate-y-6 starting:scale-95 starting:blur-sm shadow-sm dark:shadow-lg",
                        isVerdictEntered
                          ? "opacity-100 translate-y-0 scale-100 blur-0"
                          : "opacity-0 translate-y-6 scale-95 blur-sm"
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h3
                          data-testid="path-to-green-title"
                          className="text-xs font-semibold text-slate-900 dark:text-white tracking-tight"
                        >
                          Path to Green
                        </h3>

                        <button
                          type="button"
                          onClick={handleCopyRedlineEmail}
                          data-testid="copy-path-to-green-email-button"
                          className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white text-neutral-950 hover:bg-neutral-100 dark:bg-white dark:text-neutral-950 border border-slate-200/80 shadow-sm transition-all cursor-pointer shrink-0"
                        >
                          <Copy strokeWidth={1.85} className="h-3.5 w-3.5 shrink-0" />
                          <span>Copy Redline Email</span>
                        </button>
                      </div>

                      <div
                        data-testid="path-to-green-counter-proposals"
                        className="grid grid-cols-1 md:grid-cols-3 gap-3"
                      >
                        {pathToGreenRemediation.steps.map((proposal, idx) => (
                          <div
                            key={idx}
                            data-testid={`path-to-green-proposal-${idx + 1}`}
                            className="rounded-xl p-3.5 bg-slate-900/[0.03] dark:bg-white/[0.03] backdrop-blur-md border border-slate-200/70 dark:border-white/[0.08] flex flex-col gap-2"
                          >
                            <span
                              data-testid={`path-to-green-step-badge-${idx + 1}`}
                              className="inline-flex items-center self-start px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30"
                            >
                              {`Step ${idx + 1}`}
                            </span>
                            <p className="text-xs font-medium text-slate-700 dark:text-white/85 leading-relaxed">
                              {formatShortPathToGreenAction(proposal)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Live FinOps Developer Telemetry Footer (Rendered when Developer Telemetry is enabled and an evaluation result is present) */}
                  {enableDeveloperTelemetry && liveFinOpsTelemetry && (
                    <div
                      data-testid="developer-telemetry-footer"
                      className="rounded-xl px-4 py-2 bg-slate-900/[0.04] dark:bg-black/35 border border-slate-200/70 dark:border-white/[0.08] font-mono text-[11px] text-slate-600 dark:text-white/60 tracking-tight text-center"
                    >
                      {liveFinOpsTelemetry.formattedTelemetryFooter}
                    </div>
                  )}
                </div>
              )}
              </>
            ) : activeTab === "Past Decisions" ? (
              <PastDecisionsView
                savedAnalyses={savedAnalyses}
                onSavedAnalysesChange={setSavedAnalyses}
              />
            ) : activeTab === "Knowledge Base" ? (
              <KnowledgeBaseView
                documents={knowledgeDocuments}
                onDocumentsChange={setKnowledgeDocuments}
                companyDna={companyDna}
                onCompanyDnaChange={setCompanyDna}
                maxCapexLimit={maxCapexLimit}
                onMaxCapexLimitChange={setMaxCapexLimit}
              />
            ) : activeTab === "Agent Roster" ? (
              <AgentRosterView
                agents={boardAgents}
                onAgentsChange={setBoardAgents}
              />
            ) : activeTab === "Analytics" ? (
              <AnalyticsView />
            ) : activeTab === "Workspace Settings" ? (
              /* In-App Workspace Settings View (4-Card Enterprise SaaS Grid) */
              <div
                data-testid="workspace-settings-panel"
                className="flex flex-col gap-5 w-full"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Card 1: Operational & Financial Baselines */}
                  <section className="bg-[#f8f8f7] border border-black/[0.08] shadow-sm dark:bg-white/[0.04] dark:border dark:border-white/[0.07] rounded-[18px] p-5 backdrop-blur-md flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                        Operational &amp; Financial Baselines
                      </h2>
                      <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                        TS Engine Inputs
                      </span>
                    </div>

                    {/* Default Engineering Rate (USD/hr) */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="setting-engineering-rate"
                          className="text-sm font-semibold text-slate-900 dark:text-white"
                        >
                          Default Engineering Rate (USD/hr)
                        </label>
                        <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
                          ${draftEngineeringRate}/hr
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-white/70">
                        Baseline hourly engineering cost used by the Budget &amp; Effort Estimator.
                      </p>
                      <div className="relative mt-1">
                        <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm font-mono font-semibold text-slate-500 dark:text-white/50">
                          $
                        </span>
                        <input
                          id="setting-engineering-rate"
                          type="number"
                          min={20}
                          max={500}
                          step={5}
                          value={draftEngineeringRate}
                          onChange={(event) =>
                            setDraftEngineeringRate(
                              Math.max(0, Number(event.target.value) || 0)
                            )
                          }
                          className="w-full rounded-xl pl-8 pr-16 py-2 text-sm font-mono font-semibold bg-white/70 dark:bg-black/30 backdrop-blur-md border border-slate-300/70 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-white/30 transition-colors"
                        />
                        <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-mono text-slate-500 dark:text-white/45">
                          USD/hr
                        </span>
                      </div>
                    </div>

                    {/* Minimum Acceptable Margin (%) */}
                    <div className="flex flex-col gap-1 pt-2 border-t border-slate-200/60 dark:border-white/[0.07]">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="setting-min-margin"
                          className="text-sm font-semibold text-slate-900 dark:text-white"
                        >
                          Minimum Acceptable Margin (%)
                        </label>
                        <span className="font-mono text-xs font-semibold tabular-nums text-slate-800 dark:text-white/90">
                          {draftMinMarginPct}%
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-white/70">
                        Threshold to trigger auto-warnings when client scopes erode profitability.
                      </p>
                      <div className="flex items-center gap-3 mt-1">
                        <input
                          id="setting-min-margin"
                          type="range"
                          min={5}
                          max={60}
                          step={1}
                          value={draftMinMarginPct}
                          onChange={(event) =>
                            setDraftMinMarginPct(Number(event.target.value))
                          }
                          className="w-full h-1.5 bg-slate-300/80 dark:bg-white/15 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                        />
                        <input
                          type="number"
                          aria-label="Minimum Acceptable Margin Percentage"
                          min={0}
                          max={95}
                          value={draftMinMarginPct}
                          onChange={(event) =>
                            setDraftMinMarginPct(
                              Math.min(95, Math.max(0, Number(event.target.value) || 0))
                            )
                          }
                          className="w-16 rounded-lg px-2 py-1 text-xs font-mono font-semibold text-center bg-white/70 dark:bg-black/30 border border-slate-300/70 dark:border-white/10 text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Default Scope Creep Buffer (%) */}
                    <div className="flex flex-col gap-1 pt-2 border-t border-slate-200/60 dark:border-white/[0.07]">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="setting-scope-creep-buffer"
                          className="text-sm font-semibold text-slate-900 dark:text-white"
                        >
                          Default Scope Creep Buffer (%)
                        </label>
                        <span className="font-mono text-xs font-semibold tabular-nums text-amber-600 dark:text-amber-300">
                          +{draftScopeCreepBufferPct}%
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-white/70">
                        Contingency overhead automatically added during effort stress-testing.
                      </p>
                      <div className="flex items-center gap-3 mt-1">
                        <input
                          id="setting-scope-creep-buffer"
                          type="range"
                          min={0}
                          max={50}
                          step={5}
                          value={draftScopeCreepBufferPct}
                          onChange={(event) =>
                            setDraftScopeCreepBufferPct(Number(event.target.value))
                          }
                          className="w-full h-1.5 bg-slate-300/80 dark:bg-white/15 rounded-lg appearance-none cursor-pointer accent-amber-500"
                        />
                        <input
                          type="number"
                          aria-label="Default Scope Creep Buffer Percentage"
                          min={0}
                          max={100}
                          value={draftScopeCreepBufferPct}
                          onChange={(event) =>
                            setDraftScopeCreepBufferPct(
                              Math.min(100, Math.max(0, Number(event.target.value) || 0))
                            )
                          }
                          className="w-16 rounded-lg px-2 py-1 text-xs font-mono font-semibold text-center bg-white/70 dark:bg-black/30 border border-slate-300/70 dark:border-white/10 text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Regional & Currency Baselines (Preserved for Workspace Localization) */}
                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/60 dark:border-white/[0.07]">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="setting-system-language"
                          className="text-xs font-semibold text-slate-900 dark:text-white"
                        >
                          {t.settings.systemLanguageLabel}
                        </label>
                        <select
                          id="setting-system-language"
                          value={draftSystemLanguage}
                          onChange={(event) =>
                            setDraftSystemLanguage(
                              event.target.value as SystemLanguage
                            )
                          }
                          className="w-full rounded-xl px-3 py-2 text-xs font-medium bg-white/70 dark:bg-black/30 backdrop-blur-md border border-slate-300/70 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-white/30 transition-colors cursor-pointer"
                        >
                          <option value="English" className="bg-white dark:bg-zinc-900">
                            English
                          </option>
                          <option value="Polish" className="bg-white dark:bg-zinc-900">
                            Polish
                          </option>
                          <option value="German" className="bg-white dark:bg-zinc-900">
                            German
                          </option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="setting-base-currency"
                          className="text-xs font-semibold text-slate-900 dark:text-white"
                        >
                          {t.settings.baseCurrencyLabel}
                        </label>
                        <select
                          id="setting-base-currency"
                          value={draftBaseCurrency}
                          onChange={(event) =>
                            setDraftBaseCurrency(event.target.value as BaseCurrency)
                          }
                          className="w-full rounded-xl px-3 py-2 text-xs font-medium bg-white/70 dark:bg-black/30 backdrop-blur-md border border-slate-300/70 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-white/30 transition-colors cursor-pointer"
                        >
                          <option value="USD" className="bg-white dark:bg-zinc-900">
                            USD
                          </option>
                          <option value="EUR" className="bg-white dark:bg-zinc-900">
                            EUR
                          </option>
                          <option value="PLN" className="bg-white dark:bg-zinc-900">
                            PLN
                          </option>
                        </select>
                      </div>
                    </div>
                  </section>

                  {/* Card 2: Security & AI Guardrails */}
                  <section className="bg-[#f8f8f7] border border-black/[0.08] shadow-sm dark:bg-white/[0.04] dark:border dark:border-white/[0.07] rounded-[18px] p-5 backdrop-blur-md flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                        Security &amp; AI Guardrails
                      </h2>
                      <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20">
                        Risk Gate Policy
                      </span>
                    </div>

                    {/* Auto-Mask PII & Client Names Toggle */}
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          Auto-Mask PII &amp; Client Names
                        </span>
                        <span className="text-xs text-slate-600 dark:text-white/70">
                          Sanitizes briefs before Vertex AI API calls
                        </span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={draftAutoMaskPii}
                        aria-label="Auto-Mask PII & Client Names"
                        onClick={() => setDraftAutoMaskPii((prev) => !prev)}
                        className={cn(
                          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-200 ease-in-out",
                          draftAutoMaskPii
                            ? "bg-emerald-500/85 border-emerald-400/50"
                            : "bg-slate-300/70 dark:bg-white/10 border-slate-300 dark:border-white/15"
                        )}
                      >
                        <span
                          className={cn(
                            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out",
                            draftAutoMaskPii ? "translate-x-5" : "translate-x-0"
                          )}
                        />
                      </button>
                    </div>

                    {/* Legal Veto Sensitivity Dropdown */}
                    <div className="flex flex-col gap-1.5 pt-2 border-t border-slate-200/60 dark:border-white/[0.07]">
                      <label
                        htmlFor="setting-legal-veto-sensitivity"
                        className="text-sm font-semibold text-slate-900 dark:text-white"
                      >
                        Legal Veto Sensitivity
                      </label>
                      <p className="text-xs text-slate-600 dark:text-white/70">
                        Controls how aggressively the Security &amp; AI Risk Gate blocks non-compliant scopes.
                      </p>
                      <select
                        id="setting-legal-veto-sensitivity"
                        value={draftLegalVetoSensitivity}
                        onChange={(event) =>
                          setDraftLegalVetoSensitivity(
                            event.target.value as LegalVetoSensitivity
                          )
                        }
                        className="mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm font-medium bg-white/70 dark:bg-black/30 backdrop-blur-md border border-slate-300/70 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-white/30 transition-colors cursor-pointer"
                      >
                        <option value="Lenient" className="bg-white dark:bg-zinc-900">
                          Lenient (Advisory Warnings Only)
                        </option>
                        <option value="Standard" className="bg-white dark:bg-zinc-900">
                          Standard (Block High-Severity Breaches)
                        </option>
                        <option value="Strict" className="bg-white dark:bg-zinc-900">
                          Strict (Zero-Tolerance GDPR &amp; Hallucination Gate)
                        </option>
                      </select>
                    </div>

                    {/* Default LLM Routing Mode Dropdown */}
                    <div className="flex flex-col gap-1.5 pt-2 border-t border-slate-200/60 dark:border-white/[0.07]">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="setting-llm-routing"
                          className="text-sm font-semibold text-slate-900 dark:text-white"
                        >
                          Default LLM Routing Mode
                        </label>
                        <span
                          data-testid="settings-target-latency"
                          className="font-mono text-xs font-semibold tabular-nums text-slate-700 dark:text-white/80"
                        >
                          ~{MODEL_TELEMETRY_PROFILES[draftLlmRouting]?.formattedLatency}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-white/70">
                        {t.settings.llmRoutingDesc}
                      </p>
                      <select
                        id="setting-llm-routing"
                        value={resolveRoutingModeOption(draftLlmRouting).id}
                        onChange={(event) =>
                          setDraftLlmRouting(event.target.value as LlmRoutingModel)
                        }
                        className="mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm font-medium bg-white/70 dark:bg-black/30 backdrop-blur-md border border-slate-300/70 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-white/30 transition-colors cursor-pointer"
                      >
                        {INTELLIGENT_ROUTING_MODES.map((modeOption) => (
                          <option
                            key={modeOption.id}
                            value={modeOption.id}
                            className="bg-white dark:bg-zinc-900"
                          >
                            {modeOption.shortLabel} ({modeOption.badgeText})
                          </option>
                        ))}
                      </select>
                    </div>
                  </section>

                  {/* Card 3: Ecosystem Integrations */}
                  <section className="bg-[#f8f8f7] border border-black/[0.08] shadow-sm dark:bg-white/[0.04] dark:border dark:border-white/[0.07] rounded-[18px] p-5 backdrop-blur-md flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                        Ecosystem Integrations
                      </h2>
                      <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20">
                        Webhooks &amp; Sync
                      </span>
                    </div>

                    {/* Jira Issue Export Toggle */}
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-slate-900 dark:text-white">
                          {t.settings.jiraLabel}
                        </span>
                        <span className="text-xs text-slate-600 dark:text-white/70">
                          {t.settings.jiraDesc}
                        </span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={draftJiraIssueExport}
                        aria-label="Jira Issue Export"
                        onClick={() => setDraftJiraIssueExport((prev) => !prev)}
                        className={cn(
                          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-200 ease-in-out",
                          draftJiraIssueExport
                            ? "bg-emerald-500/85 border-emerald-400/50"
                            : "bg-slate-300/70 dark:bg-white/10 border-slate-300 dark:border-white/15"
                        )}
                      >
                        <span
                          className={cn(
                            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out",
                            draftJiraIssueExport ? "translate-x-5" : "translate-x-0"
                          )}
                        />
                      </button>
                    </div>

                    {/* Salesforce CRM Sync Toggle */}
                    <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-200/60 dark:border-white/[0.07]">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-slate-900 dark:text-white">
                          {t.settings.salesforceLabel}
                        </span>
                        <span className="text-xs text-slate-600 dark:text-white/70">
                          {t.settings.salesforceDesc}
                        </span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={draftSalesforceCrmSync}
                        aria-label="Salesforce CRM Sync"
                        onClick={() => setDraftSalesforceCrmSync((prev) => !prev)}
                        className={cn(
                          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-200 ease-in-out",
                          draftSalesforceCrmSync
                            ? "bg-emerald-500/85 border-emerald-400/50"
                            : "bg-slate-300/70 dark:bg-white/10 border-slate-300 dark:border-white/15"
                        )}
                      >
                        <span
                          className={cn(
                            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out",
                            draftSalesforceCrmSync ? "translate-x-5" : "translate-x-0"
                          )}
                        />
                      </button>
                    </div>

                    {/* Slack Auto-Alert on Project Veto Toggle */}
                    <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-200/60 dark:border-white/[0.07]">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-slate-900 dark:text-white">
                          Slack Auto-Alert on Project Veto
                        </span>
                        <span className="text-xs text-slate-600 dark:text-white/70">
                          Dispatches instant red-alert notifications to #ops-scope-triage when a Veto is triggered.
                        </span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={draftSlackAutoAlertOnVeto}
                        aria-label="Slack Auto-Alert on Project Veto"
                        onClick={() =>
                          setDraftSlackAutoAlertOnVeto((prev) => !prev)
                        }
                        className={cn(
                          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-200 ease-in-out",
                          draftSlackAutoAlertOnVeto
                            ? "bg-emerald-500/85 border-emerald-400/50"
                            : "bg-slate-300/70 dark:bg-white/10 border-slate-300 dark:border-white/15"
                        )}
                      >
                        <span
                          className={cn(
                            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out",
                            draftSlackAutoAlertOnVeto
                              ? "translate-x-5"
                              : "translate-x-0"
                          )}
                        />
                      </button>
                    </div>

                    {/* Confluence/Notion Knowledge Sync Toggle */}
                    <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-200/60 dark:border-white/[0.07]">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-slate-900 dark:text-white">
                          Confluence/Notion Knowledge Sync
                        </span>
                        <span className="text-xs text-slate-600 dark:text-white/70">
                          Continuously indexes architecture docs and SLA playbooks into the Knowledge Base.
                        </span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={draftConfluenceNotionSync}
                        aria-label="Confluence/Notion Knowledge Sync"
                        onClick={() =>
                          setDraftConfluenceNotionSync((prev) => !prev)
                        }
                        className={cn(
                          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-200 ease-in-out",
                          draftConfluenceNotionSync
                            ? "bg-emerald-500/85 border-emerald-400/50"
                            : "bg-slate-300/70 dark:bg-white/10 border-slate-300 dark:border-white/15"
                        )}
                      >
                        <span
                          className={cn(
                            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out",
                            draftConfluenceNotionSync
                              ? "translate-x-5"
                              : "translate-x-0"
                          )}
                        />
                      </button>
                    </div>
                  </section>

                  {/* Card 4: FinOps Controls */}
                  <section className="bg-[#f8f8f7] border border-black/[0.08] shadow-sm dark:bg-white/[0.04] dark:border dark:border-white/[0.07] rounded-[18px] p-5 backdrop-blur-md flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                        FinOps Controls
                      </h2>
                      <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-700 dark:text-violet-300 border border-violet-500/20">
                        Token Governance
                      </span>
                    </div>

                    {/* Monthly Token Budget Limit (USD) */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="setting-monthly-token-budget"
                          className="text-sm font-semibold text-slate-900 dark:text-white"
                        >
                          Monthly Token Budget Limit (USD)
                        </label>
                        <span className="font-mono text-xs font-semibold tabular-nums text-violet-700 dark:text-violet-300">
                          ${draftMonthlyTokenBudgetLimit.toLocaleString("en-US")}/mo
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-white/70">
                        Hard ceiling for monthly Vertex AI multi-agent inference spend across workspaces.
                      </p>
                      <div className="relative mt-1">
                        <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm font-mono font-semibold text-slate-500 dark:text-white/50">
                          $
                        </span>
                        <input
                          id="setting-monthly-token-budget"
                          type="number"
                          min={50}
                          max={100000}
                          step={50}
                          value={draftMonthlyTokenBudgetLimit}
                          onChange={(event) =>
                            setDraftMonthlyTokenBudgetLimit(
                              Math.max(0, Number(event.target.value) || 0)
                            )
                          }
                          className="w-full rounded-xl pl-8 pr-14 py-2 text-sm font-mono font-semibold bg-white/70 dark:bg-black/30 backdrop-blur-md border border-slate-300/70 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-white/30 transition-colors"
                        />
                        <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-mono text-slate-500 dark:text-white/45">
                          USD
                        </span>
                      </div>
                    </div>

                    {/* Enable Developer Telemetry Toggle */}
                    <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-200/60 dark:border-white/[0.07]">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-slate-900 dark:text-white">
                          {t.settings.enableTelemetryLabel}
                        </span>
                        <span className="text-xs text-slate-600 dark:text-white/70">
                          {t.settings.enableTelemetryDesc}
                        </span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={draftEnableDeveloperTelemetry}
                        aria-label="Enable Developer Telemetry"
                        onClick={() =>
                          setDraftEnableDeveloperTelemetry((prev) => !prev)
                        }
                        className={cn(
                          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-200 ease-in-out",
                          draftEnableDeveloperTelemetry
                            ? "bg-emerald-500/85 border-emerald-400/50"
                            : "bg-slate-300/70 dark:bg-white/10 border-slate-300 dark:border-white/15"
                        )}
                      >
                        <span
                          className={cn(
                            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out",
                            draftEnableDeveloperTelemetry
                              ? "translate-x-5"
                              : "translate-x-0"
                          )}
                        />
                      </button>
                    </div>

                    {/* Force 'Smart Triage' for Junior PMs Toggle */}
                    <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-200/60 dark:border-white/[0.07]">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-slate-900 dark:text-white">
                          Force &apos;Smart Triage&apos; for Junior PMs
                        </span>
                        <span className="text-xs text-slate-600 dark:text-white/70">
                          Restricts standard execution threads to 3.5 Flash-Lite swarm routing to prevent token overspend.
                        </span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={draftForceSmartTriageForJuniorPms}
                        aria-label="Force 'Smart Triage' for Junior PMs"
                        onClick={() =>
                          setDraftForceSmartTriageForJuniorPms((prev) => !prev)
                        }
                        className={cn(
                          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-200 ease-in-out",
                          draftForceSmartTriageForJuniorPms
                            ? "bg-emerald-500/85 border-emerald-400/50"
                            : "bg-slate-300/70 dark:bg-white/10 border-slate-300 dark:border-white/15"
                        )}
                      >
                        <span
                          className={cn(
                            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out",
                            draftForceSmartTriageForJuniorPms
                              ? "translate-x-5"
                              : "translate-x-0"
                          )}
                        />
                      </button>
                    </div>
                  </section>
                </div>

                {/* Bottom-Right Primary Apply Settings Button */}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleApplyWorkspaceSettings}
                    data-testid="apply-workspace-settings-button"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0a0a0a] hover:bg-[#222222] dark:bg-white dark:hover:bg-neutral-200 active:scale-[0.99] text-white dark:text-[#0a0a0a] text-sm font-medium px-6 py-2.5 transition-all cursor-pointer"
                  >
                    <Check strokeWidth={2} className="h-4 w-4 shrink-0" />
                    <span>{t.settings.applyButton}</span>
                  </button>
                </div>
              </div>
            ) : activeTab === "Help & User Manual" ? (
              /* In-App Help & User Manual View (3 Plain-Language Glass Cards) */
              <div
                data-testid="help-user-manual-view"
                className="flex flex-col gap-5 w-full"
              >
                {/* Card 1: What is TryLume Scope? */}
                <section className="bg-[#f8f8f7] border border-black/[0.08] shadow-sm dark:bg-white/[0.04] dark:border dark:border-white/[0.07] rounded-[18px] p-6 backdrop-blur-md flex flex-col gap-2.5">
                  <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                    What is TryLume Scope?
                  </h2>
                  <p className="text-sm text-slate-700 dark:text-white/80 leading-relaxed">
                    TryLume Scope is an automated Project Feasibility &amp; Scope Creep Scanner built for team leaders, project managers, and operations directors. Before your team signs off on a new custom client request, engineering integration, or tight deployment deadline, paste the brief here. In seconds, a virtual committee of four specialized AI reviewers audits the proposal from every angle, protecting your team from taking on unrealistic, unprofitable, or high-risk projects.
                  </p>
                </section>

                {/* Card 2: The 4-Way Feasibility Check */}
                <section className="bg-[#f8f8f7] border border-black/[0.08] shadow-sm dark:bg-white/[0.04] dark:border dark:border-white/[0.07] rounded-[18px] p-6 backdrop-blur-md flex flex-col gap-3.5">
                  <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                    The 4-Way Feasibility Check
                  </h2>
                  <p className="text-sm text-slate-700 dark:text-white/80 leading-relaxed">
                    The application instantly spins up four parallel specialists to evaluate your project brief simultaneously across isolated execution threads:
                  </p>
                  <ul className="flex flex-col gap-2.5 text-sm text-slate-700 dark:text-white/80 leading-relaxed list-disc list-inside">
                    <li>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Security &amp; AI Risk Gate (Veto Power):
                      </span>{" "}
                      Audits data-privacy risks and integration safety. Holds absolute power to block dangerous demands.
                    </li>
                    <li>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Budget &amp; Effort Estimator (Code Engine):
                      </span>{" "}
                      The AI extracts proposed budgets and required hours, while a reliable TypeScript engine calculates real profit margins and lets you stress-test delays and scope creep interactively.
                    </li>
                    <li>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Timeline &amp; Delivery Reality (Delivery Check):
                      </span>{" "}
                      Compares requested deadlines against actual engineering capacity to flag bottlenecks.
                    </li>
                    <li>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Business Value &amp; Upside (Advisory):
                      </span>{" "}
                      Assesses if the custom project can be componentized for other clients or if it&apos;s a one-off distraction.
                    </li>
                  </ul>
                </section>

                {/* Card 3: Under the Hood — Progressive Intelligence Matrix */}
                <section className="bg-[#f8f8f7] border border-black/[0.08] shadow-sm dark:bg-white/[0.04] dark:border dark:border-white/[0.07] rounded-[18px] p-6 backdrop-blur-md flex flex-col gap-3.5">
                  <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                    Under the Hood — Progressive Intelligence Matrix
                  </h2>
                  <p className="text-sm text-slate-700 dark:text-white/80 leading-relaxed">
                    To prevent token waste and slash corporate cloud bills, TryLume Scope operates on a production-grade Heterogeneous Model Router (AI FinOps). This dynamic cognitive scaling balances raw API cost against reasoning quality:
                  </p>

                  <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white/50 dark:bg-black/25 backdrop-blur-md">
                    <table
                      data-testid="help-progressive-intelligence-table"
                      className="w-full text-left border-collapse text-xs sm:text-sm"
                    >
                      <thead>
                        <tr className="border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-900/[0.04] dark:bg-white/[0.04] text-slate-900 dark:text-white font-semibold">
                          <th className="py-2.5 px-3.5 whitespace-nowrap">
                            Routing Mode
                          </th>
                          <th className="py-2.5 px-3.5 whitespace-nowrap">
                            Critical Path (Veto &amp; Verdict)
                          </th>
                          <th className="py-2.5 px-3.5 whitespace-nowrap">
                            Structural (Math &amp; SLA)
                          </th>
                          <th className="py-2.5 px-3.5 whitespace-nowrap">
                            Cost vs Baseline
                          </th>
                          <th className="py-2.5 px-3.5 whitespace-nowrap">
                            Quality vs Baseline
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.06] text-slate-700 dark:text-white/80">
                        <tr className="hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.02] transition-colors">
                          <td className="py-2.5 px-3.5 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                            Apex Argon
                          </td>
                          <td className="py-2.5 px-3.5">Gemini 4 Argon</td>
                          <td className="py-2.5 px-3.5">Gemini 4 Argon</td>
                          <td className="py-2.5 px-3.5 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                            Baseline
                          </td>
                          <td className="py-2.5 px-3.5 font-semibold text-cyan-600 dark:text-cyan-300 whitespace-nowrap">
                            100% (Max Rigor)
                          </td>
                        </tr>
                        <tr className="hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.02] transition-colors">
                          <td className="py-2.5 px-3.5 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                            Hybrid Brain
                          </td>
                          <td className="py-2.5 px-3.5">Gemini 4 Argon</td>
                          <td className="py-2.5 px-3.5">
                            3.8 Flash / 3.5 Flash-Lite
                          </td>
                          <td className="py-2.5 px-3.5 font-semibold text-emerald-600 dark:text-emerald-300 whitespace-nowrap">
                            ~62% Savings
                          </td>
                          <td className="py-2.5 px-3.5 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                            ~99% Quality
                          </td>
                        </tr>
                        <tr className="hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.02] transition-colors">
                          <td className="py-2.5 px-3.5 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                            Balanced Pro
                          </td>
                          <td className="py-2.5 px-3.5">
                            Gemini 3.1 Pro / 4 Argon
                          </td>
                          <td className="py-2.5 px-3.5">
                            3.8 Flash / 3.5 Flash-Lite
                          </td>
                          <td className="py-2.5 px-3.5 font-semibold text-emerald-600 dark:text-emerald-300 whitespace-nowrap">
                            ~78% Savings
                          </td>
                          <td className="py-2.5 px-3.5 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                            ~95% Quality
                          </td>
                        </tr>
                        <tr className="hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.02] transition-colors">
                          <td className="py-2.5 px-3.5 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                            Smart Triage
                          </td>
                          <td className="py-2.5 px-3.5">
                            Gemini 3.8 Flash / 3.1 Pro
                          </td>
                          <td className="py-2.5 px-3.5">
                            Gemini 3.5 Flash-Lite
                          </td>
                          <td className="py-2.5 px-3.5 font-semibold text-emerald-600 dark:text-emerald-300 whitespace-nowrap">
                            ~89% Savings
                          </td>
                          <td className="py-2.5 px-3.5 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                            ~90% Quality
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <p className="text-xs italic text-slate-500 dark:text-white/60 leading-relaxed">
                    (Note: Quality % represents the estimated retention of deep reasoning capabilities compared to a monolithic flagship run).
                  </p>
                </section>
              </div>
            ) : (
              /* Translucent Glass Column Placeholder View for Secondary Modules */
              <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh] text-center select-none">
                <div className="bg-[#f8f8f7] border border-black/[0.08] shadow-sm dark:bg-white/[0.04] dark:border dark:border-white/[0.07] rounded-[18px] p-6 backdrop-blur-md flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-slate-900/10 dark:bg-white/15 flex items-center justify-center mb-3 text-slate-700 dark:text-white">
                    <ActiveTabIcon strokeWidth={1.75} className="h-4 w-4" />
                  </div>
                  <h2 className="text-xs font-semibold text-slate-900 dark:text-white mb-1 tracking-tight">
                    Configuration Module
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-white/75">
                    Module architecture in development...
                  </p>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Glassmorphic Success Toast for Applied Workspace Settings */}
      {settingsToast && (
        <div
          role="status"
          aria-live="polite"
          data-testid="workspace-settings-toast"
          className="fixed bottom-6 right-6 z-50 rounded-2xl px-4 py-3 bg-emerald-500/15 dark:bg-emerald-500/20 backdrop-blur-2xl border border-emerald-500/40 dark:border-emerald-400/40 shadow-[0_12px_40px_rgba(16,185,129,0.25)] flex items-center gap-3 text-emerald-900 dark:text-emerald-100 transition-all duration-200"
        >
          <span className="h-6 w-6 rounded-full bg-emerald-500/25 border border-emerald-500/40 flex items-center justify-center shrink-0 text-emerald-700 dark:text-emerald-300">
            <Check strokeWidth={2.25} className="h-3.5 w-3.5" />
          </span>
          <span className="text-xs font-semibold tracking-tight">
            {settingsToast}
          </span>
        </div>
      )}
    </div>
  );
}
