import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AnalyticsView } from "@/components/AnalyticsView";
import {
  INITIAL_SAVED_ANALYSES,
  PastDecisionsView,
  SAVED_ANALYSES_STORAGE_KEY,
} from "@/components/PastDecisionsView";

describe("AnalyticsView", () => {
  it("renders 4 crystal-clear business KPI cards, Monthly Deal Outcomes chart, and Primary Risk Bottlenecks without initial circles or statistical jargon", () => {
    render(<AnalyticsView />);

    // 1. Removed duplicate top-left sub-header and all circular initial badges (TB, RA, TS, CR, TR, AI)
    expect(screen.queryByText("Analytics & Insights")).not.toBeInTheDocument();
    expect(
      screen.queryByText(
        "Board performance, strategic risk trends, and ROI metrics"
      )
    ).not.toBeInTheDocument();
    expect(screen.queryByText("TB")).not.toBeInTheDocument();
    expect(screen.queryByText("RA")).not.toBeInTheDocument();
    expect(screen.queryByText("TS")).not.toBeInTheDocument();
    expect(screen.queryByText("CR")).not.toBeInTheDocument();
    expect(screen.queryByText("TR")).not.toBeInTheDocument();
    expect(screen.queryByText("AI")).not.toBeInTheDocument();

    // 2. 4 Top Business Metric KPI Cards
    expect(screen.getByText("Projects Reviewed")).toBeInTheDocument();
    expect(screen.getByText("142")).toBeInTheDocument();
    expect(screen.getByText("+18% this quarter")).toBeInTheDocument();

    expect(screen.getByText("Approval Rate")).toBeInTheDocument();
    expect(screen.getByText("82%")).toBeInTheDocument();
    expect(screen.getByText("116 Approved • 26 Blocked")).toBeInTheDocument();

    expect(screen.getByText("Capital Protected")).toBeInTheDocument();
    expect(screen.getByText("$2.4M")).toBeInTheDocument();
    expect(
      screen.getByText("Risky CAPEX blocked by Veto/Policy gates")
    ).toBeInTheDocument();

    expect(screen.getByText("Team Time Saved")).toBeInTheDocument();
    expect(screen.getByText("320 hrs")).toBeInTheDocument();
    expect(
      screen.getByText("~2.2 hrs saved per project review")
    ).toBeInTheDocument();

    // 3. Left Chart: Monthly Project Outcomes (Approved vs. Blocked)
    expect(
      screen.getByText("Monthly Project Outcomes (Approved vs. Blocked)")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Number of project briefs approved vs. rejected each month")
    ).toBeInTheDocument();
    expect(screen.getByText("Approved")).toBeInTheDocument();
    expect(screen.getByText("Blocked")).toBeInTheDocument();
    expect(screen.queryByText(/●/)).not.toBeInTheDocument();

    for (const month of ["may", "jun", "jul", "aug", "sep", "oct"]) {
      const approvedBar = screen.getByTestId(`bar-approved-${month}`);
      const blockedBar = screen.getByTestId(`bar-blocked-${month}`);
      expect(approvedBar).toBeInTheDocument();
      expect(blockedBar).toBeInTheDocument();
      expect(approvedBar.className).toContain("from-emerald-500/15");
      expect(approvedBar.className).toContain("to-emerald-400/45");
      expect(blockedBar.className).toContain("from-rose-500/15");
      expect(blockedBar.className).toContain("to-rose-400/45");
    }

    // 4. Right Card: Primary Risk Bottlenecks (No 'Gating Share' or 'Primary revision driver' jargon)
    expect(screen.getByText("Primary Risk Bottlenecks")).toBeInTheDocument();
    expect(
      screen.getByText("Which review stage catches the most project scope issues")
    ).toBeInTheDocument();
    expect(screen.queryByText("Gating Share")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Primary revision driver")
    ).not.toBeInTheDocument();

    expect(screen.getByText("Security & AI Risk Gate")).toBeInTheDocument();
    expect(screen.getByText("45%")).toBeInTheDocument();
    expect(
      screen.getByText("Caught GDPR data-privacy & AI hallucination risks")
    ).toBeInTheDocument();

    expect(screen.getByText("Timeline & Delivery Reality")).toBeInTheDocument();
    expect(screen.getByText("25%")).toBeInTheDocument();
    expect(
      screen.getByText("Flagged unrealistic deadlines vs. engineering capacity")
    ).toBeInTheDocument();

    expect(screen.getByText("Budget & Effort Estimator")).toBeInTheDocument();
    expect(screen.getByText("18%")).toBeInTheDocument();
    expect(
      screen.getByText("Blocked projects below target profit margin or budget gates")
    ).toBeInTheDocument();

    expect(screen.getByText("Business Value & Upside")).toBeInTheDocument();
    expect(screen.getByText("12%")).toBeInTheDocument();
    expect(
      screen.getByText("Identified low-reusability one-off scope distractions")
    ).toBeInTheDocument();
  });
});

describe("PastDecisionsView", () => {
  it("supports single-item deletion and multi-select bulk deletion", () => {
    window.localStorage.removeItem(SAVED_ANALYSES_STORAGE_KEY);
    render(<PastDecisionsView savedAnalyses={INITIAL_SAVED_ANALYSES} />);

    // Initially renders all 3 archived decisions and hides bulk delete button
    expect(
      screen.getByTestId("archive-decision-row-archive-deal-01")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("archive-decision-row-archive-deal-02")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("archive-decision-row-archive-deal-03")
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId("archive-bulk-delete-button")
    ).not.toBeInTheDocument();

    // 1. Single-item delete on deal 01
    fireEvent.click(screen.getByTestId("archive-delete-single-archive-deal-01"));
    expect(
      screen.queryByTestId("archive-decision-row-archive-deal-01")
    ).not.toBeInTheDocument();
    expect(
      screen.getByTestId("archive-decision-row-archive-deal-02")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("archive-decision-row-archive-deal-03")
    ).toBeInTheDocument();

    // 2. Multi-select via Select All checkbox + Bulk Delete
    const selectAllCheckbox = screen.getByTestId("archive-select-all-checkbox");
    fireEvent.click(selectAllCheckbox);

    const bulkDeleteBtn = screen.getByTestId("archive-bulk-delete-button");
    expect(bulkDeleteBtn).toHaveTextContent("Delete Selected (2)");

    fireEvent.click(bulkDeleteBtn);
    expect(
      screen.queryByTestId("archive-decision-row-archive-deal-02")
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("archive-decision-row-archive-deal-03")
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("No past project decisions recorded yet")
    ).toBeInTheDocument();
  });
});
