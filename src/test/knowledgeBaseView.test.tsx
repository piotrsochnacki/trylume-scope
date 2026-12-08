import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { KnowledgeBaseView } from "@/components/KnowledgeBaseView";
import { TryLumeCouncilShell } from "@/routes/index";

describe("KnowledgeBaseView", () => {
  it("renders initial dummy documents and Additional Custom Guidelines textarea", () => {
    render(<KnowledgeBaseView />);

    expect(screen.getByText("Q3_Financial_Report.pdf")).toBeInTheDocument();
    expect(screen.getByText("2026_OKRs.docx")).toBeInTheDocument();

    const dnaTextarea = screen.getByLabelText("Additional Custom Guidelines");
    expect(dnaTextarea).toBeInTheDocument();

    fireEvent.change(dnaTextarea, {
      target: { value: "Minimum 18 months runway required." },
    });
    expect(dnaTextarea).toHaveValue("Minimum 18 months runway required.");
  });

  it("removes a document when its delete button is clicked", () => {
    render(<KnowledgeBaseView />);

    const removeBtn = screen.getByRole("button", {
      name: "Remove Q3_Financial_Report.pdf",
    });
    fireEvent.click(removeBtn);

    expect(
      screen.queryByText("Q3_Financial_Report.pdf")
    ).not.toBeInTheDocument();
    expect(screen.getByText("2026_OKRs.docx")).toBeInTheDocument();
  });

  it("renders and updates the Max Budget (CAPEX Limit) input and displays human-friendly rule cards while keeping [POL-FIN-*] IDs internal", () => {
    render(<KnowledgeBaseView />);

    const capexInput = screen.getByLabelText("Max CAPEX");
    expect(capexInput).toHaveValue(500000);

    fireEvent.change(capexInput, { target: { value: "250000" } });
    expect(capexInput).toHaveValue(250000);

    expect(screen.getByText("Max Budget (CAPEX Limit)")).toBeInTheDocument();
    expect(screen.getByText("Max Payback & Payment Terms")).toBeInTheDocument();
    expect(screen.getByText("14 months / Net-45")).toBeInTheDocument();
    expect(screen.getByText("Minimum Profit Margin")).toBeInTheDocument();
    expect(screen.getByText("65% Gross Margin")).toBeInTheDocument();

    // [POL-FIN-*] jargon is hidden from visible UI text
    expect(screen.queryByText("[POL-FIN-01]")).not.toBeInTheDocument();
    expect(screen.queryByText("[POL-FIN-02]")).not.toBeInTheDocument();
    expect(screen.queryByText("[POL-FIN-03]")).not.toBeInTheDocument();
  });

  it("renders the unified composer with model selector, voice dictation, relocated target latency, and hides CRM exports on empty state", async () => {
    render(<TryLumeCouncilShell />);

    // 0. Logo upgrade & Scope Audit tab rename
    const wordmark = screen.getByTestId("brand-logo-wordmark");
    expect(wordmark).toHaveTextContent("TryLume");
    expect(wordmark.className).toContain("text-xl");
    expect(wordmark.className).toContain("font-semibold");
    expect(wordmark.className).toContain("tracking-[-0.025em]");
    expect(
      wordmark.querySelector('[data-testid="brand-logo-mark"]')
    ).toBeInTheDocument();

    const subtitle = screen.getByTestId("brand-logo-subtitle");
    expect(subtitle).toHaveTextContent("SCOPE");
    expect(subtitle.className).toContain("text-[10px]");
    expect(subtitle.className).toContain("font-bold");
    expect(subtitle.className).toContain("tracking-[0.28em]");
    expect(subtitle.className).toContain("opacity-60");

    expect(screen.getByTestId("nav-item-new-brief")).toHaveTextContent(
      "Scope Audit"
    );
    expect(screen.getByTestId("top-bar-page-title")).toHaveTextContent(
      "Scope Audit"
    );

    // 1. Bottom telemetry footer is removed from main screen; CRM exports are hidden on empty state
    expect(
      screen.queryByTestId("developer-telemetry-footer")
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("export-salesforce-button")
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("export-jira-button")
    ).not.toBeInTheDocument();

    // 2. Unified composer bottom bar shows Paperclip attach button, seamless input area, and compact model dropdown (without noisy 'Multi-agent parallel debate' label)
    const composerBubble = screen.getByTestId("composer-input-bubble");
    expect(composerBubble).toBeInTheDocument();
    expect(composerBubble.className).not.toContain("bg-black");
    expect(screen.queryByTestId("voice-listening-badge")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Attach file")).toBeInTheDocument();
    expect(
      screen.queryByText("Multi-agent parallel debate")
    ).not.toBeInTheDocument();

    const composerModelTrigger = screen.getByTestId("composer-model-selector");
    // Closed state: displays ONLY the clean short routing mode name + chevron (no status dot)
    expect(composerModelTrigger).toHaveTextContent(/^Hybrid Brain$/);
    expect(composerModelTrigger.querySelector("span.rounded-full")).toBeNull();
    expect(
      screen.queryByTestId("composer-model-dropdown-menu")
    ).not.toBeInTheDocument();

    // Open state: expands upward and to the right (bottom-full left-0 mb-3 z-50 w-[380px] sm:w-[420px] origin-bottom-left) with full untruncated descriptions
    const briefIntakeCard = screen.getByTestId("glass-column-brief-intake");
    expect(briefIntakeCard.className).toContain("relative");
    expect(briefIntakeCard.className).toContain("z-30");
    expect(briefIntakeCard.className).not.toContain("overflow-hidden");

    fireEvent.click(composerModelTrigger);
    const dropdownMenu = screen.getByTestId("composer-model-dropdown-menu");
    expect(dropdownMenu.className).toContain("bottom-full");
    expect(dropdownMenu.className).toContain("left-0");
    expect(dropdownMenu.className).toContain("mb-2");
    expect(dropdownMenu.className).toContain("z-[9999]");
    expect(dropdownMenu.className).toContain("origin-bottom-left");
    expect(dropdownMenu.className).toContain("w-[380px]");
    expect(dropdownMenu.className).toContain("sm:w-[420px]");
    expect(dropdownMenu.className).toContain("bg-white/95");
    expect(dropdownMenu.className).toContain("dark:bg-neutral-900/95");
    expect(dropdownMenu.innerHTML).not.toContain("truncate");
    expect(dropdownMenu.innerHTML).not.toContain("line-clamp");
    expect(dropdownMenu).toHaveTextContent("Smart Triage");
    expect(dropdownMenu).toHaveTextContent("~89% savings");
    expect(dropdownMenu).toHaveTextContent(
      "Lean and fast. Uses 3.5 Flash-Lite for math/timeline, 3.8 Flash for risk/business, and 3.1 Pro for the final verdict."
    );
    expect(dropdownMenu).toHaveTextContent("Balanced Pro");
    expect(dropdownMenu).toHaveTextContent("~78% savings");
    expect(dropdownMenu).toHaveTextContent(
      "Executive cost-performance. 3.1 Pro audits legal risks, while 4 Argon handles the final multi-agent conflict resolution."
    );
    expect(dropdownMenu).toHaveTextContent("Hybrid Brain");
    expect(dropdownMenu).toHaveTextContent("Default, ~62% savings");
    expect(dropdownMenu).toHaveTextContent(
      "Cognitive cascade. 4 Argon handles both Security and the Final Verdict, delegating structural tasks to cheaper Swarm models."
    );
    expect(dropdownMenu).toHaveTextContent("Apex Argon");
    expect(dropdownMenu).toHaveTextContent("Baseline");
    expect(dropdownMenu).toHaveTextContent(
      "Maximum rigor. Dispatches all 5 seats to the flagship Gemini 4 Argon for multi-million enterprise requests."
    );
    fireEvent.click(composerModelTrigger);

    // 3. Voice dictation button triggers Full-Capsule Liquid Aurora Shimmer + Listening... indicator + word-by-word live stream
    const voiceBtn = screen.getByTestId("composer-voice-button");
    expect(voiceBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(voiceBtn);
    expect(voiceBtn).toHaveAttribute("aria-pressed", "true");
    expect(briefIntakeCard.className).toContain("border-cyan-400/80");
    expect(briefIntakeCard.className).toContain("dark:border-cyan-400/80");
    expect(briefIntakeCard.className).toContain(
      "shadow-[0_0_40px_-5px_rgba(6,182,212,0.45),0_0_20px_-5px_rgba(168,85,247,0.35)]"
    );
    expect(briefIntakeCard.className).toContain(
      "bg-[linear-gradient(110deg,rgba(6,182,212,0.12)_15%,rgba(168,85,247,0.14)_50%,rgba(6,182,212,0.12)_85%)]"
    );
    expect(briefIntakeCard.className).toContain("bg-[length:200%_100%]");
    expect(briefIntakeCard.className).toContain(
      "animate-[shimmer_2.2s_ease-in-out_infinite]"
    );
    expect(screen.getByTestId("capsule-liquid-shimmer")).toBeInTheDocument();
    expect(screen.getByTestId("voice-live-overlay-bar")).toBeInTheDocument();
    expect(screen.getByTestId("voice-listening-badge")).toHaveTextContent(
      "Listening..."
    );
    expect(screen.getByTestId("voice-live-waveform")).toBeInTheDocument();
    expect(screen.getByTestId("voice-wave-bar-1")).toBeInTheDocument();
    expect(screen.getByTestId("voice-wave-bar-16")).toBeInTheDocument();
    expect(screen.getByTestId("voice-recording-timer")).toHaveTextContent(
      "00:04"
    );
    expect(screen.getByTestId("voice-sonar-ripple")).toHaveClass(
      "animate-ping"
    );

    const briefTextarea = screen.getByPlaceholderText(
      /Audit project scope with TryLume/i
    ) as HTMLTextAreaElement;
    await waitFor(() => {
      expect(briefTextarea.value).toContain("$420,000 CAPEX");
      expect(briefTextarea.value).toContain("Net-60 payment terms.");
    });

    // Clicking mic again stops recording
    fireEvent.click(voiceBtn);
    expect(voiceBtn).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByTestId("voice-listening-badge")).not.toBeInTheDocument();

    // 4. Open Workspace Settings in-app view: Target Latency lives inside Settings under Security & AI Guardrails
    fireEvent.click(screen.getByTestId("nav-item-workspace-settings"));
    expect(screen.getByTestId("top-bar-page-title")).toHaveTextContent(
      "Workspace Settings"
    );
    expect(screen.getByTestId("settings-target-latency")).toHaveTextContent(
      "~1,850ms"
    );
    expect(
      screen.queryByTestId("draft-model-telemetry-preview")
    ).not.toBeInTheDocument();

    const langSelect = screen.getByLabelText("System Language");
    const modelSelect = screen.getByLabelText("Default LLM Routing Mode");

    fireEvent.change(langSelect, { target: { value: "Polish" } });
    fireEvent.change(modelSelect, { target: { value: "Smart Triage" } });
    expect(screen.getByTestId("settings-target-latency")).toHaveTextContent(
      "~850ms"
    );

    // Click Apply Settings
    fireEvent.click(screen.getByTestId("apply-workspace-settings-button"));
    expect(screen.getByTestId("top-bar-page-title")).toHaveTextContent(
      "Ustawienia Systemu"
    );

    // Navigate back to Scope Audit to verify Polish translation and updated model selector in Stage 1 Spotlight
    fireEvent.click(screen.getByTestId("nav-item-new-brief"));
    expect(screen.getByTestId("nav-item-new-brief")).toHaveTextContent(
      "Audyt Zakresu"
    );
    expect(screen.getByTestId("top-bar-page-title")).toHaveTextContent(
      "Audyt Zakresu"
    );
    expect(screen.getByTestId("composer-model-selector")).toHaveTextContent(
      /^Smart Triage$/
    );
    expect(screen.getByTestId("spotlight-hero-heading")).toHaveTextContent(
      "Jaki projekt dziś prześwietlamy?"
    );
    expect(
      screen.getByPlaceholderText("Prześwietl projekt w TryLume Scope...")
    ).toBeInTheDocument();
    expect(screen.getByTestId("convene-board-button")).toHaveAttribute(
      "aria-label",
      "Skanuj Zakres"
    );
    expect(screen.getByTestId("committee-pill-skeptic")).toHaveTextContent(
      "Bramka Bezpieczeństwa i Ryzyka AI"
    );
    expect(screen.getByTestId("committee-pill-visionary")).toHaveTextContent(
      "Korzyści i Potencjał Klienta"
    );
    expect(screen.getByTestId("committee-pill-operator")).toHaveTextContent(
      "Wydolność Zespołu i Terminy"
    );
    expect(screen.getByTestId("committee-pill-financier")).toHaveTextContent(
      "Estymator Budżetu i Pracochłonności"
    );

    // 5. Open Help & User Manual as a standard in-app view with plain-language cards and zero technical jargon
    fireEvent.click(screen.getByTestId("sidebar-help-button"));
    expect(
      screen.getByTestId("nav-active-dot-help-&-user-manual")
    ).toBeInTheDocument();
    const helpView = screen.getByTestId("help-user-manual-view");
    expect(helpView).toHaveTextContent("What is TryLume Scope?");
    expect(helpView).toHaveTextContent("The 4-Way Feasibility Check");
    expect(helpView).toHaveTextContent(
      "Under the Hood — Progressive Intelligence Matrix"
    );
    expect(helpView).not.toHaveTextContent("[POL-FIN-01]");
    expect(helpView).not.toHaveTextContent("haircut");
    expect(helpView).not.toHaveTextContent("Veto Matrix synthesis");
  });

  it("implements the 3-Stage Spatial Spotlight Flow: Stage 1 idle spotlight with Active Committee Pill Dock, Stage 2 collapsed context bar, and Stage 3 staggered spring reveal + Verdict cascade", async () => {
    render(<TryLumeCouncilShell />);

    // --- STAGE 1: Executive Spotlight Idle State (No Empty Cards on Load!) ---
    expect(screen.queryByTestId("agent-card-skeptic")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("agent-card-visionary")
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId("agent-card-operator")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("agent-card-financier")
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("glass-column-verdict")
    ).not.toBeInTheDocument();

    const spotlightStage = screen.getByTestId("executive-spotlight-stage");
    expect(spotlightStage.className).toContain("max-w-4xl");
    expect(spotlightStage.className).toContain("mx-auto");
    expect(spotlightStage.className).toContain("my-auto");
    expect(spotlightStage.className).toContain("w-full");
    expect(spotlightStage.className).toContain("transition-all");
    expect(spotlightStage.className).toContain("duration-500");

    // 1. Centered Hero Heading Above the Capsule
    const heroHeading = screen.getByTestId("spotlight-hero-heading");
    expect(heroHeading).toHaveTextContent("What project scope are we auditing?");
    expect(heroHeading.className).toContain("text-3xl");
    expect(heroHeading.className).toContain("md:text-[2.55rem]");
    expect(heroHeading.className).toContain("font-medium");
    expect(heroHeading.className).toContain("tracking-[-0.035em]");
    expect(heroHeading.className).toContain("mb-7");
    expect(heroHeading.className).toContain("text-center");

    // 2. Sleek Auto-Expanding Capsule Input (sample pills moved outside underneath)
    const capsule = screen.getByTestId("glass-column-brief-intake");
    expect(capsule.className).toContain("w-full");
    expect(capsule.className).toContain("max-w-[760px]");
    expect(capsule.className).toContain("mx-auto");
    expect(capsule.className).toContain("rounded-[28px]");
    expect(capsule.className).toContain("px-4");
    expect(capsule.className).toContain("py-3");
    expect(capsule.className).toContain("shadow-2xl");
    expect(capsule.className).toContain("backdrop-blur-2xl");
    expect(
      capsule.querySelector('[data-testid="sample-scenario-software"]')
    ).toBeNull();
    expect(
      screen.getByTestId("sample-scenario-chips-row")
    ).toBeInTheDocument();

    const textarea = screen.getByRole("textbox") as HTMLTextAreaElement;
    expect(textarea).toHaveAttribute("rows", "1");
    expect(textarea).toHaveAttribute(
      "placeholder",
      "Audit project scope with TryLume..."
    );
    expect(textarea.className).toContain("min-h-[36px]");
    expect(textarea.className).toContain("max-h-[220px]");
    expect(textarea.className).toContain("resize-none");
    expect(textarea.className).toContain("overflow-y-auto");

    // 3. Subtle Reviewer Dots Below
    const pillDock = screen.getByTestId("active-committee-pill-dock");
    expect(pillDock.className).toContain("flex");
    expect(pillDock.className).toContain("flex-wrap");
    expect(pillDock.className).toContain("items-center");
    expect(pillDock.className).toContain("justify-center");
    expect(pillDock.className).toContain("gap-2.5");
    expect(pillDock.className).toContain("mt-4");
    expect(pillDock.className).toContain("opacity-75");
    expect(pillDock.className).toContain("hover:opacity-100");
    expect(pillDock.className).toContain("scale-95");

    expect(screen.getByTestId("committee-pill-skeptic")).toHaveTextContent(
      "● Security & AI Risk Gate"
    );
    expect(screen.getByTestId("committee-pill-visionary")).toHaveTextContent(
      "● Business Value & Upside"
    );
    expect(screen.getByTestId("committee-pill-operator")).toHaveTextContent(
      "● Timeline & Delivery Reality"
    );
    expect(screen.getByTestId("committee-pill-financier")).toHaveTextContent(
      "● Budget & Effort Estimator"
    );
    expect(
      screen.getByTestId("committee-pill-tooltip-skeptic")
    ).toHaveTextContent(
      "Audits data-privacy (GDPR), integration safety, and guards against AI hallucinations."
    );

    const conveneBtn = screen.getByTestId("convene-board-button");
    expect(conveneBtn).toBeDisabled();
    expect(conveneBtn.className).toContain("w-9");
    expect(conveneBtn.className).toContain("h-9");
    expect(conveneBtn.className).toContain("rounded-full");
    expect(conveneBtn).toHaveTextContent("↑");

    // Populate valid brief via voice dictation preset (streams >15 words and $420,000 CAPEX)
    fireEvent.click(screen.getByTestId("composer-voice-button"));
    await waitFor(() => {
      expect(textarea.value).toContain("Net-60 payment terms.");
    });

    expect(conveneBtn).not.toBeDisabled();
    expect(conveneBtn.className).toContain("bg-[#0a0a0a]");
    expect(conveneBtn).toHaveTextContent("↑");

    // Click Convene the Board -> enters Stage 2 & Stage 3
    fireEvent.click(conveneBtn);

    // --- STAGE 2: Main Input Capsule Stays Fully Visible (Does NOT Collapse into a Thin Strip!) ---
    expect(
      screen.getByTestId("executive-spotlight-stage")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("executive-spotlight-stage").className
    ).toContain("my-0");
    expect(
      screen.queryByTestId("collapsed-brief-context-bar")
    ).not.toBeInTheDocument();
    expect(
      screen.getByTestId("glass-column-brief-intake")
    ).toBeInTheDocument();
    expect(textarea.value).toContain("$420,000 CAPEX");
    expect(textarea.value).toContain("Net-60 payment terms.");

    // --- STAGE 3: Staggered Spring Reveal of the 4 Reviewers during stage-1 / stage-2 ---
    expect(screen.getByTestId("agent-laser-beam-skeptic").className).toContain(
      "delay-[0ms]"
    );
    expect(
      screen.getByTestId("agent-laser-beam-visionary").className
    ).toContain("delay-[90ms]");
    expect(screen.getByTestId("agent-laser-beam-operator").className).toContain(
      "delay-[180ms]"
    );
    expect(
      screen.getByTestId("agent-laser-beam-financier").className
    ).toContain("delay-[270ms]");

    expect(screen.getByTestId("agent-laser-beam-skeptic").className).toContain(
      "opacity-100 translate-y-0 scale-100 blur-0"
    );
    expect(screen.getByTestId("agent-laser-beam-skeptic")).toHaveAttribute(
      "data-transition-from",
      "opacity-0 translate-y-6 scale-95 blur-sm"
    );

    expect(screen.getByTestId("agent-card-skeptic")).toHaveAttribute(
      "data-loading",
      "true"
    );
    expect(screen.getByTestId("agent-card-visionary")).toHaveAttribute(
      "data-loading",
      "true"
    );
    expect(screen.getByTestId("agent-card-operator")).toHaveAttribute(
      "data-loading",
      "true"
    );
    expect(screen.getByTestId("agent-card-financier")).toHaveAttribute(
      "data-loading",
      "true"
    );

    // Liquid Aurora shimmer runs across the 4 newly revealed reviewer cards
    expect(
      screen.getByTestId("agent-liquid-shimmer-skeptic")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("agent-liquid-shimmer-visionary")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("agent-liquid-shimmer-operator")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("agent-liquid-shimmer-financier")
    ).toBeInTheDocument();

    // Wait for boardResults to arrive -> THE VERDICT and Path to Green cascade at delay-[350ms]
    await waitFor(
      () => {
        expect(screen.getByTestId("glass-column-verdict")).toBeInTheDocument();
      },
      { timeout: 4000 }
    );

    expect(screen.getByTestId("agent-laser-beam-verdict").className).toContain(
      "delay-[350ms]"
    );
    expect(screen.getByTestId("agent-laser-beam-verdict").className).toContain(
      "p-px"
    );
    expect(screen.getByTestId("agent-laser-beam-verdict").className).toContain(
      "from-rose-500/25"
    );
    expect(screen.getByTestId("agent-laser-beam-verdict").className).toContain(
      "via-purple-500/20"
    );
    expect(screen.getByTestId("agent-laser-beam-verdict").className).toContain(
      "via-cyan-500/20"
    );
    expect(screen.getByTestId("agent-laser-beam-verdict").className).toContain(
      "to-emerald-500/25"
    );
    const verdictCard = screen.getByTestId("glass-column-verdict");
    expect(verdictCard.className).toContain("bg-white/85");
    expect(verdictCard.className).toContain("dark:bg-neutral-950/80");
    expect(verdictCard.className).toContain("backdrop-blur-2xl");
    expect(screen.getByTestId("path-to-green-panel").className).toContain(
      "delay-[350ms]"
    );

    // --- GLANCEABLE EVALUATED RESULTS VERIFICATION ---
    // 1. Decluttered Reviewer Cards: 1-sentence takeaway by default, collapsible full reasoning, no [POL-*] pills/codes
    expect(
      screen.queryByTestId("cited-rule-badge-skeptic")
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("cited-rule-badge-visionary")
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("cited-rule-badge-operator")
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("cited-rule-badge-financier")
    ).not.toBeInTheDocument();

    for (const agentKey of ["skeptic", "visionary", "operator"] as const) {
      const takeaway = screen.getByTestId(`agent-takeaway-${agentKey}`);
      expect(takeaway.className).toContain("text-base");
      expect(takeaway.className).toContain("font-medium");
      expect(takeaway.className).toContain("leading-relaxed");
      expect(takeaway.className).toContain("text-slate-800");
      expect(takeaway.className).toContain("dark:text-white/90");
      expect(takeaway.className).toContain("my-2");
      expect(takeaway.textContent).not.toMatch(/\[POL-[A-Z]+-\d+\]/);

      expect(
        screen.queryByTestId(`agent-full-reasoning-${agentKey}`)
      ).not.toBeInTheDocument();

      const toggleBtn = screen.getByTestId(`toggle-reasoning-${agentKey}`);
      expect(toggleBtn).toHaveTextContent("Read full reasoning ▾");
      expect(toggleBtn.className).toContain("text-xs");
      expect(toggleBtn.className).toContain("font-medium");
      expect(toggleBtn.className).toContain("text-slate-400");
      expect(toggleBtn.className).toContain("hover:text-white");
      expect(toggleBtn.className).toContain("transition");

      fireEvent.click(toggleBtn);
      const fullReasoning = screen.getByTestId(
        `agent-full-reasoning-${agentKey}`
      );
      expect(fullReasoning).toBeInTheDocument();
      expect(fullReasoning.textContent).not.toMatch(/\[POL-[A-Z]+-\d+\]/);
    }

    // 2. Budget & Effort Estimator: ONLY 3 KPI numbers + Live Stress-Test sliders (no narrative text wall)
    const financierCard = screen.getByTestId("agent-card-financier");
    expect(
      screen.getByTestId("deterministic-math-metrics-box")
    ).toBeInTheDocument();
    expect(screen.getByTestId("live-stress-test-panel")).toBeInTheDocument();
    expect(
      financierCard.querySelector('[data-testid="agent-takeaway-financier"]')
    ).toBeNull();
    expect(financierCard.textContent).not.toMatch(/\[POL-[A-Z]+-\d+\]/);

    // 3. Streamlined THE VERDICT: single concise 2-sentence executive summary, no old role names, and "+ Read Full Synthesis" toggle
    expect(
      screen.queryByTestId("veto-matrix-alert-banner")
    ).not.toBeInTheDocument();
    const verdictText = screen.getByTestId("verdict-justification-text");
    expect(verdictText.className).toContain("max-w-4xl");
    expect(verdictText.className).toContain("text-base");
    expect(verdictText.className).toContain("font-medium");
    expect(verdictText.className).toContain("leading-relaxed");
    expect(verdictText.textContent).not.toMatch(/\[POL-[A-Z]+-\d+\]/);
    expect(verdictText.textContent).not.toContain("Commercial & Growth Lead");
    expect(verdictText.textContent).not.toContain("Visionary");
    expect(verdictText.textContent).not.toContain("SLA & Operations Capacity");
    expect(verdictText.textContent).not.toMatch(/violating\s*\./i);

    const verdictSynthesisToggle = screen.getByTestId(
      "toggle-verdict-synthesis"
    );
    expect(verdictSynthesisToggle).toHaveTextContent("+ Read Full Synthesis");
    expect(
      screen.queryByTestId("verdict-full-synthesis")
    ).not.toBeInTheDocument();
    fireEvent.click(verdictSynthesisToggle);
    expect(screen.getByTestId("verdict-full-synthesis")).toBeInTheDocument();

    // 4. Path to Green: 3-column horizontal grid with Step 1/2/3 badges and short plain-English actions
    const proposalsGrid = screen.getByTestId("path-to-green-counter-proposals");
    expect(proposalsGrid.className).toContain("grid-cols-1");
    expect(proposalsGrid.className).toContain("md:grid-cols-3");
    expect(proposalsGrid.className).toContain("gap-3");
    expect(
      screen.getByTestId("path-to-green-step-badge-1")
    ).toHaveTextContent("Step 1");
    expect(
      screen.getByTestId("path-to-green-step-badge-2")
    ).toHaveTextContent("Step 2");
    expect(
      screen.getByTestId("path-to-green-step-badge-3")
    ).toHaveTextContent("Step 3");
    expect(proposalsGrid.textContent).not.toMatch(/\[POL-[A-Z]+-\d+\]/);

    // Main input capsule remains visible above the evaluated cards with full project text
    expect(
      screen.getByTestId("glass-column-brief-intake")
    ).toBeInTheDocument();
    expect(textarea.value).toContain("$420,000 CAPEX");
  });

  it("renders everyday reviewer pills with tooltips, 3-scenario Load Sample Project popover, and reads uploaded files into briefText via FileReader", async () => {
    render(<TryLumeCouncilShell />);

    // 1. Everyday English titles & tooltip descriptions on the 4 default reviewer pills in the Active Committee Pill Dock
    expect(screen.getByTestId("committee-pill-skeptic")).toHaveTextContent(
      "Security & AI Risk Gate"
    );
    expect(
      screen.getByText(
        "Audits data-privacy (GDPR), integration safety, and guards against AI hallucinations."
      )
    ).toBeInTheDocument();
    expect(screen.getByTestId("committee-pill-visionary")).toHaveTextContent(
      "Business Value & Upside"
    );
    expect(
      screen.getByText(
        "Assesses if this custom project can be componentized into reusable core features."
      )
    ).toBeInTheDocument();
    expect(screen.getByTestId("committee-pill-operator")).toHaveTextContent(
      "Timeline & Delivery Reality"
    );
    expect(
      screen.getByText(
        "Compares requested deadline against actual engineering capacity."
      )
    ).toBeInTheDocument();
    expect(screen.getByTestId("committee-pill-financier")).toHaveTextContent(
      "Budget & Effort Estimator"
    );
    expect(
      screen.getByText(
        "Extracts proposed budgets and calculates real profit margins via TS engine."
      )
    ).toBeInTheDocument();

    // 2. Quick-load 3-scenario pills populate the Spotlight composer directly
    expect(screen.getByTestId("sample-scenario-software")).toHaveTextContent(
      "AI Voice Assistant"
    );
    expect(screen.getByTestId("sample-scenario-hvac")).toHaveTextContent(
      "Vision AI Scan-to-Basket"
    );
    expect(screen.getByTestId("sample-scenario-enterprise")).toHaveTextContent(
      "IoT Water Sensor"
    );

    fireEvent.click(screen.getByTestId("sample-scenario-software"));

    const textarea = screen.getByRole("textbox") as HTMLTextAreaElement;
    expect(textarea.value).toContain("$45,000");
    expect(textarea.value).toContain("$15,000");
    expect(textarea.value).toContain("3-week deadline");

    // 3. Paperclip file upload reads file content via FileReader into briefText
    fireEvent.change(textarea, { target: { value: "" } });
    const fileInput = screen.getByTestId(
      "composer-file-input"
    ) as HTMLInputElement;
    const contractFile = new File(
      [
        "Vendor contract for $95,000 with $30,000 CAPEX, Net-60 payment terms, and uncapped SLA penalties.",
      ],
      "vendor-contract.txt",
      { type: "text/plain" }
    );

    fireEvent.change(fileInput, { target: { files: [contractFile] } });

    expect(screen.getByTestId("attached-files-row")).toHaveTextContent(
      "vendor-contract.txt"
    );

    await waitFor(() => {
      expect(textarea.value).toContain(
        "Vendor contract for $95,000 with $30,000 CAPEX"
      );
    });
  });
});
