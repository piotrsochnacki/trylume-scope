import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  FINOPS_PRICING_PER_1M,
  MODEL_TELEMETRY_PROFILES,
  calculateSwarmFinOpsTelemetry,
  formatPolicyCurrency,
  getCurrencySymbol,
  getModelTelemetryProfile,
  resolveSeatModelConfig,
  type BaseCurrency,
  type LlmRoutingModel,
  type ModelTelemetryProfile,
  type SeatExecutionMeta,
  type SeatModelConfig,
  type SeatTier,
  type SwarmFinOpsTelemetry,
  type SystemLanguage,
} from "@/services/vertexBoardService";

export {
  FINOPS_PRICING_PER_1M,
  MODEL_TELEMETRY_PROFILES,
  calculateSwarmFinOpsTelemetry,
  getModelTelemetryProfile,
  resolveSeatModelConfig,
  type ModelTelemetryProfile,
  type SeatExecutionMeta,
  type SeatModelConfig,
  type SeatTier,
  type SwarmFinOpsTelemetry,
};

export const WORKSPACE_SETTINGS_STORAGE_KEY =
  "trylume-board-workspace-settings";

export type LegalVetoSensitivity = "Lenient" | "Standard" | "Strict";

export type NavTabId =
  | "New Brief"
  | "Past Decisions"
  | "Knowledge Base"
  | "Agent Roster"
  | "Analytics"
  | "Workspace Settings"
  | "Help & User Manual";

export interface UiTranslationDictionary {
  nav: Record<NavTabId, string>;
  helpButton: string;
  tags: {
    "GTM Strategy": string;
    "Financial Risk": string;
    Operations: string;
  };
  riskAppetite: string;
  defensive: string;
  aggressive: string;
  briefPlaceholder: string;
  uploadDocuments: string;
  conveneBoard: string;
  conveningBoard: string;
  footerStatusIdle: string;
  footerStatusStage1: string;
  footerStatusStage2: string;
  agents: {
    skepticTitle: string;
    skepticDesc: string;
    skepticBadge: string;
    visionaryTitle: string;
    visionaryDesc: string;
    visionaryBadge: string;
    operatorTitle: string;
    operatorDesc: string;
    operatorBadge: string;
    financierTitle: string;
    financierDesc: string;
    financierBadge: string;
    singlePointOfFailure: string;
    vetoExercised: string;
    marketCatalyst: string;
    timeToValue: string;
    adjustedCapex: string;
    riskAdjustedRoi: string;
    paybackPeriod: string;
    hiddenCapex: string;
    deterministicVerified: string;
  };
  verdict: {
    title: string;
    riskScore: string;
    successProbability: string;
    criticalCondition: string;
    emptyState: string;
    exportSalesforce: string;
    logVetoSalesforce: string;
    copyRedlineEmail: string;
    redlineCopiedToast: string;
    exportJira: string;
    blockedByRiskVeto: string;
    vetoGateName: string;
  };
  settings: {
    title: string;
    subtitle: string;
    sectionLocalization: string;
    systemLanguageLabel: string;
    systemLanguageDesc: string;
    baseCurrencyLabel: string;
    baseCurrencyDesc: string;
    sectionAiTelemetry: string;
    llmRoutingLabel: string;
    llmRoutingDesc: string;
    targetLatencyLabel: string;
    enableTelemetryLabel: string;
    enableTelemetryDesc: string;
    sectionIntegrations: string;
    salesforceLabel: string;
    salesforceDesc: string;
    jiraLabel: string;
    jiraDesc: string;
    applyButton: string;
    appliedToast: string;
  };
  help: {
    title: string;
    subtitle: string;
    aboutHeading: string;
    aboutBody: string;
    manualHeading: string;
    bulletKnowledgeTitle: string;
    bulletRiskTitle: string;
    bulletSubmitTitle: string;
  };
}

export const UI_TRANSLATIONS: Record<
  "English" | "Polish" | "German",
  UiTranslationDictionary
> = {
  English: {
    nav: {
      "New Brief": "Scope Audit",
      "Past Decisions": "Past Decisions",
      "Knowledge Base": "Knowledge Base",
      "Agent Roster": "Agent Roster",
      Analytics: "Analytics",
      "Workspace Settings": "Workspace Settings",
      "Help & User Manual": "Help & User Manual",
    },
    helpButton: "Help & User Manual",
    tags: {
      "GTM Strategy": "GTM Strategy",
      "Financial Risk": "Financial Risk",
      Operations: "Operations",
    },
    riskAppetite: "Risk Appetite",
    defensive: "Defensive",
    aggressive: "Aggressive",
    briefPlaceholder: "Audit project scope with TryLume...",
    uploadDocuments: "Attach supporting documents (PDF, Word)",
    conveneBoard: "Run Scope Scan",
    conveningBoard: "Scanning project scope...",
    footerStatusIdle: "Multi-agent parallel debate",
    footerStatusStage1: "Step 1/2 · Parallel isolated threads active",
    footerStatusStage2: "Step 2/2 · Moderator debate synthesis active",
    agents: {
      skepticTitle: "Security & AI Risk Gate",
      skepticDesc:
        "Audits data-privacy (GDPR), integration safety, and guards against AI hallucinations.",
      skepticBadge: "VETO POWER",
      visionaryTitle: "Business Value & Upside",
      visionaryDesc:
        "Assesses if this custom project can be componentized into reusable core features.",
      visionaryBadge: "ADVISORY VOTE",
      operatorTitle: "Timeline & Delivery Reality",
      operatorDesc:
        "Compares requested deadline against actual engineering capacity.",
      operatorBadge: "DELIVERY CHECK",
      financierTitle: "Budget & Effort Estimator",
      financierDesc:
        "Extracts proposed budgets and calculates real profit margins via TS engine.",
      financierBadge: "QUANTITATIVE GATE",
      singlePointOfFailure: "Single Point of Failure",
      vetoExercised: "VETO EXERCISED",
      marketCatalyst: "Market Catalyst",
      timeToValue: "Time to Value",
      adjustedCapex: "Adjusted CAPEX",
      riskAdjustedRoi: "Risk-Adjusted ROI",
      paybackPeriod: "Payback Period",
      hiddenCapex: "Hidden CAPEX",
      deterministicVerified: "Deterministic Engine Verified",
    },
    verdict: {
      title: "THE VERDICT",
      riskScore: "Risk Score",
      successProbability: "Success Probability",
      criticalCondition: "Critical Condition",
      emptyState:
        "Awaiting project brief, custom feature request, or deployment scope to run feasibility review...",
      exportSalesforce: "Export to Salesforce",
      logVetoSalesforce: "Log Veto in Salesforce",
      copyRedlineEmail: "Copy Redline Email",
      redlineCopiedToast: "Redline counter-proposal email copied to clipboard",
      exportJira: "Export to Jira",
      blockedByRiskVeto: "BLOCKED BY RISK VETO",
      vetoGateName: "Security & AI Risk Gate",
    },
    settings: {
      title: "Workspace Settings",
      subtitle:
        "Configure operational baselines, AI security guardrails, ecosystem integrations, and FinOps controls.",
      sectionLocalization: "Operational & Financial Baselines",
      systemLanguageLabel: "System Language",
      systemLanguageDesc:
        "Choose the default language for the app interface and project scope reports.",
      baseCurrencyLabel: "Base Currency",
      baseCurrencyDesc:
        "Select the default currency used for budgets, profit margins, and limits.",
      sectionAiTelemetry: "Security & AI Guardrails",
      llmRoutingLabel: "Default LLM Routing Mode",
      llmRoutingDesc:
        "For new sessions — select the default Progressive Intelligence routing mode.",
      targetLatencyLabel: "Target Latency",
      enableTelemetryLabel: "Enable Developer Telemetry",
      enableTelemetryDesc:
        "Show execution latency and token costs on reports",
      sectionIntegrations: "Ecosystem Integrations",
      salesforceLabel: "Salesforce CRM Sync",
      salesforceDesc:
        "Show a one-click button to sync completed verdicts to Salesforce.",
      jiraLabel: "Jira Issue Export",
      jiraDesc:
        "Show a one-click button to export project scope follow-up tasks to Jira.",
      applyButton: "Apply Settings",
      appliedToast: "Workspace settings applied successfully",
    },
    help: {
      title: "Help & User Manual",
      subtitle: "Automated Project Feasibility & Scope Creep Scanner",
      aboutHeading: "What is TryLume Scope?",
      aboutBody:
        "TryLume Scope is an automated Project Feasibility & Scope Creep Scanner built for team leaders, project managers, and operations directors. Before your team signs off on a new custom client request, engineering integration, or tight deployment deadline, paste the brief here. In seconds, a virtual committee of four specialized AI reviewers audits the proposal from every angle, protecting your team from taking on unrealistic, unprofitable, or high-risk projects.",
      manualHeading: "The 4-Way Feasibility Check",
      bulletKnowledgeTitle: "Knowledge Base:",
      bulletRiskTitle: "Caution Slider (Risk Appetite 1–5):",
      bulletSubmitTitle: "Paste the Brief:",
    },
  },
  Polish: {
    nav: {
      "New Brief": "Audyt Zakresu",
      "Past Decisions": "Historia Decyzji",
      "Knowledge Base": "Baza Wiedzy",
      "Agent Roster": "Zespół Agentów",
      Analytics: "Analityka",
      "Workspace Settings": "Ustawienia Systemu",
      "Help & User Manual": "Pomoc i Instrukcja",
    },
    helpButton: "Pomoc i Instrukcja",
    tags: {
      "GTM Strategy": "Strategia GTM",
      "Financial Risk": "Ryzyko Finansowe",
      Operations: "Operacje",
    },
    riskAppetite: "Apetyt na ryzyko",
    defensive: "Defensywny",
    aggressive: "Agresywny",
    briefPlaceholder: "Prześwietl projekt w TryLume Scope...",
    uploadDocuments: "Załącz dokumenty pomocnicze (PDF, Word)",
    conveneBoard: "Skanuj Zakres",
    conveningBoard: "Analiza zakresu...",
    footerStatusIdle: "Wieloagentowa debata równoległa",
    footerStatusStage1: "Krok 1/2 · Równoległe izolowane wątki aktywne",
    footerStatusStage2: "Krok 2/2 · Synteza debaty moderatora aktywna",
    agents: {
      skepticTitle: "Bramka Bezpieczeństwa i Ryzyka AI",
      skepticDesc:
        "Audytuje ryzyko ochrony danych (RODO/GDPR), bezpieczeństwo integracji oraz chroni przed halucynacjami AI. Posiada Prawo Weta.",
      skepticBadge: "PRAWO WETA",
      visionaryTitle: "Korzyści i Potencjał Klienta",
      visionaryDesc:
        "Analizuje długoterminową wartość, oceniając, czy wypracowane rozwiązanie można ponownie wykorzystać u przyszłych klientów.",
      visionaryBadge: "GŁOS DORADCZY",
      operatorTitle: "Wydolność Zespołu i Terminy",
      operatorDesc:
        "Porównuje wymagany przez klienta termin z realnymi możliwościami zespołu inżynieryjnego i zasobami utrzymaniowymi po wdrożeniu.",
      operatorBadge: "WERYFIKACJA SLA",
      financierTitle: "Estymator Budżetu i Pracochłonności",
      financierDesc:
        "Wyciąga proponowane budżety i wymagane godziny. Niezawodny silnik kodowy wylicza realne marże zysku i symulacje opóźnień.",
      financierBadge: "BRAMKA ILOŚCIOWA",
      singlePointOfFailure: "Kluczowy Punkt Awarii",
      vetoExercised: "WETO WYKONANE",
      marketCatalyst: "Katalizator Rynkowy",
      timeToValue: "Czas Wdrożenia",
      adjustedCapex: "Skorygowany CAPEX",
      riskAdjustedRoi: "ROI Skorygowane o Ryzyko",
      paybackPeriod: "Okres Zwrotu",
      hiddenCapex: "Ukryty CAPEX",
      deterministicVerified: "Zweryfikowano Silnikiem Deterministycznym",
    },
    verdict: {
      title: "WERDYKT KOMITETU",
      riskScore: "Poziom Ryzyka",
      successProbability: "Prawdopodobieństwo Sukcesu",
      criticalCondition: "Warunek Krytyczny",
      emptyState:
        "Oczekiwanie na opis projektu, wymagania funkcjonalne lub harmonogram wdrożenia do analizy TryLume Scope...",
      exportSalesforce: "Eksportuj do Salesforce",
      logVetoSalesforce: "Zarejestruj Weto w Salesforce",
      copyRedlineEmail: "Kopiuj E-mail z Redline",
      redlineCopiedToast: "Skopiowano wiadomość z kontrofertą Redline do schowka",
      exportJira: "Eksportuj do Jira",
      blockedByRiskVeto: "BLOCKED BY RISK VETO",
      vetoGateName: "Bramka Bezpieczeństwa i Ryzyka AI",
    },
    settings: {
      title: "Ustawienia Systemu",
      subtitle:
        "Skonfiguruj ustawienia regionalne, routing AI oraz integracje.",
      sectionLocalization: "Lokalizacja",
      systemLanguageLabel: "Język Systemu",
      systemLanguageDesc:
        "Domyślny język interfejsu oraz syntezy komitetu dla generowanych raportów.",
      baseCurrencyLabel: "Waluta Bazowa",
      baseCurrencyDesc:
        "Waluta raportowania dla limitów CAPEX, modeli zwrotu oraz bramek polityk.",
      sectionAiTelemetry: "Silnik AI i Telemetria",
      llmRoutingLabel: "Routing Modelu LLM",
      llmRoutingDesc:
        "Wybierz główny tryb routingu Progressive Intelligence dla czterech recenzentów TryLume Scope.",
      targetLatencyLabel: "Docelowe Opóźnienie (Latency)",
      enableTelemetryLabel: "Włącz Telemetrię Deweloperską",
      enableTelemetryDesc:
        "Pokazuj czas wykonania oraz koszty tokenów w raportach",
      sectionIntegrations: "Integracje",
      salesforceLabel: "Synchronizacja Salesforce CRM",
      salesforceDesc:
        "Automatycznie dołączaj werdykty TryLume Scope i cytowania reguł do rekordów szans sprzedaży.",
      jiraLabel: "Eksport Zgłoszeń Jira",
      jiraDesc:
        "Automatycznie twórz zadania naprawcze w przypadku blokady SLA lub Weta Ryzyka.",
      applyButton: "Zastosuj Ustawienia",
      appliedToast:
        "Workspace settings applied successfully · Ustawienia systemu zastosowane",
    },
    help: {
      title: "Przewodnik TryLume Scope",
      subtitle: "Automatyczny Skaner Wykonalności Projektów i Scope Creep",
      aboutHeading: "Czym jest TryLume Scope?",
      aboutBody:
        "TryLume Scope to automatyczny skaner wykonalności projektów i rozrostu zakresu (Scope Creep), stworzony dla liderów zespołów, kierowników projektów i dyrektorów operacyjnych. W ciągu kilku sekund wirtualny komitet czterech wyspecjalizowanych recenzentów AI audytuje wniosek pod każdym kątem, chroniąc zespół przed nierealistycznymi, nierentownymi lub ryzykownymi projektami.",
      manualHeading: "Instrukcja Użytkownika",
      bulletKnowledgeTitle: "Baza Wiedzy:",
      bulletRiskTitle: "Suwak Apetytu na Ryzyko:",
      bulletSubmitTitle: "Składanie Wniosku:",
    },
  },
  German: {
    nav: {
      "New Brief": "Scope-Prüfung",
      "Past Decisions": "Vergangene Entscheidungen",
      "Knowledge Base": "Wissensdatenbank",
      "Agent Roster": "Agenten-Team",
      Analytics: "Analytik",
      "Workspace Settings": "Systemeinstellungen",
      "Help & User Manual": "Hilfe & Handbuch",
    },
    helpButton: "Hilfe & Handbuch",
    tags: {
      "GTM Strategy": "GTM-Strategie",
      "Financial Risk": "Finanzrisiko",
      Operations: "Betrieb & SLA",
    },
    riskAppetite: "Risikoappetit",
    defensive: "Defensiv",
    aggressive: "Aggressiv",
    briefPlaceholder: "Projektumfang mit TryLume prüfen...",
    uploadDocuments: "Begleitdokumente anhängen (PDF, Word)",
    conveneBoard: "Scope prüfen",
    conveningBoard: "Scope wird geprüft...",
    footerStatusIdle: "Parallele Multi-Agenten-Debatte",
    footerStatusStage1: "Schritt 1/2 · Parallele isolierte Threads aktiv",
    footerStatusStage2: "Schritt 2/2 · Moderator-Debattensynthese aktiv",
    agents: {
      skepticTitle: "Sicherheits- & KI-Risiko-Gate",
      skepticDesc:
        "Prüft Datenschutzrisiken (DSGVO/GDPR), Integrationssicherheit und schützt vor KI-Halluzinationen. Besitzt Vetorecht.",
      skepticBadge: "VETORECHT",
      visionaryTitle: "Geschäftswert & Potenzial",
      visionaryDesc:
        "Analysiert den langfristigen Wert und prüft, ob die Arbeit für künftige Kunden wiederverwendbar ist oder eine Ablenkung darstellt.",
      visionaryBadge: "BERATENDE STIMME",
      operatorTitle: "Teamkapazität & Zeitplan",
      operatorDesc:
        "Vergleicht die vom Kunden geforderte Frist mit der tatsächlichen Engineering-Kapazität und den Wartungsressourcen nach dem Start.",
      operatorBadge: "LIEFERPRÜFUNG",
      financierTitle: "Budget- & Aufwandsrechner",
      financierDesc:
        "Extrahiert vorgeschlagene Budgets und erforderliche Stunden. Eine zuverlässige Code-Engine berechnet reale Gewinnmargen und Verzögerungsszenarien.",
      financierBadge: "QUANTITATIVES GATE",
      singlePointOfFailure: "Kritischer Ausfallpunkt",
      vetoExercised: "VETO EINGELEGT",
      marketCatalyst: "Marktkatalysator",
      timeToValue: "Time-to-Value",
      adjustedCapex: "Bereinigter CAPEX",
      riskAdjustedRoi: "Risikobereinigter ROI",
      paybackPeriod: "Amortisationszeit",
      hiddenCapex: "Versteckter CAPEX",
      deterministicVerified: "Deterministisch Verifiziert",
    },
    verdict: {
      title: "KOMITEE-URTEIL",
      riskScore: "Risikowert",
      successProbability: "Erfolgswahrscheinlichkeit",
      criticalCondition: "Kritische Bedingung",
      emptyState:
        "Warten auf Projektbeschreibung, Funktionsumfang oder Bereitstellungsplan zur Scope-Prüfung...",
      exportSalesforce: "Nach Salesforce exportieren",
      logVetoSalesforce: "Veto in Salesforce protokollieren",
      copyRedlineEmail: "Redline-E-Mail kopieren",
      redlineCopiedToast: "Redline-Gegenvorschlag in die Zwischenablage kopiert",
      exportJira: "Nach Jira exportieren",
      blockedByRiskVeto: "BLOCKED BY RISK VETO",
      vetoGateName: "Sicherheits- & KI-Risiko-Gate",
    },
    settings: {
      title: "Systemeinstellungen",
      subtitle:
        "Regionale Standards, KI-Routing und Integrationen konfigurieren.",
      sectionLocalization: "Lokalisierung",
      systemLanguageLabel: "Systemsprache",
      systemLanguageDesc:
        "Standardsprache für Benutzeroberfläche und Executive-Synthese.",
      baseCurrencyLabel: "Basiswährung",
      baseCurrencyDesc:
        "Berichtswährung für CAPEX-Schwellenwerte, Renditemodelle und Policy-Gates.",
      sectionAiTelemetry: "KI-Engine & Telemetrie",
      llmRoutingLabel: "LLM-Routing",
      llmRoutingDesc:
        "Wählen Sie die Progressive-Intelligence-Routing-Stufe für die vier TryLume-Scope-Prüfer.",
      targetLatencyLabel: "Ziel-Latenz (Target Latency)",
      enableTelemetryLabel: "Entwickler-Telemetrie aktivieren",
      enableTelemetryDesc:
        "Ausführungslatenz und Token-Kosten in Berichten anzeigen",
      sectionIntegrations: "Integrationen",
      salesforceLabel: "Salesforce CRM-Synchronisierung",
      salesforceDesc:
        "TryLume-Scope-Urteile und Regelzitate automatisch an Enterprise-Opportunity-Datensätze anhängen.",
      jiraLabel: "Jira-Ticket-Export",
      jiraDesc:
        "Automatisch Abhilfetickets erstellen, wenn SLA-Engpässe oder ein Risiko-Veto ausgelöst werden.",
      applyButton: "Einstellungen anwenden",
      appliedToast:
        "Workspace settings applied successfully · Systemeinstellungen angewendet",
    },
    help: {
      title: "TryLume Scope Handbuch",
      subtitle: "Automatisierter Projekt-Machbarkeits- & Scope-Creep-Scanner",
      aboutHeading: "Was ist TryLume Scope?",
      aboutBody:
        "TryLume Scope ist ein automatisierter Projekt-Machbarkeits- und Scope-Creep-Scanner für Teamleiter, Projektmanager und Operations Directors. In Sekundenschnelle prüft ein virtuelles Komitee aus vier spezialisierten KI-Prüfern den Projektantrag aus jedem Blickwinkel und schützt Ihr Team vor unrealistischen, unrentablen oder risikoreichen Projekten.",
      manualHeading: "Benutzerhandbuch",
      bulletKnowledgeTitle: "Wissensdatenbank:",
      bulletRiskTitle: "Risikoappetit-Regler:",
      bulletSubmitTitle: "Antrag einreichen:",
    },
  },
};

export function getUiTranslations(
  language: SystemLanguage = "English"
): UiTranslationDictionary {
  if (language === "Polish") return UI_TRANSLATIONS.Polish;
  if (language === "German") return UI_TRANSLATIONS.German;
  return UI_TRANSLATIONS.English;
}

export interface WorkspaceSettingsState {
  systemLanguage: SystemLanguage;
  baseCurrency: BaseCurrency;
  llmRouting: LlmRoutingModel;
  enableDeveloperTelemetry: boolean;
  salesforceCrmSync: boolean;
  jiraIssueExport: boolean;
  defaultEngineeringRate?: number;
  minAcceptableMarginPct?: number;
  defaultScopeCreepBufferPct?: number;
  autoMaskPii?: boolean;
  legalVetoSensitivity?: LegalVetoSensitivity;
  slackAutoAlertOnVeto?: boolean;
  confluenceNotionSync?: boolean;
  monthlyTokenBudgetLimit?: number;
  forceSmartTriageForJuniorPms?: boolean;
}

export interface WorkspaceSettingsContextValue extends WorkspaceSettingsState {
  defaultEngineeringRate: number;
  minAcceptableMarginPct: number;
  defaultScopeCreepBufferPct: number;
  autoMaskPii: boolean;
  legalVetoSensitivity: LegalVetoSensitivity;
  slackAutoAlertOnVeto: boolean;
  confluenceNotionSync: boolean;
  monthlyTokenBudgetLimit: number;
  forceSmartTriageForJuniorPms: boolean;
  setSystemLanguage: (language: SystemLanguage) => void;
  setBaseCurrency: (currency: BaseCurrency) => void;
  setLlmRouting: (model: LlmRoutingModel) => void;
  setEnableDeveloperTelemetry: (
    value: boolean | ((prev: boolean) => boolean)
  ) => void;
  setSalesforceCrmSync: (
    value: boolean | ((prev: boolean) => boolean)
  ) => void;
  setJiraIssueExport: (value: boolean | ((prev: boolean) => boolean)) => void;
  setDefaultEngineeringRate: (rate: number) => void;
  setMinAcceptableMarginPct: (margin: number) => void;
  setDefaultScopeCreepBufferPct: (buffer: number) => void;
  setAutoMaskPii: (value: boolean | ((prev: boolean) => boolean)) => void;
  setLegalVetoSensitivity: (level: LegalVetoSensitivity) => void;
  setSlackAutoAlertOnVeto: (
    value: boolean | ((prev: boolean) => boolean)
  ) => void;
  setConfluenceNotionSync: (
    value: boolean | ((prev: boolean) => boolean)
  ) => void;
  setMonthlyTokenBudgetLimit: (budget: number) => void;
  setForceSmartTriageForJuniorPms: (
    value: boolean | ((prev: boolean) => boolean)
  ) => void;
  applySettings: (next: WorkspaceSettingsState) => void;
  currencySymbol: string;
  formatCurrency: (amount: number) => string;
  activeModelProfile: ModelTelemetryProfile;
  resolveSeatModel: (seatRole: string, customStrictness?: string) => SeatModelConfig;
  t: UiTranslationDictionary;
}

export const DEFAULT_WORKSPACE_SETTINGS: Required<WorkspaceSettingsState> = {
  systemLanguage: "English",
  baseCurrency: "USD",
  llmRouting: "Hybrid Brain",
  enableDeveloperTelemetry: true,
  salesforceCrmSync: true,
  jiraIssueExport: false,
  defaultEngineeringRate: 85,
  minAcceptableMarginPct: 25,
  defaultScopeCreepBufferPct: 15,
  autoMaskPii: true,
  legalVetoSensitivity: "Strict",
  slackAutoAlertOnVeto: true,
  confluenceNotionSync: false,
  monthlyTokenBudgetLimit: 2500,
  forceSmartTriageForJuniorPms: false,
};

interface InternalWorkspaceSettingsContextValue
  extends WorkspaceSettingsContextValue {
  __hasProvider?: boolean;
}

const WorkspaceSettingsContext =
  createContext<InternalWorkspaceSettingsContextValue>({
    ...DEFAULT_WORKSPACE_SETTINGS,
    setSystemLanguage: () => {},
    setBaseCurrency: () => {},
    setLlmRouting: () => {},
    setEnableDeveloperTelemetry: () => {},
    setSalesforceCrmSync: () => {},
    setJiraIssueExport: () => {},
    setDefaultEngineeringRate: () => {},
    setMinAcceptableMarginPct: () => {},
    setDefaultScopeCreepBufferPct: () => {},
    setAutoMaskPii: () => {},
    setLegalVetoSensitivity: () => {},
    setSlackAutoAlertOnVeto: () => {},
    setConfluenceNotionSync: () => {},
    setMonthlyTokenBudgetLimit: () => {},
    setForceSmartTriageForJuniorPms: () => {},
    applySettings: () => {},
    currencySymbol: getCurrencySymbol(DEFAULT_WORKSPACE_SETTINGS.baseCurrency),
    formatCurrency: (amount: number) =>
      formatPolicyCurrency(amount, DEFAULT_WORKSPACE_SETTINGS.baseCurrency),
    activeModelProfile: getModelTelemetryProfile(
      DEFAULT_WORKSPACE_SETTINGS.llmRouting
    ),
    resolveSeatModel: (seatRole: string, customStrictness?: string) =>
      resolveSeatModelConfig(
        seatRole,
        DEFAULT_WORKSPACE_SETTINGS.llmRouting,
        customStrictness
      ),
    t: getUiTranslations(DEFAULT_WORKSPACE_SETTINGS.systemLanguage),
    __hasProvider: false,
  });

export interface WorkspaceSettingsProviderProps {
  children: ReactNode;
  initialSettings?: Partial<WorkspaceSettingsState>;
}

export function WorkspaceSettingsProvider({
  children,
  initialSettings,
}: WorkspaceSettingsProviderProps) {
  const parentContext = useContext(WorkspaceSettingsContext);

  const [settings, setSettings] = useState<Required<WorkspaceSettingsState>>(() => ({
    systemLanguage:
      initialSettings?.systemLanguage ??
      DEFAULT_WORKSPACE_SETTINGS.systemLanguage,
    baseCurrency:
      initialSettings?.baseCurrency ?? DEFAULT_WORKSPACE_SETTINGS.baseCurrency,
    llmRouting:
      initialSettings?.llmRouting ?? DEFAULT_WORKSPACE_SETTINGS.llmRouting,
    enableDeveloperTelemetry:
      initialSettings?.enableDeveloperTelemetry ??
      DEFAULT_WORKSPACE_SETTINGS.enableDeveloperTelemetry,
    salesforceCrmSync:
      initialSettings?.salesforceCrmSync ??
      DEFAULT_WORKSPACE_SETTINGS.salesforceCrmSync,
    jiraIssueExport:
      initialSettings?.jiraIssueExport ??
      DEFAULT_WORKSPACE_SETTINGS.jiraIssueExport,
    defaultEngineeringRate:
      initialSettings?.defaultEngineeringRate ??
      DEFAULT_WORKSPACE_SETTINGS.defaultEngineeringRate,
    minAcceptableMarginPct:
      initialSettings?.minAcceptableMarginPct ??
      DEFAULT_WORKSPACE_SETTINGS.minAcceptableMarginPct,
    defaultScopeCreepBufferPct:
      initialSettings?.defaultScopeCreepBufferPct ??
      DEFAULT_WORKSPACE_SETTINGS.defaultScopeCreepBufferPct,
    autoMaskPii:
      initialSettings?.autoMaskPii ??
      DEFAULT_WORKSPACE_SETTINGS.autoMaskPii,
    legalVetoSensitivity:
      initialSettings?.legalVetoSensitivity ??
      DEFAULT_WORKSPACE_SETTINGS.legalVetoSensitivity,
    slackAutoAlertOnVeto:
      initialSettings?.slackAutoAlertOnVeto ??
      DEFAULT_WORKSPACE_SETTINGS.slackAutoAlertOnVeto,
    confluenceNotionSync:
      initialSettings?.confluenceNotionSync ??
      DEFAULT_WORKSPACE_SETTINGS.confluenceNotionSync,
    monthlyTokenBudgetLimit:
      initialSettings?.monthlyTokenBudgetLimit ??
      DEFAULT_WORKSPACE_SETTINGS.monthlyTokenBudgetLimit,
    forceSmartTriageForJuniorPms:
      initialSettings?.forceSmartTriageForJuniorPms ??
      DEFAULT_WORKSPACE_SETTINGS.forceSmartTriageForJuniorPms,
  }));

  // Persist settings to localStorage for session continuity
  useEffect(() => {
    try {
      window.localStorage.setItem(
        WORKSPACE_SETTINGS_STORAGE_KEY,
        JSON.stringify(settings)
      );
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [settings]);

  const setSystemLanguage = useCallback((systemLanguage: SystemLanguage) => {
    setSettings((prev) => ({ ...prev, systemLanguage }));
  }, []);

  const setBaseCurrency = useCallback((baseCurrency: BaseCurrency) => {
    setSettings((prev) => ({ ...prev, baseCurrency }));
  }, []);

  const setLlmRouting = useCallback((llmRouting: LlmRoutingModel) => {
    setSettings((prev) => ({ ...prev, llmRouting }));
  }, []);

  const setEnableDeveloperTelemetry = useCallback(
    (value: boolean | ((prev: boolean) => boolean)) => {
      setSettings((prev) => ({
        ...prev,
        enableDeveloperTelemetry:
          typeof value === "function"
            ? value(prev.enableDeveloperTelemetry)
            : value,
      }));
    },
    []
  );

  const setSalesforceCrmSync = useCallback(
    (value: boolean | ((prev: boolean) => boolean)) => {
      setSettings((prev) => ({
        ...prev,
        salesforceCrmSync:
          typeof value === "function" ? value(prev.salesforceCrmSync) : value,
      }));
    },
    []
  );

  const setJiraIssueExport = useCallback(
    (value: boolean | ((prev: boolean) => boolean)) => {
      setSettings((prev) => ({
        ...prev,
        jiraIssueExport:
          typeof value === "function" ? value(prev.jiraIssueExport) : value,
      }));
    },
    []
  );

  const setDefaultEngineeringRate = useCallback(
    (defaultEngineeringRate: number) => {
      setSettings((prev) => ({ ...prev, defaultEngineeringRate }));
    },
    []
  );

  const setMinAcceptableMarginPct = useCallback(
    (minAcceptableMarginPct: number) => {
      setSettings((prev) => ({ ...prev, minAcceptableMarginPct }));
    },
    []
  );

  const setDefaultScopeCreepBufferPct = useCallback(
    (defaultScopeCreepBufferPct: number) => {
      setSettings((prev) => ({ ...prev, defaultScopeCreepBufferPct }));
    },
    []
  );

  const setAutoMaskPii = useCallback(
    (value: boolean | ((prev: boolean) => boolean)) => {
      setSettings((prev) => ({
        ...prev,
        autoMaskPii:
          typeof value === "function" ? value(prev.autoMaskPii) : value,
      }));
    },
    []
  );

  const setLegalVetoSensitivity = useCallback(
    (legalVetoSensitivity: LegalVetoSensitivity) => {
      setSettings((prev) => ({ ...prev, legalVetoSensitivity }));
    },
    []
  );

  const setSlackAutoAlertOnVeto = useCallback(
    (value: boolean | ((prev: boolean) => boolean)) => {
      setSettings((prev) => ({
        ...prev,
        slackAutoAlertOnVeto:
          typeof value === "function"
            ? value(prev.slackAutoAlertOnVeto)
            : value,
      }));
    },
    []
  );

  const setConfluenceNotionSync = useCallback(
    (value: boolean | ((prev: boolean) => boolean)) => {
      setSettings((prev) => ({
        ...prev,
        confluenceNotionSync:
          typeof value === "function"
            ? value(prev.confluenceNotionSync)
            : value,
      }));
    },
    []
  );

  const setMonthlyTokenBudgetLimit = useCallback(
    (monthlyTokenBudgetLimit: number) => {
      setSettings((prev) => ({ ...prev, monthlyTokenBudgetLimit }));
    },
    []
  );

  const setForceSmartTriageForJuniorPms = useCallback(
    (value: boolean | ((prev: boolean) => boolean)) => {
      setSettings((prev) => ({
        ...prev,
        forceSmartTriageForJuniorPms:
          typeof value === "function"
            ? value(prev.forceSmartTriageForJuniorPms)
            : value,
      }));
    },
    []
  );

  const applySettings = useCallback((next: WorkspaceSettingsState) => {
    setSettings((prev) => {
      const resolved: Required<WorkspaceSettingsState> = {
        systemLanguage: next.systemLanguage,
        baseCurrency: next.baseCurrency,
        llmRouting: next.llmRouting,
        enableDeveloperTelemetry: next.enableDeveloperTelemetry,
        salesforceCrmSync: next.salesforceCrmSync,
        jiraIssueExport: next.jiraIssueExport,
        defaultEngineeringRate:
          next.defaultEngineeringRate ?? prev.defaultEngineeringRate,
        minAcceptableMarginPct:
          next.minAcceptableMarginPct ?? prev.minAcceptableMarginPct,
        defaultScopeCreepBufferPct:
          next.defaultScopeCreepBufferPct ?? prev.defaultScopeCreepBufferPct,
        autoMaskPii: next.autoMaskPii ?? prev.autoMaskPii,
        legalVetoSensitivity:
          next.legalVetoSensitivity ?? prev.legalVetoSensitivity,
        slackAutoAlertOnVeto:
          next.slackAutoAlertOnVeto ?? prev.slackAutoAlertOnVeto,
        confluenceNotionSync:
          next.confluenceNotionSync ?? prev.confluenceNotionSync,
        monthlyTokenBudgetLimit:
          next.monthlyTokenBudgetLimit ?? prev.monthlyTokenBudgetLimit,
        forceSmartTriageForJuniorPms:
          next.forceSmartTriageForJuniorPms ??
          prev.forceSmartTriageForJuniorPms,
      };
      try {
        window.localStorage.setItem(
          WORKSPACE_SETTINGS_STORAGE_KEY,
          JSON.stringify(resolved)
        );
      } catch {
        // Ignore storage errors in restricted environments
      }
      return resolved;
    });
  }, []);

  const value = useMemo<InternalWorkspaceSettingsContextValue>(() => {
    const currencySymbol = getCurrencySymbol(settings.baseCurrency);
    const activeModelProfile = getModelTelemetryProfile(settings.llmRouting);
    const t = getUiTranslations(settings.systemLanguage);

    return {
      ...settings,
      setSystemLanguage,
      setBaseCurrency,
      setLlmRouting,
      setEnableDeveloperTelemetry,
      setSalesforceCrmSync,
      setJiraIssueExport,
      setDefaultEngineeringRate,
      setMinAcceptableMarginPct,
      setDefaultScopeCreepBufferPct,
      setAutoMaskPii,
      setLegalVetoSensitivity,
      setSlackAutoAlertOnVeto,
      setConfluenceNotionSync,
      setMonthlyTokenBudgetLimit,
      setForceSmartTriageForJuniorPms,
      applySettings,
      currencySymbol,
      formatCurrency: (amount: number) =>
        formatPolicyCurrency(amount, settings.baseCurrency),
      activeModelProfile,
      resolveSeatModel: (seatRole: string, customStrictness?: string) =>
        resolveSeatModelConfig(seatRole, settings.llmRouting, customStrictness),
      t,
      __hasProvider: true,
    };
  }, [
    settings,
    setSystemLanguage,
    setBaseCurrency,
    setLlmRouting,
    setEnableDeveloperTelemetry,
    setSalesforceCrmSync,
    setJiraIssueExport,
    setDefaultEngineeringRate,
    setMinAcceptableMarginPct,
    setDefaultScopeCreepBufferPct,
    setAutoMaskPii,
    setLegalVetoSensitivity,
    setSlackAutoAlertOnVeto,
    setConfluenceNotionSync,
    setMonthlyTokenBudgetLimit,
    setForceSmartTriageForJuniorPms,
    applySettings,
  ]);

  // Guard against accidental duplicate/nested providers shadowing state unless explicit initialSettings are supplied
  if (parentContext.__hasProvider && !initialSettings) {
    return <>{children}</>;
  }

  return (
    <WorkspaceSettingsContext.Provider value={value}>
      {children}
    </WorkspaceSettingsContext.Provider>
  );
}

export function useWorkspaceSettings(): WorkspaceSettingsContextValue {
  return useContext(WorkspaceSettingsContext);
}
