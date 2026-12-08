import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AgentRosterView } from "@/components/AgentRosterView";

describe("AgentRosterView", () => {
  it("renders Scope Review Engine header, 4 Corporate Deal Desk agent cards with authority badges, and Add New Agent card", () => {
    render(<AgentRosterView />);

    expect(
      screen.getByText("Scope Review Engine")
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Manage AI reviewer behaviors, core guardrails, and active scan modules."
      )
    ).toBeInTheDocument();

    expect(
      screen.getByText("Security & AI Risk Gate")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Budget & Effort Estimator")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Timeline & Delivery Reality")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Business Value & Upside")
    ).toBeInTheDocument();

    expect(screen.getByText("VETO POWER")).toBeInTheDocument();
    expect(screen.getByText("QUANTITATIVE GATE")).toBeInTheDocument();
    expect(screen.getByText("DELIVERY CHECK")).toBeInTheDocument();
    expect(screen.getByText("ADVISORY VOTE")).toBeInTheDocument();

    expect(screen.getAllByText("Configure Profile")).toHaveLength(4);
    expect(screen.getByText("Add New Agent")).toBeInTheDocument();
  });

  it("toggles an agent active/inactive switch and supports adding a custom agent", () => {
    render(<AgentRosterView />);

    const legalSwitch = screen.getByRole("switch", {
      name: "Toggle Security & AI Risk Gate active state",
    });
    expect(legalSwitch).toHaveAttribute("aria-checked", "true");

    fireEvent.click(legalSwitch);
    expect(legalSwitch).toHaveAttribute("aria-checked", "false");

    fireEvent.click(screen.getByText("Add New Agent"));
    fireEvent.change(
      screen.getByPlaceholderText("Agent Name (e.g., Cloud Security Reviewer)"),
      { target: { value: "The General Counsel" } }
    );
    fireEvent.click(screen.getByText("Add to Active Roster"));

    expect(screen.getByText("The General Counsel")).toBeInTheDocument();
  });

  it("enforces the 5-active-agent Board Seat Limit, visually disables inactive toggles, and shows the glassmorphic toast on 6th seat attempt", () => {
    render(<AgentRosterView />);

    // Default roster starts with 4 active agents; add a 5th active custom agent
    fireEvent.click(screen.getByText("Add New Agent"));
    fireEvent.change(
      screen.getByPlaceholderText("Agent Name (e.g., Cloud Security Reviewer)"),
      { target: { value: "The General Counsel" } }
    );
    fireEvent.click(screen.getByText("Add to Active Roster"));

    expect(screen.getByText("5 of 5 Agents Active")).toBeInTheDocument();

    // Attempt to create a 6th agent when 5 seats are already active
    fireEvent.click(screen.getByText("Add New Agent"));
    expect(
      screen.getByRole("alert")
    ).toHaveTextContent(
      "Execution Thread Limit Reached: Maximum 5 active agents allowed. Deactivate an active agent to swap roles."
    );

    fireEvent.change(
      screen.getByPlaceholderText("Agent Name (e.g., Cloud Security Reviewer)"),
      { target: { value: "The CISO" } }
    );
    fireEvent.click(screen.getByText("Add to Active Roster"));

    // Active count remains strictly capped at 5 (5 of 6 Agents Active)
    expect(screen.getByText("5 of 6 Agents Active")).toBeInTheDocument();

    // The 6th agent's toggle is inactive and visually disabled
    const cisoSwitch = screen.getByRole("switch", {
      name: "Toggle The CISO active state",
    });
    expect(cisoSwitch).toHaveAttribute("aria-checked", "false");
    expect(cisoSwitch).toHaveAttribute("aria-disabled", "true");

    // Dismiss the toast, then click the disabled toggle on The CISO
    fireEvent.click(
      screen.getByRole("button", { name: "Dismiss thread limit notification" })
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    fireEvent.click(cisoSwitch);
    expect(cisoSwitch).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Execution Thread Limit Reached: Maximum 5 active agents allowed. Deactivate an active agent to swap roles."
    );

    // Deactivate a sitting director (Security & AI Risk Gate) to free a seat and swap roles
    const legalSwitch = screen.getByRole("switch", {
      name: "Toggle Security & AI Risk Gate active state",
    });
    fireEvent.click(legalSwitch);
    expect(screen.getByText("4 of 6 Agents Active")).toBeInTheDocument();
    expect(cisoSwitch).toHaveAttribute("aria-disabled", "false");

    // Now activating The CISO succeeds up to the 5-seat limit
    fireEvent.click(cisoSwitch);
    expect(cisoSwitch).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText("5 of 6 Agents Active")).toBeInTheDocument();
  });

  it("compiles structured Role Title, Audit Domain, Strictness Level, and Primary Policy Focus via the Meta-Prompt Role Compiler", () => {
    let latestAgents: Array<{
      name: string;
      role: string;
      directive: string;
      authorityBadge?: string;
      compiledSystemPrompt?: string;
    }> = [];

    render(
      <AgentRosterView
        onAgentsChange={(next) => {
          latestAgents = next;
        }}
      />
    );

    fireEvent.click(screen.getByText("Add New Agent"));

    expect(
      screen.getByTestId("meta-prompt-role-compiler")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Anti-Prompt-Drift Guardrail")
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Role Title"), {
      target: { value: "Chief Sustainability Officer" },
    });
    fireEvent.change(screen.getByLabelText("Audit Domain"), {
      target: { value: "ESG & Sustainability" },
    });
    fireEvent.change(screen.getByLabelText("Strictness Level"), {
      target: { value: "Strict Gate" },
    });
    fireEvent.change(screen.getByLabelText("Primary Policy Focus"), {
      target: {
        value: "Mandate Scope 3 supply-chain carbon disclosures under CSRD.",
      },
    });

    expect(
      screen.getByTestId("compiled-meta-prompt-preview")
    ).toHaveTextContent(
      "[META-PROMPT COMPILED | Domain: ESG & Sustainability | Authority: STRICT GATE] Primary Policy Focus: Mandate Scope 3 supply-chain carbon disclosures under CSRD."
    );

    fireEvent.click(screen.getByText("Add to Active Roster"));

    const created = latestAgents.find(
      (a) => a.name === "Chief Sustainability Officer"
    );
    expect(created).toBeDefined();
    expect(created?.role).toBe("ESG & Sustainability · Strict Gate");
    expect(created?.authorityBadge).toBe("STRICT GATE");
    expect(created?.compiledSystemPrompt).toContain(
      "ANTI-PROMPT-DRIFT GUARDRAIL (COMPILER ENFORCED)"
    );
    expect(created?.compiledSystemPrompt).toContain("JSON SCHEMA LOCK");
  });
});
