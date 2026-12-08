import { useState } from "react";
import {
  Compass,
  Cpu,
  Landmark,
  Plus,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWorkspaceSettings } from "@/context/WorkspaceSettingsContext";
import {
  AGENT_AUTHORITY_BADGES,
  BOARD_SEAT_LIMIT_MESSAGE,
  MAX_ACTIVE_BOARD_AGENTS,
  META_PROMPT_AUDIT_DOMAINS,
  META_PROMPT_STRICTNESS_LEVELS,
  compileMetaPromptRole,
  type MetaPromptAuditDomain,
  type MetaPromptStrictnessLevel,
} from "@/services/vertexBoardService";

export interface BoardAgentProfile {
  id: string;
  name: string;
  role: string;
  directive: string;
  active: boolean;
  iconKey: "skeptic" | "visionary" | "operator" | "financier" | "custom";
  authorityBadge?: string;
  auditDomain?: MetaPromptAuditDomain;
  strictnessLevel?: MetaPromptStrictnessLevel;
  primaryPolicyFocus?: string;
  compiledSystemPrompt?: string;
}

export const INITIAL_BOARD_AGENTS: BoardAgentProfile[] = [
  {
    id: "agent-skeptic",
    name: "Security & AI Risk Gate",
    role: "Data-Privacy & Integration Safety Gate",
    directive:
      "Audits data-privacy (GDPR), integration safety, and guards against AI hallucinations.",
    active: true,
    iconKey: "skeptic",
    authorityBadge: AGENT_AUTHORITY_BADGES.skeptic,
  },
  {
    id: "agent-financier",
    name: "Budget & Effort Estimator",
    role: "Project Budget & Margin Gate",
    directive:
      "Extracts proposed budgets and calculates real profit margins via TS engine.",
    active: true,
    iconKey: "financier",
    authorityBadge: AGENT_AUTHORITY_BADGES.financier,
  },
  {
    id: "agent-operator",
    name: "Timeline & Delivery Reality",
    role: "Delivery Readiness & Capacity Audit",
    directive:
      "Compares requested deadline against actual engineering capacity.",
    active: true,
    iconKey: "operator",
    authorityBadge: AGENT_AUTHORITY_BADGES.operator,
  },
  {
    id: "agent-visionary",
    name: "Business Value & Upside",
    role: "Feature Reusability & Strategic Value",
    directive:
      "Assesses if this custom project can be componentized into reusable core features.",
    active: true,
    iconKey: "visionary",
    authorityBadge: AGENT_AUTHORITY_BADGES.visionary,
  },
];

function getAuthorityBadgeClasses(): string {
  return "bg-white/50 dark:bg-white/5 text-gray-600 dark:text-gray-400 border border-gray-300/60 dark:border-white/10";
}

function getAgentCardAccentClasses(): string {
  return "";
}

const AGENT_ICONS: Record<BoardAgentProfile["iconKey"], LucideIcon> = {
  skeptic: ShieldAlert,
  visionary: Compass,
  operator: Cpu,
  financier: Landmark,
  custom: Sparkles,
};

interface AgentRosterViewProps {
  agents?: BoardAgentProfile[];
  onAgentsChange?: (agents: BoardAgentProfile[]) => void;
}

export function AgentRosterView({
  agents: controlledAgents,
  onAgentsChange,
}: AgentRosterViewProps = {}) {
  const { t } = useWorkspaceSettings();
  const [internalAgents, setInternalAgents] =
    useState<BoardAgentProfile[]>(INITIAL_BOARD_AGENTS);
  const [configuringAgentId, setConfiguringAgentId] = useState<string | null>(
    null
  );
  const [isAddingAgent, setIsAddingAgent] = useState<boolean>(false);
  const [newAgentName, setNewAgentName] = useState<string>("");
  const [newAuditDomain, setNewAuditDomain] =
    useState<MetaPromptAuditDomain>("Cyber & InfoSec");
  const [newStrictnessLevel, setNewStrictnessLevel] =
    useState<MetaPromptStrictnessLevel>("Strict Gate");
  const [newPolicyFocus, setNewPolicyFocus] = useState<string>("");
  const [seatLimitToast, setSeatLimitToast] = useState<string | null>(null);

  const compiledRolePreview = compileMetaPromptRole({
    roleTitle: newAgentName,
    auditDomain: newAuditDomain,
    strictnessLevel: newStrictnessLevel,
    primaryPolicyFocus: newPolicyFocus,
  });

  const agents = controlledAgents ?? internalAgents;
  const activeCount = agents.filter((a) => a.active).length;
  const isSeatLimitReached = activeCount >= MAX_ACTIVE_BOARD_AGENTS;

  const updateAgents = (
    updater: (prev: BoardAgentProfile[]) => BoardAgentProfile[]
  ) => {
    const next = updater(agents);
    if (onAgentsChange) {
      onAgentsChange(next);
    } else {
      setInternalAgents(next);
    }
  };

  const handleToggleAgent = (id: string) => {
    const target = agents.find((agent) => agent.id === id);
    if (!target) return;

    if (!target.active && activeCount >= MAX_ACTIVE_BOARD_AGENTS) {
      setSeatLimitToast(BOARD_SEAT_LIMIT_MESSAGE);
      return;
    }

    if (target.active) {
      setSeatLimitToast(null);
    }

    updateAgents((prev) =>
      prev.map((agent) =>
        agent.id === id ? { ...agent, active: !agent.active } : agent
      )
    );
  };

  const handleDirectiveChange = (id: string, directive: string) => {
    updateAgents((prev) =>
      prev.map((agent) =>
        agent.id === id ? { ...agent, directive } : agent
      )
    );
  };

  const handleRoleChange = (id: string, role: string) => {
    updateAgents((prev) =>
      prev.map((agent) => (agent.id === id ? { ...agent, role } : agent))
    );
  };

  const handleCreateCustomAgent = () => {
    if (!newAgentName.trim()) return;
    const canActivateNewSeat = activeCount < MAX_ACTIVE_BOARD_AGENTS;

    if (!canActivateNewSeat) {
      setSeatLimitToast(BOARD_SEAT_LIMIT_MESSAGE);
    }

    const compiled = compileMetaPromptRole({
      roleTitle: newAgentName.trim(),
      auditDomain: newAuditDomain,
      strictnessLevel: newStrictnessLevel,
      primaryPolicyFocus: newPolicyFocus.trim(),
    });

    const created: BoardAgentProfile = {
      id: `agent-custom-${Date.now()}`,
      name: compiled.name,
      role: compiled.role,
      directive: compiled.directive,
      active: canActivateNewSeat,
      iconKey: "custom",
      authorityBadge: compiled.authorityBadge,
      auditDomain: newAuditDomain,
      strictnessLevel: newStrictnessLevel,
      primaryPolicyFocus: newPolicyFocus.trim(),
      compiledSystemPrompt: compiled.compiledSystemPrompt,
    };
    updateAgents((prev) => [...prev, created]);
    setNewAgentName("");
    setNewAuditDomain("Cyber & InfoSec");
    setNewStrictnessLevel("Strict Gate");
    setNewPolicyFocus("");
    setIsAddingAgent(false);
  };

  return (
    <div className="flex-1 flex flex-col font-sans font-normal gap-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
            Scope Review Engine
          </h2>
          <p className="text-xs font-normal text-slate-600 dark:text-white/75 mt-1">
            Manage AI reviewer behaviors, core guardrails, and active scan modules.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-white/45 dark:bg-white/[0.06] backdrop-blur-xl border border-white/75 dark:border-white/10 text-slate-700 dark:text-white/75 tabular-nums">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                isSeatLimitReached ? "bg-amber-500" : "bg-emerald-500"
              )}
            />
            {activeCount} of {agents.length} Agents Active
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/45 dark:bg-white/[0.06] backdrop-blur-xl border border-white/75 dark:border-white/10 text-slate-600 dark:text-white/60 tabular-nums font-mono">
            Max {MAX_ACTIVE_BOARD_AGENTS} Execution Threads
          </span>
        </div>
      </div>

      {/* Glassmorphic Thread Limit Toast Notification */}
      {seatLimitToast && (
        <div
          role="alert"
          aria-live="assertive"
          className="bg-white/80 dark:bg-neutral-950/65 backdrop-blur-2xl border border-amber-500/40 dark:border-amber-400/30 shadow-sm dark:shadow-lg rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 transition-all duration-200"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 dark:bg-amber-400/15 border border-amber-500/30 dark:border-amber-400/30 flex items-center justify-center shrink-0 text-amber-700 dark:text-amber-300">
              <ShieldAlert strokeWidth={1.75} className="h-4 w-4" />
            </div>
            <p className="text-xs font-medium text-slate-900 dark:text-white leading-relaxed">
              {seatLimitToast}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSeatLimitToast(null)}
            aria-label="Dismiss thread limit notification"
            className="p-1 rounded-lg text-slate-600 dark:text-white/60 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X strokeWidth={1.75} className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Translucent Glass Column ("Container") with Circular Count Badge */}
      <section className="bg-[#f8f8f7] border border-black/[0.08] shadow-sm dark:bg-white/[0.04] dark:border dark:border-white/[0.07] rounded-[18px] p-3.5 backdrop-blur-md flex flex-col gap-3.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-900 dark:text-white">
              Active Scope Reviewers
            </span>
            <span className="w-5 h-5 rounded-full bg-slate-900/10 dark:bg-white/10 text-[11px] text-slate-700 dark:text-white/85 flex items-center justify-center font-mono">
              {agents.length}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-white/40 font-mono">
            Parallel Isolated Execution
          </span>
        </div>

        {/* Grid Layout of Inner Dark/Frosted Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {agents.map((agent) => {
            const Icon = AGENT_ICONS[agent.iconKey] ?? Sparkles;
            const isConfiguring = configuringAgentId === agent.id;
            const isToggleDisabled = !agent.active && isSeatLimitReached;
            const defaultAgentDefaults =
              agent.iconKey === "skeptic"
                ? {
                    initials: "LC",
                    name: t.agents.skepticTitle,
                    badge: t.agents.skepticBadge,
                    summary: t.agents.skepticDesc,
                    enSummary: INITIAL_BOARD_AGENTS[0].directive,
                  }
                : agent.iconKey === "financier"
                  ? {
                      initials: "MF",
                      name: t.agents.financierTitle,
                      badge: t.agents.financierBadge,
                      summary: t.agents.financierDesc,
                      enSummary: INITIAL_BOARD_AGENTS[1].directive,
                    }
                  : agent.iconKey === "operator"
                    ? {
                        initials: "SO",
                        name: t.agents.operatorTitle,
                        badge: t.agents.operatorBadge,
                        summary: t.agents.operatorDesc,
                        enSummary: INITIAL_BOARD_AGENTS[2].directive,
                      }
                    : agent.iconKey === "visionary"
                      ? {
                          initials: "CG",
                          name: t.agents.visionaryTitle,
                          badge: t.agents.visionaryBadge,
                          summary: t.agents.visionaryDesc,
                          enSummary: INITIAL_BOARD_AGENTS[3].directive,
                        }
                      : null;

            const displayName = defaultAgentDefaults
              ? defaultAgentDefaults.name
              : agent.name;
            const avatarInitials =
              defaultAgentDefaults?.initials ??
              (displayName
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase() ?? "")
                .join("") || "CA");
            const badgeLabel = defaultAgentDefaults
              ? defaultAgentDefaults.badge
              : (agent.authorityBadge ??
                AGENT_AUTHORITY_BADGES[agent.iconKey] ??
                AGENT_AUTHORITY_BADGES.custom);
            const displayDirective =
              defaultAgentDefaults &&
              agent.directive === defaultAgentDefaults.enSummary
                ? defaultAgentDefaults.summary
                : agent.directive;

            return (
              <div
                key={agent.id}
                className={cn(
                  "bg-[#ffffff] hover:bg-[#fcfcfb] border border-black/[0.08] dark:bg-neutral-950/55 dark:hover:bg-neutral-950/75 dark:border dark:border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between gap-4 transition-all duration-200 shadow-sm dark:shadow-lg",
                  getAgentCardAccentClasses(),
                  !agent.active && "opacity-65"
                )}
              >
                {/* Top Row: Circular Avatar Initials + Name, Authority Badge & Role + iOS Toggle Switch */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      title={displayName}
                      className="w-6 h-6 rounded-full bg-slate-900/10 dark:bg-white/15 text-[10px] font-semibold text-slate-900 dark:text-white flex items-center justify-center shrink-0"
                    >
                      {avatarInitials}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-xs font-semibold text-slate-900 dark:text-white tracking-tight truncate">
                          {displayName}
                        </h3>
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full text-[9px] font-medium tracking-[0.08em] uppercase",
                            getAuthorityBadgeClasses()
                          )}
                        >
                          {badgeLabel}
                        </span>
                      </div>
                      {isConfiguring ? (
                        <input
                          type="text"
                          value={agent.role}
                          onChange={(e) =>
                            handleRoleChange(agent.id, e.target.value)
                          }
                          aria-label={`${displayName} Role`}
                          className="mt-1 w-full rounded-lg px-2.5 py-1 bg-slate-900/[0.04] dark:bg-black/30 backdrop-blur-md border border-slate-300/60 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-400/50 dark:focus:ring-white/20"
                        />
                      ) : (
                        <p className="text-[11px] font-mono text-slate-400 dark:text-white/45 mt-0.5 truncate flex items-center gap-1.5">
                          <Icon strokeWidth={1.75} className="h-3 w-3 shrink-0" />
                          <span>{agent.role}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* iOS-Style Active/Inactive Toggle Switch */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={cn(
                        "text-[11px] font-medium text-slate-500 dark:text-white/55 select-none",
                        isToggleDisabled && "opacity-50"
                      )}
                    >
                      {agent.active ? "Active" : "Inactive"}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={agent.active}
                      aria-disabled={isToggleDisabled}
                      aria-label={`Toggle ${displayName} active state`}
                      onClick={() => handleToggleAgent(agent.id)}
                      className={cn(
                        "relative inline-flex h-6 w-11 shrink-0 rounded-full border p-0.5 transition-all duration-200 focus:outline-none",
                        agent.active
                          ? "cursor-pointer bg-slate-900 border-slate-900 dark:bg-white/25 dark:border-white/30"
                          : isToggleDisabled
                            ? "opacity-40 cursor-not-allowed bg-white/30 border-slate-300/40 dark:bg-black/20 dark:border-white/5"
                            : "cursor-pointer bg-white/50 border-slate-300/60 dark:bg-black/30 dark:border-white/10"
                      )}
                    >
                      <span
                        className={cn(
                          "pointer-events-none inline-block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform duration-200",
                          agent.active ? "translate-x-5" : "translate-x-0"
                        )}
                      />
                    </button>
                  </div>
                </div>

                {/* Middle Row: System Directive Preview Textarea */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`directive-${agent.id}`}
                      className="text-[11px] font-mono uppercase tracking-wider text-slate-400 dark:text-white/45"
                    >
                      System Directive
                    </label>
                    {isConfiguring && (
                      <span className="text-[11px] font-normal text-slate-500 dark:text-white/55">
                        Editing enabled
                      </span>
                    )}
                  </div>
                  {/* Concise Role Sentence + Configurable System Directive */}
                  {!isConfiguring ? (
                    <p className="text-xs text-slate-600 dark:text-white/75 leading-relaxed">
                      {displayDirective}
                    </p>
                  ) : (
                    <textarea
                      id={`directive-${agent.id}`}
                      value={agent.directive}
                      onChange={(e) =>
                        handleDirectiveChange(agent.id, e.target.value)
                      }
                      rows={2}
                      className="w-full resize-none rounded-xl px-3.5 py-2.5 bg-slate-900/[0.04] dark:bg-black/30 backdrop-blur-md border border-slate-300/60 dark:border-white/10 text-xs text-slate-900 dark:text-white leading-relaxed ring-1 ring-slate-400/50 dark:ring-white/20 focus:outline-none transition-colors"
                    />
                  )}
                </div>

                {/* Bottom Row: Sleek Configure Profile Button */}
                <button
                  type="button"
                  onClick={() =>
                    setConfiguringAgentId(isConfiguring ? null : agent.id)
                  }
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl py-2 px-4 text-xs font-medium text-slate-900 dark:text-white bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 hover:bg-slate-900/[0.08] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                >
                  <SlidersHorizontal strokeWidth={1.75} className="h-3.5 w-3.5" />
                  <span>
                    {isConfiguring ? "Done Configuring" : "Configure Profile"}
                  </span>
                </button>
              </div>
            );
          })}

          {/* 'Add New Agent' Inner Dark/Frosted Card — Meta-Prompt Role Compiler */}
          {isAddingAgent ? (
            <div
              data-testid="meta-prompt-role-compiler"
              className="bg-[#ffffff] hover:bg-[#fcfcfb] border border-black/[0.08] dark:bg-neutral-950/55 dark:hover:bg-neutral-950/75 dark:border dark:border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between gap-4 transition-all duration-200 shadow-sm dark:shadow-lg"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-slate-900/10 dark:bg-white/15 text-[10px] font-semibold text-slate-900 dark:text-white flex items-center justify-center shrink-0 mt-0.5">
                    MP
                  </span>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-xs font-semibold text-slate-900 dark:text-white tracking-tight">
                        Meta-Prompt Role Compiler
                      </h3>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold tracking-wider uppercase bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                        Anti-Prompt-Drift Guardrail
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-white/75 mt-0.5">
                      Compiles structured domain parameters into a strict JSON-schema-safe system directive.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddingAgent(false)}
                  aria-label="Cancel adding agent"
                  className="p-1 rounded-lg text-slate-500 dark:text-white/55 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/[0.05] dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                >
                  <X strokeWidth={1.75} className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3">
                {/* 1. Role Title */}
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="meta-role-title-input"
                    className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-white/55"
                  >
                    Role Title
                  </label>
                  <input
                    id="meta-role-title-input"
                    data-testid="meta-prompt-role-title-input"
                    aria-label="Role Title"
                    type="text"
                    spellCheck={false}
                    value={newAgentName}
                    onChange={(e) => setNewAgentName(e.target.value)}
                    placeholder="Agent Name (e.g., Cloud Security Reviewer)"
                    className="w-full rounded-xl px-3.5 py-2 bg-slate-900/[0.04] dark:bg-black/30 backdrop-blur-md border border-slate-300/60 dark:border-white/10 text-xs font-normal text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/35 focus:outline-none focus:ring-1 focus:ring-slate-400/50 dark:focus:ring-white/20"
                  />
                </div>

                {/* 2. Audit Domain & 3. Strictness Level */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="meta-audit-domain-select"
                      className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-white/55"
                    >
                      Audit Domain
                    </label>
                    <select
                      id="meta-audit-domain-select"
                      data-testid="meta-prompt-audit-domain-select"
                      aria-label="Audit Domain"
                      value={newAuditDomain}
                      onChange={(e) =>
                        setNewAuditDomain(
                          e.target.value as MetaPromptAuditDomain
                        )
                      }
                      className="w-full rounded-xl px-3 py-2 bg-slate-900/[0.04] dark:bg-black/30 backdrop-blur-md border border-slate-300/60 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-400/50 dark:focus:ring-white/20 cursor-pointer"
                    >
                      {META_PROMPT_AUDIT_DOMAINS.map((domain) => (
                        <option
                          key={domain}
                          value={domain}
                          className="bg-white dark:bg-zinc-900 text-slate-900 dark:text-white"
                        >
                          {domain}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="meta-strictness-select"
                      className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-white/55"
                    >
                      Strictness Level
                    </label>
                    <select
                      id="meta-strictness-select"
                      data-testid="meta-prompt-strictness-select"
                      aria-label="Strictness Level"
                      value={newStrictnessLevel}
                      onChange={(e) =>
                        setNewStrictnessLevel(
                          e.target.value as MetaPromptStrictnessLevel
                        )
                      }
                      className="w-full rounded-xl px-3 py-2 bg-slate-900/[0.04] dark:bg-black/30 backdrop-blur-md border border-slate-300/60 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-400/50 dark:focus:ring-white/20 cursor-pointer"
                    >
                      {META_PROMPT_STRICTNESS_LEVELS.map((level) => (
                        <option
                          key={level}
                          value={level}
                          className="bg-white dark:bg-zinc-900 text-slate-900 dark:text-white"
                        >
                          {level}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 4. Primary Policy Focus (1 short line) */}
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="meta-policy-focus-input"
                    className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-white/55"
                  >
                    Primary Policy Focus
                  </label>
                  <input
                    id="meta-policy-focus-input"
                    data-testid="meta-prompt-policy-focus-input"
                    aria-label="Primary Policy Focus"
                    type="text"
                    spellCheck={false}
                    maxLength={140}
                    value={newPolicyFocus}
                    onChange={(e) => setNewPolicyFocus(e.target.value)}
                    placeholder="1 short line (e.g., Require SOC2 Type II & zero-retention DPA)"
                    className="w-full rounded-xl px-3.5 py-2 bg-slate-900/[0.04] dark:bg-black/30 backdrop-blur-md border border-slate-300/60 dark:border-white/10 text-xs font-normal text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/35 focus:outline-none focus:ring-1 focus:ring-slate-400/50 dark:focus:ring-white/20"
                  />
                </div>

                {/* Read-Only Compiled JSON-Schema-Compliant System Prompt Preview */}
                <div
                  data-testid="compiled-meta-prompt-preview"
                  className="rounded-xl p-2.5 bg-slate-900/[0.04] dark:bg-black/30 border border-slate-300/50 dark:border-white/10 flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-white/55">
                      Compiled JSON-Safe Directive
                    </span>
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
                      Schema Locked
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-700 dark:text-white/80 leading-relaxed line-clamp-2">
                    {compiledRolePreview.directive}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCreateCustomAgent}
                disabled={!newAgentName.trim()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-xs font-semibold bg-white text-neutral-950 hover:bg-neutral-100 dark:bg-white dark:text-neutral-950 border border-slate-200/80 shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <Plus strokeWidth={1.75} className="h-3.5 w-3.5" />
                <span>Add to Active Roster</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (isSeatLimitReached) {
                  setSeatLimitToast(BOARD_SEAT_LIMIT_MESSAGE);
                }
                setIsAddingAgent(true);
              }}
              className="group min-h-[220px] bg-white/80 hover:bg-white/95 border border-dashed border-slate-300/80 dark:bg-neutral-950/55 dark:hover:bg-neutral-950/75 dark:border-white/15 rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-3 transition-all duration-200 cursor-pointer select-none shadow-sm dark:shadow-lg"
            >
              <div className="w-9 h-9 rounded-full bg-slate-900/10 dark:bg-white/15 flex items-center justify-center text-slate-700 dark:text-white transition-colors">
                <Plus strokeWidth={1.75} className="h-4 w-4" />
              </div>
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-900 dark:text-white tracking-tight">
                  Add New Agent
                </span>
                <span className="block text-xs font-normal text-slate-600 dark:text-white/75 max-w-[240px]">
                  Create a specialized agent with custom domain guardrails
                </span>
              </div>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
