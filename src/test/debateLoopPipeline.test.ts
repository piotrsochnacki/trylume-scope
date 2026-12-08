import { describe, expect, it, vi } from "vitest";
import {
  FINOPS_PRICING_PER_1M,
  MODEL_TELEMETRY_PROFILES,
  UI_TRANSLATIONS,
  calculateSwarmFinOpsTelemetry,
  getModelTelemetryProfile,
  getUiTranslations,
  resolveSeatModelConfig,
} from "@/context/WorkspaceSettingsContext";
import {
  AGENT_AUTHORITY_BADGES,
  AGENT_TEMPERATURES,
  BRAIN_VERTEX_MODEL,
  DEFAULT_MAX_CAPEX_LIMIT,
  LEGAL_VETO_STATUS,
  MAX_ACTIVE_BOARD_AGENTS,
  POLICY_REJECTED_STATUS,
  PRE_FLIGHT_FAILED_MESSAGE,
  RULE_ID_CUSTOM_SLA,
  RULE_ID_DELIVERY_TIMELINE,
  RULE_ID_ENGINEERING_CAPACITY,
  RULE_ID_GENERAL_RISK,
  RULE_ID_IP_LIABILITY,
  RULE_ID_MAX_CAPEX,
  RULE_ID_MAX_PAYBACK,
  RULE_ID_MIN_MARGIN,
  RULE_ID_REGULATORY_COMPLIANCE,
  SWARM_VERTEX_MODEL,
  STRESS_TEST_BREACH_LABEL,
  applyVetoMatrixToVerdict,
  buildCustomAgentSystemPrompt,
  buildDebateModeratorPrompt,
  buildIsolatedAgentSystemPrompts,
  calculateRiskAdjustedFinancials,
  calculateStressTestedFinancials,
  callVertexJsonWithMeta,
  compileMetaPromptRole,
  createPolicyViolationVerdict,
  enforceActiveAgentSeatLimit,
  evaluatePolicyGate,
  extractFinancialsFromBriefRegex,
  extractVetoMatrixNotice,
  formatPolicyCurrency,
  generatePathToGreenRemediation,
  getCurrencySymbol,
  normalizeCitedRuleId,
  parseMaxCapexFromDna,
  resolveAgentCitedRuleId,
  runVertexBoardAnalysis,
  validatePreFlightBrief,
} from "@/services/vertexBoardService";

describe("Phase 2, 3, 4 & 5: Corporate Deal Desk, Rule Citations, Veto Matrix & Pre-Flight Validator", () => {
  it("assigns temperature 0.7 to Commercial & Growth Lead and 0.1 to Legal, SLA, and Margin controllers", () => {
    expect(AGENT_TEMPERATURES.visionary).toBe(0.7);
    expect(AGENT_TEMPERATURES.skeptic).toBe(0.1);
    expect(AGENT_TEMPERATURES.operator).toBe(0.1);
    expect(AGENT_TEMPERATURES.financier).toBe(0.1);

    expect(AGENT_AUTHORITY_BADGES.skeptic).toBe("VETO POWER");
    expect(AGENT_AUTHORITY_BADGES.financier).toBe("QUANTITATIVE GATE");
    expect(AGENT_AUTHORITY_BADGES.operator).toBe("DELIVERY CHECK");
    expect(AGENT_AUTHORITY_BADGES.visionary).toBe("ADVISORY VOTE");
  });

  it("builds 4 distinct, role-isolated Deal Desk system prompts with Rule Citation IDs and Margin Controller no-math rule", () => {
    const prompts = buildIsolatedAgentSystemPrompts(["GTM Strategy"], 4);

    expect(prompts.visionary).toContain("Business Value & Upside");
    expect(prompts.visionary).toContain("0.7");
    expect(prompts.skeptic).toContain("Security & AI Risk Gate");
    expect(prompts.skeptic).toContain("0.1");
    expect(prompts.skeptic).toContain("critical_rejection");
    expect(prompts.operator).toContain("Timeline & Delivery Reality");
    expect(prompts.financier).toContain("Budget & Effort Estimator");
    expect(prompts.financier).toContain("extracted_capex");
    expect(prompts.financier).toContain("projected_annual_return");
    expect(prompts.financier).toContain(
      "strictly forbidden from calculating or stating ROI percentages"
    );

    for (const prompt of Object.values(prompts)) {
      expect(prompt).not.toContain("TryLume");
      expect(prompt).toContain('"the organization" or "the company"');
      expect(prompt).toContain(RULE_ID_MAX_CAPEX);
      expect(prompt).toContain(RULE_ID_MAX_PAYBACK);
      expect(prompt).toContain(RULE_ID_MIN_MARGIN);
      expect(prompt).toContain(RULE_ID_GENERAL_RISK);
    }

    expect(new Set(Object.values(prompts)).size).toBe(4);
  });

  it("calculates deterministic risk-adjusted ROI and payback period across Risk Appetite levels 1-5", () => {
    const rawData = {
      extracted_capex: 100000,
      projected_annual_return: 150000,
    };

    // Defensive (Risk = 1 or 2): +20% CAPEX (120,000), -30% Annual Return (105,000)
    // ROI = ((105,000 - 120,000) / 120,000) * 100 = -12.5%
    // Payback = (120,000 / 105,000) * 12 = 13.7 months
    const defensive = calculateRiskAdjustedFinancials(rawData, 1);
    expect(defensive.adjustedCapex).toBe(120000);
    expect(defensive.adjustedAnnualReturn).toBe(105000);
    expect(defensive.riskAdjustedRoi).toBe(-12.5);
    expect(defensive.paybackPeriodMonths).toBe(13.7);

    // Aggressive (Risk = 5): exact extracted numbers (100,000 CAPEX, 150,000 Annual Return)
    // ROI = ((150,000 - 100,000) / 100,000) * 100 = 50.0%
    // Payback = (100,000 / 150,000) * 12 = 8.0 months
    const aggressive = calculateRiskAdjustedFinancials(rawData, 5);
    expect(aggressive.adjustedCapex).toBe(100000);
    expect(aggressive.adjustedAnnualReturn).toBe(150000);
    expect(aggressive.riskAdjustedRoi).toBe(50);
    expect(aggressive.paybackPeriodMonths).toBe(8);

    // Fallback to 0 when financial data is missing
    const missing = calculateRiskAdjustedFinancials(
      { extracted_capex: 0, projected_annual_return: 0 },
      3
    );
    expect(missing.riskAdjustedRoi).toBe(0);
    expect(missing.paybackPeriodMonths).toBe(0);
    expect(missing.hasFinancialData).toBe(false);
  });

  it("injects all 4 Deal Desk agent outputs and deterministic financial metrics into the 5th Debate Moderator prompt", () => {
    const extractedFinancials = {
      extracted_capex: 25000000,
      projected_annual_return: 40000000,
    };
    const financialMetrics = calculateRiskAdjustedFinancials(
      extractedFinancials,
      2
    );

    const { systemPrompt, userPrompt } = buildDebateModeratorPrompt(
      "Acquire European logistics competitor for $25M.",
      ["Operations", "Financial Risk"],
      2,
      {
        visionary: "Creates immediate pan-European category monopoly.",
        marketCatalyst: "Cross-border e-commerce consolidation.",
        visionaryCitedRule: "GENERAL_RISK",
        skeptic: "Antitrust review could freeze integration for 18 months.",
        singlePointOfFailure: "Key enterprise customer churn post-merger.",
        skepticCitedRule: "[POL-FIN-01]",
        legalVeto: true,
        operator: "ERP migration across 14 warehouses will bottleneck Q3.",
        timeToValue: "12-15 months",
        operatorCitedRule: "GENERAL_RISK",
        financier: "Requires $6M unbudgeted debt service reserve.",
        hiddenCapex: "Legacy fleet retrofit and severance liabilities.",
        financierCitedRule: "[POL-FIN-01]",
        extractedFinancials,
        financialMetrics,
      }
    );

    expect(systemPrompt).not.toContain("TryLume");
    expect(userPrompt).not.toContain("TryLume");
    expect(systemPrompt).toContain('"the organization" or "the company"');
    expect(systemPrompt).toContain(
      "CRITICAL INSTRUCTION: You are operating in a English environment. All narrative text, reasoning, descriptions, and verdicts inside your JSON response MUST be written fluently in English. DO NOT translate the JSON keys; keep JSON keys strictly in English."
    );
    expect(systemPrompt).toContain("Business Value & Upside");
    expect(systemPrompt).toContain("Security & AI Risk Gate");
    expect(systemPrompt).toContain(LEGAL_VETO_STATUS);
    expect(userPrompt).toContain(
      "Creates immediate pan-European category monopoly."
    );
    expect(userPrompt).toContain(
      "Antitrust review could freeze integration for 18 months."
    );
    expect(userPrompt).toContain(
      "ERP migration across 14 warehouses will bottleneck Q3."
    );
    expect(userPrompt).toContain(
      "Requires $6M unbudgeted debt service reserve."
    );
    expect(userPrompt).toContain("Deterministic Engine Verified Metrics");
  });

  it("enforces MAX_ACTIVE_BOARD_AGENTS = 5 and dynamically injects custom active directors into the Synthesis loop", () => {
    expect(MAX_ACTIVE_BOARD_AGENTS).toBe(5);

    const sixAgents = [
      { id: "1", name: "Legal & Compliance Auditor", role: "Risk", directive: "D1", active: true, iconKey: "skeptic" as const },
      { id: "2", name: "Commercial & Growth Lead", role: "Growth", directive: "D2", active: true, iconKey: "visionary" as const },
      { id: "3", name: "SLA & Operations Capacity", role: "Ops", directive: "D3", active: true, iconKey: "operator" as const },
      { id: "4", name: "Margin & Finance Controller", role: "Finance", directive: "D4", active: true, iconKey: "financier" as const },
      { id: "5", name: "The General Counsel", role: "Legal & IP", directive: "Audit cross-border IP risk.", active: true, iconKey: "custom" as const },
      { id: "6", name: "The CISO", role: "Security", directive: "Audit zero-trust posture.", active: true, iconKey: "custom" as const },
    ];

    const capped = enforceActiveAgentSeatLimit(sixAgents);
    expect(capped).toHaveLength(5);
    expect(capped.map((a) => a.name)).toContain("The General Counsel");
    expect(capped.map((a) => a.name)).not.toContain("The CISO");

    const customPrompt = buildCustomAgentSystemPrompt(
      capped[4],
      ["GTM Strategy"],
      3
    );
    expect(customPrompt).toContain("The General Counsel");
    expect(customPrompt).toContain("Audit cross-border IP risk.");
    expect(customPrompt).not.toContain("TryLume");

    const { systemPrompt, userPrompt } = buildDebateModeratorPrompt(
      "Expand into regulated EU healthcare vertical.",
      ["GTM Strategy"],
      3,
      {
        visionary: "Strong first-mover moat in DACH.",
        marketCatalyst: "EU digital health reimbursement mandate.",
        skeptic: "GDPR Article 9 processing liability.",
        singlePointOfFailure: "Non-compliant patient data residency.",
        operator: "Requires dedicated Frankfurt sovereign cloud region.",
        timeToValue: "9 months",
        financier: "Requires $1.4M compliance certification budget.",
        hiddenCapex: "External DPO & ISO 27701 audit fees.",
        extractedFinancials: {
          extracted_capex: 1400000,
          projected_annual_return: 3200000,
        },
        financialMetrics: calculateRiskAdjustedFinancials(
          { extracted_capex: 1400000, projected_annual_return: 3200000 },
          3
        ),
        agentThreads: [
          {
            id: "5",
            name: "The General Counsel",
            role: "Legal & IP",
            iconKey: "custom",
            analysis: "Standard BAA templates must be replaced with EU SCCs.",
            keyMetricLabel: "Regulatory Gate",
            keyMetricValue: "Prior DPIA sign-off mandatory",
            cited_rule_id: "GENERAL_RISK",
          },
        ],
      }
    );

    expect(systemPrompt).toContain(
      "5 completely independent, isolated analyses"
    );
    expect(systemPrompt).toContain("The General Counsel (Legal & IP)");
    expect(userPrompt).toContain(
      "Standard BAA templates must be replaced with EU SCCs."
    );
    expect(userPrompt).toContain("Prior DPIA sign-off mandatory");
  });

  it("Phase 4: deterministically blocks initiatives exceeding Knowledge Base Max CAPEX and forces 'Rejected - Board Authorization Required'", () => {
    expect(DEFAULT_MAX_CAPEX_LIMIT).toBe(500000);
    expect(POLICY_REJECTED_STATUS).toBe(
      "Rejected - Board Authorization Required"
    );

    // 1. Within Max CAPEX limit -> passes policy gate
    const compliant = evaluatePolicyGate(
      { extracted_capex: 450000, projected_annual_return: 900000 },
      { maxCapex: 500000 }
    );
    expect(compliant.violated).toBe(false);
    expect(compliant.enforcedStatus).toBeNull();
    expect(compliant.bannerMessage).toBeNull();

    // 2. Exceeds Max CAPEX limit -> triggers hard policy violation & forces status
    const violated = evaluatePolicyGate(
      { extracted_capex: 750000, projected_annual_return: 1800000 },
      { maxCapex: 500000 }
    );
    expect(violated.violated).toBe(true);
    expect(violated.enforcedStatus).toBe(
      "Rejected - Board Authorization Required"
    );
    expect(violated.bannerMessage).toBe(
      "HARD POLICY VIOLATION: Initiative exceeds Max CAPEX ($750,000 > $500,000)"
    );

    const forcedVerdict = createPolicyViolationVerdict(violated, {
      decision: "GO",
      riskScore: 25,
      successProbability: 88,
    });
    expect(forcedVerdict.decision).toBe(
      "Rejected - Board Authorization Required"
    );
    expect(forcedVerdict.justification).toContain(
      "HARD POLICY VIOLATION: Initiative exceeds Max CAPEX ($750,000 > $500,000)"
    );

    // 3. Also parses Max CAPEX constraint directly from Company DNA text when present
    expect(parseMaxCapexFromDna("Max CAPEX: $300,000 for Q4 initiatives.")).toBe(
      300000
    );
    const dnaViolated = evaluatePolicyGate(
      { extracted_capex: 400000, projected_annual_return: 900000 },
      { maxCapex: 500000, companyDna: "Max CAPEX: $300k across all regions." }
    );
    expect(dnaViolated.violated).toBe(true);
    expect(dnaViolated.bannerMessage).toBe(
      "HARD POLICY VIOLATION: Initiative exceeds Max CAPEX ($400,000 > $300,000)"
    );
  });

  it("Phase 5: validates Pre-Flight brief completeness, normalizes Rule Citation IDs, and enforces Risk Veto Matrix ('BLOCKED BY RISK VETO')", () => {
    // 1. Pre-Flight Completeness Validator: fails when < 15 words or lacking numeric/financial context
    const tooShort = validatePreFlightBrief(
      "Enterprise RFP for $250,000 with Net-60 payment terms."
    );
    expect(tooShort.valid).toBe(false);
    expect(tooShort.message).toBe(PRE_FLIGHT_FAILED_MESSAGE);

    const noNumbers = validatePreFlightBrief(
      "We are evaluating a non-standard enterprise client contract with custom service level commitments and extended payment terms across European operations."
    );
    expect(noNumbers.valid).toBe(false);
    expect(noNumbers.message).toBe(PRE_FLIGHT_FAILED_MESSAGE);

    const validDealBrief = validatePreFlightBrief(
      "Enterprise RFP for $320,000 annual contract value with 72% gross margin, custom 99.95% SLA uptime, and Net-60 payment terms over 24 months."
    );
    expect(validDealBrief.valid).toBe(true);
    expect(validDealBrief.message).toBeNull();

    // 2. Rule Citation ID normalization
    expect(normalizeCitedRuleId("POL-FIN-01")).toBe("[POL-FIN-01]");
    expect(normalizeCitedRuleId("[POL-FIN-02] (Max Payback)")).toBe(
      "[POL-FIN-02]"
    );
    expect(normalizeCitedRuleId("[POL-FIN-03]")).toBe("[POL-FIN-03]");
    expect(normalizeCitedRuleId("UNKNOWN_RULE")).toBe("GENERAL_RISK");

    // 3. Veto Matrix Logic: Security & AI Risk Gate critical rejection forces "BLOCKED BY RISK VETO"
    const vetoedVerdict = applyVetoMatrixToVerdict(
      {
        decision: "GO",
        riskScore: 30,
        successProbability: 85,
        justification: "Three agents approved the commercial upside.",
        criticalCondition: "Sign standard MSA.",
      },
      {
        legalVeto: true,
        singlePointOfFailure:
          "Uncapped consequential liability clause in Section 14.",
        skepticCitedRule: "[POL-FIN-01]",
      }
    );
    expect(vetoedVerdict.decision).toBe("BLOCKED BY RISK VETO");
    expect(vetoedVerdict.justification).toContain("VETO MATRIX ENFORCED");
    expect(vetoedVerdict.justification).toContain("Security & AI Risk Gate");
    expect(vetoedVerdict.justification).toContain("[POL-FIN-01]");

    // Localized Veto Matrix banner in Polish & German
    const vetoedVerdictPl = applyVetoMatrixToVerdict(
      {
        decision: "GO",
        riskScore: 30,
        successProbability: 85,
        justification: "Trzech recenzentów zaakceptowało korzyści biznesowe.",
        criticalCondition: "Podpisz standardowe MSA.",
      },
      {
        legalVeto: true,
        singlePointOfFailure: "Brak limitu odpowiedzialności.",
        skepticCitedRule: "[POL-LEG-01]",
      },
      "Polish"
    );
    expect(vetoedVerdictPl.decision).toBe("BLOCKED BY RISK VETO");
    expect(vetoedVerdictPl.justification).toContain(
      "Bramka Bezpieczeństwa i Ryzyka AI"
    );

    const vetoedVerdictDe = applyVetoMatrixToVerdict(
      {
        decision: "GO",
        riskScore: 30,
        successProbability: 85,
        justification: "Drei Prüfer haben das Vorhaben genehmigt.",
        criticalCondition: "Standard-MSA unterzeichnen.",
      },
      {
        legalVeto: true,
        singlePointOfFailure: "Unbegrenzte Haftung.",
        skepticCitedRule: "[POL-LEG-01]",
      },
      "German"
    );
    expect(vetoedVerdictDe.decision).toBe("BLOCKED BY RISK VETO");
    expect(vetoedVerdictDe.justification).toContain(
      "Sicherheits- & KI-Risiko-Gate"
    );
  });

  it("binds Workspace Settings Base Currency (USD, EUR, PLN) across Deterministic Math Engine and Policy Gate", () => {
    expect(getCurrencySymbol("USD")).toBe("$");
    expect(getCurrencySymbol("EUR")).toBe("€");
    expect(getCurrencySymbol("PLN")).toBe("zł");

    expect(formatPolicyCurrency(500000, "USD")).toBe("$500,000");
    expect(formatPolicyCurrency(500000, "EUR")).toBe("€500,000");
    expect(formatPolicyCurrency(500000, "PLN")).toBe("zł500,000");

    const eurFinancials = calculateRiskAdjustedFinancials(
      { extracted_capex: 200000, projected_annual_return: 300000 },
      3,
      "EUR"
    );
    expect(eurFinancials.currencySymbol).toBe("€");
    expect(eurFinancials.formattedExtractedCapex).toBe("€200,000");
    expect(eurFinancials.formattedAdjustedCapex).toBe("€220,000");

    const eurViolation = evaluatePolicyGate(
      { extracted_capex: 750000, projected_annual_return: 1200000 },
      { maxCapex: 500000, currency: "EUR" }
    );
    expect(eurViolation.violated).toBe(true);
    expect(eurViolation.bannerMessage).toBe(
      "HARD POLICY VIOLATION: Initiative exceeds Max CAPEX (€750,000 > €500,000)"
    );

    const eurVerdict = createPolicyViolationVerdict(
      eurViolation,
      { decision: "GO" },
      "EUR"
    );
    expect(eurVerdict.justification).toContain("€750,000 > €500,000");
    expect(eurVerdict.criticalCondition).toContain("€500,000");
  });

  it("injects System Language instruction into buildIsolatedAgentSystemPrompts", () => {
    const polishPrompts = buildIsolatedAgentSystemPrompts(
      ["GTM Strategy"],
      3,
      "Polish"
    );
    for (const prompt of Object.values(polishPrompts)) {
      expect(prompt).toContain(
        "CRITICAL INSTRUCTION: You are operating in a Polish environment. All narrative text, reasoning, descriptions, and verdicts inside your JSON response MUST be written fluently in Polish. DO NOT translate the JSON keys; keep JSON keys strictly in English."
      );
      expect(prompt).not.toContain(
        "Respond in the exact same language as the user's proposal."
      );
    }

    const germanPrompts = buildIsolatedAgentSystemPrompts(
      ["Financial Risk"],
      2,
      "German"
    );
    for (const prompt of Object.values(germanPrompts)) {
      expect(prompt).toContain(
        "CRITICAL INSTRUCTION: You are operating in a German environment. All narrative text, reasoning, descriptions, and verdicts inside your JSON response MUST be written fluently in German. DO NOT translate the JSON keys; keep JSON keys strictly in English."
      );
    }

    const customPolishPrompt = buildCustomAgentSystemPrompt(
      {
        id: "5",
        name: "The General Counsel",
        role: "Legal & IP",
        directive: "Audit cross-border IP risk.",
        active: true,
        iconKey: "custom",
      },
      ["GTM Strategy"],
      3,
      "Polish"
    );
    expect(customPolishPrompt).toContain(
      "CRITICAL INSTRUCTION: You are operating in a Polish environment. All narrative text, reasoning, descriptions, and verdicts inside your JSON response MUST be written fluently in Polish. DO NOT translate the JSON keys; keep JSON keys strictly in English."
    );

    const moderatorPolish = buildDebateModeratorPrompt(
      "Enterprise RFP for $320,000 ACV with Net-60 payment terms.",
      ["Operations"],
      3,
      {
        visionary: "Silny potencjał wzrostu.",
        marketCatalyst: "Konsolidacja rynku.",
        skeptic: "Ryzyko prawne.",
        singlePointOfFailure: "Brak limitu odpowiedzialności.",
        operator: "Wdrożenie w 8 tygodni.",
        timeToValue: "8 tygodni",
        financier: "Dobra marża.",
        hiddenCapex: "Koszty integracji.",
        extractedFinancials: {
          extracted_capex: 100000,
          projected_annual_return: 320000,
        },
      },
      "Polish"
    );
    expect(moderatorPolish.systemPrompt).toContain(
      "CRITICAL INSTRUCTION: You are operating in a Polish environment. All narrative text, reasoning, descriptions, and verdicts inside your JSON response MUST be written fluently in Polish. DO NOT translate the JSON keys; keep JSON keys strictly in English."
    );
    expect(moderatorPolish.userPrompt).toContain(
      "CRITICAL INSTRUCTION: You are operating in a Polish environment. All narrative text, reasoning, descriptions, and verdicts inside your JSON response MUST be written fluently in Polish. DO NOT translate the JSON keys; keep JSON keys strictly in English."
    );
  });

  it("provides deterministic MODEL_TELEMETRY_PROFILES and full UI_TRANSLATIONS (English, Polish, German) for reactive Workspace Settings", () => {
    expect(MODEL_TELEMETRY_PROFILES["3.5 Flash-Lite"]).toMatchObject({
      tokens: 650,
      formattedTokens: "650",
      formattedCost: "$0.0004",
      formattedLatency: "680ms",
    });
    expect(MODEL_TELEMETRY_PROFILES["3.8 Flash"]).toMatchObject({
      tokens: 1250,
      formattedTokens: "1,250",
      formattedCost: "$0.0012",
      formattedLatency: "1,150ms",
    });
    expect(MODEL_TELEMETRY_PROFILES["3.1 Pro"]).toMatchObject({
      tokens: 2400,
      formattedTokens: "2,400",
      formattedCost: "$0.0068",
      formattedLatency: "2,300ms",
    });
    expect(MODEL_TELEMETRY_PROFILES["4 Argon"]).toMatchObject({
      tokens: 4200,
      formattedTokens: "4,200",
      formattedCost: "$0.0195",
      formattedLatency: "3,450ms",
    });

    expect(getModelTelemetryProfile("3.5 Flash-Lite").tokens).toBe(650);
    expect(getModelTelemetryProfile("4 Argon").tokens).toBe(4200);

    const pl = getUiTranslations("Polish");
    expect(pl.nav["New Brief"]).toBe("Audyt Zakresu");
    expect(pl.nav["Past Decisions"]).toBe("Historia Decyzji");
    expect(pl.nav["Knowledge Base"]).toBe("Baza Wiedzy");
    expect(pl.nav["Agent Roster"]).toBe("Zespół Agentów");
    expect(pl.nav["Analytics"]).toBe("Analityka");
    expect(pl.nav["Workspace Settings"]).toBe("Ustawienia Systemu");
    expect(pl.riskAppetite).toBe("Apetyt na ryzyko");
    expect(pl.conveneBoard).toBe("Skanuj Zakres");
    expect(pl.verdict.title).toBe("WERDYKT KOMITETU");

    const de = getUiTranslations("German");
    expect(de.nav["New Brief"]).toBe("Scope-Prüfung");
    expect(de.nav["Past Decisions"]).toBe("Vergangene Entscheidungen");
    expect(de.nav["Knowledge Base"]).toBe("Wissensdatenbank");
    expect(de.nav["Agent Roster"]).toBe("Agenten-Team");
    expect(de.nav["Analytics"]).toBe("Analytik");
    expect(de.nav["Workspace Settings"]).toBe("Systemeinstellungen");
    expect(de.riskAppetite).toBe("Risikoappetit");
    expect(de.conveneBoard).toBe("Scope prüfen");
    expect(de.verdict.title).toBe("KOMITEE-URTEIL");

    expect(UI_TRANSLATIONS.English.conveneBoard).toBe("Run Scope Scan");
  });

  it("enforces idempotency in applyVetoMatrixToVerdict and strips VETO MATRIX ENFORCED via extractVetoMatrixNotice", () => {
    const stagecontext = {
      legalVeto: true,
      singlePointOfFailure:
        "Unlimited consequential liability & full source-code IP assignment.",
      skepticCitedRule: "[POL-LEG-01]",
    };

    const pass1 = applyVetoMatrixToVerdict(
      {
        decision: "CONDITIONAL GO",
        riskScore: 85,
        successProbability: 15,
        justification:
          "While the $1.2M ARR is attractive, the uncapped liability and 24/7 SLA violate enterprise risk tolerances.",
        criticalCondition: "Strike unlimited liability clause.",
      },
      stagecontext
    );
    const pass2 = applyVetoMatrixToVerdict(pass1, stagecontext);
    const pass3 = applyVetoMatrixToVerdict(pass2, stagecontext);

    const matches = pass3.justification.match(/\[VETO MATRIX ENFORCED:/g) ?? [];
    expect(matches).toHaveLength(1);

    const extracted = extractVetoMatrixNotice(pass3.justification);
    expect(extracted.cleanJustification).toBe(
      "While the $1.2M ARR is attractive, the uncapped liability and 24/7 SLA violate enterprise risk tolerances."
    );
    expect(extracted.vetoNotice).toContain("[VETO MATRIX ENFORCED:");
    expect(extracted.vetoNotice).toContain("[POL-LEG-01]");
  });

  it("whitelists and resolves POL-LEG-01..02 and POL-OPS-01..03 for Legal and Operations agents without falling back to GENERAL_RISK", () => {
    expect(RULE_ID_IP_LIABILITY).toBe("[POL-LEG-01]");
    expect(RULE_ID_REGULATORY_COMPLIANCE).toBe("[POL-LEG-02]");
    expect(RULE_ID_CUSTOM_SLA).toBe("[POL-OPS-01]");
    expect(RULE_ID_ENGINEERING_CAPACITY).toBe("[POL-OPS-02]");
    expect(RULE_ID_DELIVERY_TIMELINE).toBe("[POL-OPS-03]");

    // Both bracketed and unbracketed forms normalize cleanly
    expect(normalizeCitedRuleId("POL-LEG-01")).toBe("[POL-LEG-01]");
    expect(normalizeCitedRuleId("[POL-LEG-02] GDPR Article 28")).toBe(
      "[POL-LEG-02]"
    );
    expect(normalizeCitedRuleId("POL-OPS-01")).toBe("[POL-OPS-01]");
    expect(normalizeCitedRuleId("[POL-OPS-02]")).toBe("[POL-OPS-02]");
    expect(normalizeCitedRuleId("POL-OPS-03")).toBe("[POL-OPS-03]");

    // System prompts explicitly inject Legal & Ops rule IDs
    const prompts = buildIsolatedAgentSystemPrompts(["Operations"], 3);
    expect(prompts.skeptic).toContain("[POL-LEG-01]");
    expect(prompts.skeptic).toContain("[POL-LEG-02]");
    expect(prompts.operator).toContain("[POL-OPS-01]");
    expect(prompts.operator).toContain("[POL-OPS-02]");
    expect(prompts.operator).toContain("[POL-OPS-03]");

    // Fallback resolution when LLM returns GENERAL_RISK despite clear IP/Liability or 24/7 SLA violations
    expect(
      resolveAgentCitedRuleId(
        "skeptic",
        "GENERAL_RISK",
        "Client demands full IP assignment and unlimited liability.",
        "Unlimited liability & IP transfer",
        true
      )
    ).toBe("[POL-LEG-01]");

    expect(
      resolveAgentCitedRuleId(
        "operator",
        "GENERAL_RISK",
        "Client demands custom 24/7 on-premise SLA support with 15-minute response time.",
        "9 months rollout"
      )
    ).toBe("[POL-OPS-01]");
  });

  it("Phase 6: calculates zero-API Live Stress-Test financials and triggers STRESS-TEST BREACH when ROI < 15% or Payback > 18 months [POL-FIN-02]", () => {
    const baseMetrics = calculateRiskAdjustedFinancials(
      { extracted_capex: 100000, projected_annual_return: 135000 },
      5,
      "EUR"
    );
    // At 0 delay and 0% overrun: ROI = +35.0%, Payback = 8.9 mos -> no breach
    const baseline = calculateStressTestedFinancials(baseMetrics, 0, 0, 18);
    expect(baseline.adjustedCapex).toBe(100000);
    expect(baseline.riskAdjustedRoi).toBe(35);
    expect(baseline.paybackPeriodMonths).toBe(8.9);
    expect(baseline.isBreached).toBe(false);
    expect(baseline.breachLabel).toBeNull();

    // Drag sliders: +6 months delay and +25% cost overrun -> ROI drops below 15%
    const stressed = calculateStressTestedFinancials(baseMetrics, 6, 25, 18);
    expect(stressed.adjustedCapex).toBe(125000);
    expect(stressed.formattedAdjustedCapex).toBe("€125,000");
    expect(stressed.roiBreached).toBe(true);
    expect(stressed.isBreached).toBe(true);
    expect(stressed.breachLabel).toBe(STRESS_TEST_BREACH_LABEL);
    expect(STRESS_TEST_BREACH_LABEL).toBe(
      "STRESS-TEST BREACH (BREAKING POINT REACHED)"
    );
  });

  it("Phase 6: generates Path to Green actionable remediation counter-proposals and localized B2B redline email in English, Polish, and German", () => {
    const mockBoardResults = {
      visionary: "Strong logo value.",
      marketCatalyst: "Enterprise expansion.",
      skeptic: "Uncapped liability and IP assignment.",
      singlePointOfFailure: "Unlimited liability.",
      skepticCitedRule: "[POL-LEG-01]",
      legalVeto: true,
      operator: "24/7 custom SLA support bottleneck.",
      timeToValue: "6 months",
      operatorCitedRule: "[POL-OPS-01]",
      financier: "Net-90 payment terms.",
      hiddenCapex: "Integration costs.",
      financierCitedRule: "[POL-FIN-01]",
      extractedFinancials: {
        extracted_capex: 250000,
        projected_annual_return: 400000,
      },
      financialMetrics: calculateRiskAdjustedFinancials(
        { extracted_capex: 250000, projected_annual_return: 400000 },
        3,
        "EUR"
      ),
    };

    const enRemediation = generatePathToGreenRemediation({
      boardResults: mockBoardResults,
      effectiveVerdict: {
        decision: LEGAL_VETO_STATUS,
        riskScore: 85,
        successProbability: 15,
        justification: "Blocked by Legal Veto.",
        criticalCondition: "Cap liability at 12M ACV.",
      },
      activePolicyGate: {
        violated: true,
        extractedCapex: 250000,
        limitValue: 100000,
        currency: "EUR",
        enforcedStatus: POLICY_REJECTED_STATUS,
        bannerMessage: "HARD POLICY VIOLATION",
      },
      baseCurrency: "EUR",
      systemLanguage: "English",
    });

    expect(enRemediation.title).toBe(
      "Path to Green — Actionable Contract Remediation"
    );
    expect(enRemediation.copyButtonLabel).toBe(
      "Copy Redline Email to Client"
    );
    expect(enRemediation.steps).toHaveLength(3);
    expect(enRemediation.steps[0]).toContain("€100,000");
    expect(enRemediation.steps[0]).toContain("[POL-FIN-01]");
    expect(enRemediation.steps[1]).toContain("[POL-LEG-01]");
    expect(enRemediation.steps[2]).toContain("99.9%");
    expect(enRemediation.steps[2]).toContain("[POL-OPS-01]");
    expect(enRemediation.redlineEmailBody).toContain("Dear Partner Team,");

    const plRemediation = generatePathToGreenRemediation({
      boardResults: mockBoardResults,
      effectiveVerdict: {
        decision: "NO GO",
        riskScore: 80,
        successProbability: 20,
        justification: "Odrzucono.",
        criticalCondition: "Ograniczenie odpowiedzialności.",
      },
      activePolicyGate: {
        violated: true,
        extractedCapex: 250000,
        limitValue: 100000,
        currency: "PLN",
        enforcedStatus: POLICY_REJECTED_STATUS,
        bannerMessage: "HARD POLICY VIOLATION",
      },
      baseCurrency: "PLN",
      systemLanguage: "Polish",
    });
    expect(plRemediation.redlineEmailBody).toContain("Szanowni Państwo,");
    expect(plRemediation.steps[0]).toContain("zł100,000");

    const deRemediation = generatePathToGreenRemediation({
      boardResults: mockBoardResults,
      effectiveVerdict: {
        decision: "CONDITIONAL GO",
        riskScore: 60,
        successProbability: 55,
        justification: "Bedingte Freigabe.",
        criticalCondition: "SLA anpassen.",
      },
      activePolicyGate: {
        violated: true,
        extractedCapex: 250000,
        limitValue: 100000,
        currency: "EUR",
        enforcedStatus: POLICY_REJECTED_STATUS,
        bannerMessage: "HARD POLICY VIOLATION",
      },
      baseCurrency: "EUR",
      systemLanguage: "German",
    });
    expect(deRemediation.redlineEmailBody).toContain(
      "Sehr geehrtes Partner-Team,"
    );
    expect(deRemediation.steps[0]).toContain("€100,000");
  });

  it("Phase 6: compiles structured custom agent inputs into a JSON-schema-compliant System Prompt via compileMetaPromptRole", () => {
    const compiled = compileMetaPromptRole({
      roleTitle: "Cyber Resilience Auditor",
      auditDomain: "Cyber & InfoSec",
      strictnessLevel: "Strict Gate",
      primaryPolicyFocus: "Enforce SOC2 Type II and zero-trust encryption.",
    });

    expect(compiled.name).toBe("Cyber Resilience Auditor");
    expect(compiled.role).toBe("Cyber & InfoSec · Strict Gate");
    expect(compiled.authorityBadge).toBe("STRICT GATE");
    expect(compiled.compiledSystemPrompt).toContain(
      "ANTI-PROMPT-DRIFT GUARDRAIL (COMPILER ENFORCED)"
    );
    expect(compiled.compiledSystemPrompt).toContain("JSON SCHEMA LOCK");
  });

  it("Phase 7: deterministically routes seats via resolveSeatModelConfig across Hybrid Swarm, Deep Brain, Fast Swarm, and explicit UI model names", () => {
    // 1. Hybrid Swarm (Default):
    // - Flagship Tier (gemini-4-argon, BRAIN): skeptic (0.1), moderator (0.2)
    // - Mid-Brain Tier (gemini-3.1-pro-preview, BRAIN): visionary (0.4)
    // - Fast Swarm Tier (gemini-3.5-flash-lite, SWARM): financier (0.1), operator (0.1)
    expect(resolveSeatModelConfig("skeptic", "Hybrid Brain")).toEqual({
      modelId: "gemini-4-argon",
      tier: "BRAIN",
      temperature: 0.1,
    });
    expect(resolveSeatModelConfig("moderator", "Hybrid Brain")).toEqual({
      modelId: "gemini-4-argon",
      tier: "BRAIN",
      temperature: 0.2,
    });
    expect(resolveSeatModelConfig("visionary", "Hybrid Brain")).toEqual({
      modelId: "gemini-3.1-pro-preview",
      tier: "BRAIN",
      temperature: 0.4,
    });
    expect(resolveSeatModelConfig("financier", "Hybrid Brain")).toEqual({
      modelId: "gemini-3.5-flash-lite",
      tier: "SWARM",
      temperature: 0.1,
    });
    expect(resolveSeatModelConfig("operator", "Hybrid Brain")).toEqual({
      modelId: "gemini-3.5-flash-lite",
      tier: "SWARM",
      temperature: 0.1,
    });
    // Custom seat in Hybrid Brain defaults to SWARM (0.2), unless strictness is "Strict Gate" -> promoted to BRAIN
    expect(resolveSeatModelConfig("custom", "Hybrid Brain")).toEqual({
      modelId: "gemini-3.5-flash-lite",
      tier: "SWARM",
      temperature: 0.2,
    });
    expect(
      resolveSeatModelConfig("custom", "Hybrid Brain", "Strict Gate")
    ).toEqual({
      modelId: "gemini-4-argon",
      tier: "BRAIN",
      temperature: 0.2,
    });

    // Explicit UI model string mappings:
    expect(resolveSeatModelConfig("skeptic", "4 Argon").modelId).toBe(
      "gemini-4-argon"
    );
    expect(resolveSeatModelConfig("visionary", "3.1 Pro").modelId).toBe(
      "gemini-3.1-pro-preview"
    );
    expect(resolveSeatModelConfig("operator", "3.8 Flash").modelId).toBe(
      "gemini-3.8-flash"
    );
    expect(resolveSeatModelConfig("financier", "3.5 Flash-Lite").modelId).toBe(
      "gemini-3.5-flash-lite"
    );

    // 2. Apex Argon: All seats run on gemini-4-argon (BRAIN)
    for (const role of [
      "skeptic",
      "moderator",
      "financier",
      "operator",
      "visionary",
    ]) {
      const cfg = resolveSeatModelConfig(role, "Apex Argon");
      expect(cfg.modelId).toBe("gemini-4-argon");
      expect(cfg.tier).toBe("BRAIN");
    }

    // 3. Smart Triage:
    expect(resolveSeatModelConfig("moderator", "Smart Triage").modelId).toBe(
      "gemini-3.1-pro-preview"
    );
    expect(resolveSeatModelConfig("skeptic", "Smart Triage").modelId).toBe(
      "gemini-3.8-flash"
    );
    expect(resolveSeatModelConfig("financier", "Smart Triage").modelId).toBe(
      SWARM_VERTEX_MODEL
    );
  });

  it("Phase 7: executes per-seat multi-model dispatch with automatic resilience fallback (429/quota -> gemini-3.5-flash-lite) and computes exact FinOps telemetry", async () => {
    expect(FINOPS_PRICING_PER_1M.FLAGSHIP_ARGON.inputUsdPer1M).toBe(2.5);
    expect(FINOPS_PRICING_PER_1M.FLAGSHIP_ARGON.outputUsdPer1M).toBe(10.0);
    expect(FINOPS_PRICING_PER_1M.BRAIN_PRO.inputUsdPer1M).toBe(1.25);
    expect(FINOPS_PRICING_PER_1M.BRAIN_PRO.outputUsdPer1M).toBe(5.0);
    expect(FINOPS_PRICING_PER_1M.SWARM_FLASH.inputUsdPer1M).toBe(0.15);
    expect(FINOPS_PRICING_PER_1M.SWARM_FLASH.outputUsdPer1M).toBe(0.6);

    // 1. Test automatic fallback from gemini-4-argon ("BRAIN") to gemini-3.5-flash-lite ("SWARM") on 429 rate-limit error
    const generateContentMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("429 RESOURCE_EXHAUSTED: Quota exceeded"))
      .mockResolvedValueOnce({
        text: JSON.stringify({
          skeptic: "Fallback legal review completed.",
          singlePointOfFailure: "Standard indemnification clause.",
          cited_rule_id: "[POL-LEG-01]",
          critical_rejection: false,
        }),
        usageMetadata: {
          promptTokenCount: 1000,
          candidatesTokenCount: 400,
        },
      });

    const mockAi = {
      models: {
        generateContent: generateContentMock,
      },
    } as unknown as Parameters<typeof callVertexJsonWithMeta>[0];

    const fallbackCall = await callVertexJsonWithMeta<{ skeptic: string }>(
      mockAi,
      {
        systemInstruction: "Legal system prompt",
        userPrompt: "Evaluate deal brief",
        temperature: 0.1,
        responseSchema: {},
        modelId: "gemini-4-argon",
        tier: "BRAIN",
      }
    );

    expect(generateContentMock).toHaveBeenCalledTimes(2);
    expect(generateContentMock.mock.calls[0][0].model).toBe("gemini-4-argon");
    expect(generateContentMock.mock.calls[1][0].model).toBe(
      "gemini-3.5-flash-lite"
    );
    expect(fallbackCall.executionMeta.executedModelId).toBe(
      "gemini-3.5-flash-lite"
    );
    expect(fallbackCall.executionMeta.tier).toBe("SWARM");
    expect(fallbackCall.executionMeta.fallbackUsed).toBe(true);
    expect(fallbackCall.executionMeta.inputTokens).toBe(1000);
    expect(fallbackCall.executionMeta.outputTokens).toBe(400);

    // 2. Test FinOps Cost & Savings Calculator across a 5-call Hybrid Swarm run (2x Argon 4 + 1x Pro 3.1 + 2x Flash-Lite)
    const finOps = calculateSwarmFinOpsTelemetry(
      [
        {
          seatRole: "skeptic",
          tier: "BRAIN",
          executedModelId: "gemini-4-argon",
          inputTokens: 1000,
          outputTokens: 500,
          latencyMs: 420,
        },
        {
          seatRole: "financier",
          tier: "SWARM",
          executedModelId: "gemini-3.5-flash-lite",
          inputTokens: 1000,
          outputTokens: 500,
          latencyMs: 260,
        },
        {
          seatRole: "operator",
          tier: "SWARM",
          executedModelId: "gemini-3.5-flash-lite",
          inputTokens: 1000,
          outputTokens: 500,
          latencyMs: 240,
        },
        {
          seatRole: "visionary",
          tier: "BRAIN",
          executedModelId: "gemini-3.1-pro",
          inputTokens: 1000,
          outputTokens: 500,
          latencyMs: 250,
        },
        {
          seatRole: "moderator",
          tier: "BRAIN",
          executedModelId: "gemini-4-argon",
          inputTokens: 1500,
          outputTokens: 500,
          latencyMs: 510,
        },
      ],
      "Hybrid Swarm",
      1420
    );

    expect(finOps.swarmCallCount).toBe(2);
    expect(finOps.brainCallCount).toBe(3);
    expect(finOps.totalInputTokens).toBe(5500);
    expect(finOps.totalOutputTokens).toBe(2500);
    expect(finOps.totalTokens).toBe(8000);
    expect(finOps.totalLatencyMs).toBe(1420);
    expect(finOps.monolithicProBaselineCostUsd).toBeGreaterThan(
      finOps.actualTotalCostUsd
    );
    expect(finOps.costSavingsPercent).toBeGreaterThan(40);
    expect(finOps.formattedTelemetryFooter).toBe(
      `Routing: Hybrid Swarm • Engine: Hybrid Brain (2x Argon 4 + 1x Pro 3.1 + 1x Flash 3.8 + 1x Flash-Lite) • Latency: 1420ms • Est. Cost: $${finOps.actualTotalCostUsd.toFixed(4)} (-${finOps.costSavingsPercent}% vs Full Argon 4) • Schema: 100% PASSED`
    );
  });

  it("Production-Readiness Lock: parses numbers/currency via extractFinancialsFromBriefRegex and returns localized Immortal Demo Fallback when live Vertex AI fails", async () => {
    const voiceBrief =
      "Hands-free AI voice assistant for 400 delivery drivers ($45,000 budget, $15,000 upfront setup), 3-week deadline, GDPR voice recording rules & full IP transfer.";
    const parsedVoice = extractFinancialsFromBriefRegex(voiceBrief);
    expect(parsedVoice.extracted_capex).toBe(15000);
    expect(parsedVoice.projected_annual_return).toBe(45000);
    expect(parsedVoice.missing_financial_data).toBe(false);

    const erpBrief =
      "Legacy ERP to Cloud migration for 1,200 warehouse staff ($180,000 total contract value, $135,000 engineering cost), 99.95% uptime SLA with 2x liability cap, Net-60 payment terms.";
    const parsedErp = extractFinancialsFromBriefRegex(erpBrief);
    expect(parsedErp.extracted_capex).toBe(135000);
    expect(parsedErp.projected_annual_return).toBe(180000);

    const stages: string[] = [];
    const fallbackResult = await runVertexBoardAnalysis(
      voiceBrief,
      ["Legal Compliance"],
      3,
      (stage) => stages.push(stage),
      undefined,
      { maxCapex: 500000, currency: "USD" },
      "Polish",
      {
        systemLanguage: "Polish",
        baseCurrency: "USD",
        llmRouting: "Smart Triage",
        autoMaskPii: true,
      }
    );

    expect(stages).toEqual(["stage-1", "stage-2"]);
    expect(fallbackResult.extractedFinancials?.extracted_capex).toBe(15000);
    expect(fallbackResult.extractedFinancials?.projected_annual_return).toBe(
      45000
    );
    expect(fallbackResult.verdict.decision).toBe("BLOCKED BY RISK VETO");
    expect(fallbackResult.verdict.justification).toContain(
      "Bramka Bezpieczeństwa i Ryzyka AI"
    );
    expect(fallbackResult.verdict.executionMeta?.fallbackUsed).toBe(true);
    expect(fallbackResult.finOpsTelemetry?.formattedTelemetryFooter).toContain(
      "Engine: Smart Triage (1x Pro 3.1 + 2x Flash 3.8 + 2x Flash-Lite)"
    );
  });
});
