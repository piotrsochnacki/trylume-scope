<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture
- All demo content lives in src/data/mockScenarios.ts and is served through src/services/aiPipelineService.ts, so live AI calls can replace the simulated functions without touching UI.
- The app is a single zero-login screen in src/routes/index.tsx (TryLume Flow): header with demo pills, 50/50 split of raw input and structured report.
- Excel export uses the `xlsx` package via dynamic import inside the click handler; PDF export uses window.print() with a print stylesheet scoped to #flow-document.
- Simulations must never pretend to verify edited documents; custom notes use source-preserving local organisation (reportFromText) until connected automation is explicitly sent.
