import { useEffect, useRef, useState, type DragEvent } from "react";
import { FileText, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWorkspaceSettings } from "@/context/WorkspaceSettingsContext";
import {
  DEFAULT_MAX_CAPEX_LIMIT,
  RULE_ID_MAX_CAPEX,
  RULE_ID_MAX_PAYBACK,
  RULE_ID_MIN_MARGIN,
  getCurrencySymbol,
  type BaseCurrency,
} from "@/services/vertexBoardService";

export interface KnowledgeDocument {
  id: string;
  name: string;
  sizeLabel: string;
  type: "PDF" | "DOCX";
  updatedAt: string;
}

export const INITIAL_KNOWLEDGE_DOCUMENTS: KnowledgeDocument[] = [
  {
    id: "kb-doc-1",
    name: "Q3_Financial_Report.pdf",
    sizeLabel: "2.4 MB",
    type: "PDF",
    updatedAt: "Indexed · Active context",
  },
  {
    id: "kb-doc-2",
    name: "2026_OKRs.docx",
    sizeLabel: "840 KB",
    type: "DOCX",
    updatedAt: "Indexed · Active context",
  },
];

// Internal AI policy rule mappings kept hidden from the human-facing UI
export const INTERNAL_POLICY_RULE_IDS = {
  maxBudget: RULE_ID_MAX_CAPEX,
  maxPayback: RULE_ID_MAX_PAYBACK,
  minMargin: RULE_ID_MIN_MARGIN,
} as const;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

function inferDocumentType(filename: string): "PDF" | "DOCX" {
  return filename.toLowerCase().endsWith(".pdf") ? "PDF" : "DOCX";
}

interface KnowledgeBaseViewProps {
  documents?: KnowledgeDocument[];
  onDocumentsChange?: (documents: KnowledgeDocument[]) => void;
  companyDna?: string;
  onCompanyDnaChange?: (value: string) => void;
  maxCapexLimit?: number;
  onMaxCapexLimitChange?: (value: number) => void;
  currency?: BaseCurrency;
}

export function KnowledgeBaseView({
  documents: controlledDocuments,
  onDocumentsChange,
  companyDna: controlledCompanyDna,
  onCompanyDnaChange,
  maxCapexLimit: controlledMaxCapexLimit,
  onMaxCapexLimitChange,
  currency: controlledCurrency,
}: KnowledgeBaseViewProps = {}) {
  const { baseCurrency } = useWorkspaceSettings();
  const effectiveCurrency = controlledCurrency ?? baseCurrency;
  const currencySymbol = getCurrencySymbol(effectiveCurrency);
  const [internalDocuments, setInternalDocuments] = useState<
    KnowledgeDocument[]
  >(INITIAL_KNOWLEDGE_DOCUMENTS);
  const [internalCompanyDna, setInternalCompanyDna] = useState<string>("");
  const [internalMaxCapexLimit, setInternalMaxCapexLimit] = useState<number>(
    DEFAULT_MAX_CAPEX_LIMIT
  );
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dnaTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const documents = controlledDocuments ?? internalDocuments;
  const companyDna = controlledCompanyDna ?? internalCompanyDna;
  const maxCapexLimit = controlledMaxCapexLimit ?? internalMaxCapexLimit;

  const updateDocuments = (
    updater: (prev: KnowledgeDocument[]) => KnowledgeDocument[]
  ) => {
    const next = updater(documents);
    if (onDocumentsChange) {
      onDocumentsChange(next);
    } else {
      setInternalDocuments(next);
    }
  };

  const updateCompanyDna = (value: string) => {
    if (onCompanyDnaChange) {
      onCompanyDnaChange(value);
    } else {
      setInternalCompanyDna(value);
    }
  };

  const updateMaxCapexLimit = (value: number) => {
    const sanitized = Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
    if (onMaxCapexLimitChange) {
      onMaxCapexLimitChange(sanitized);
    } else {
      setInternalMaxCapexLimit(sanitized);
    }
  };

  useEffect(() => {
    const textarea = dnaTextareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.max(textarea.scrollHeight, 108)}px`;
  }, [companyDna]);

  const handleAddFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const incoming: KnowledgeDocument[] = Array.from(fileList).map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      sizeLabel: formatFileSize(file.size),
      type: inferDocumentType(file.name),
      updatedAt: "Indexed · Just now",
    }));

    updateDocuments((prev) => {
      const existingNames = new Set(prev.map((doc) => doc.name));
      const uniqueIncoming = incoming.filter(
        (doc) => !existingNames.has(doc.name)
      );
      return [...prev, ...uniqueIncoming];
    });
  };

  const handleDeleteDocument = (id: string) => {
    updateDocuments((prev) => prev.filter((doc) => doc.id !== id));
  };

  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    handleAddFiles(event.dataTransfer.files);
  };

  return (
    <div className="flex-1 flex flex-col font-sans font-normal space-y-5">
      {/* Section 1: Company Documents (Top Card) */}
      <section
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "bg-[#ffffff] hover:bg-[#fcfcfb] border shadow-sm dark:bg-neutral-950/55 dark:hover:bg-neutral-950/75 dark:border rounded-2xl p-5 backdrop-blur-md flex flex-col gap-4 transition-all duration-200 dark:shadow-lg",
          isDragging
            ? "border-[#0a0a0a] dark:border-white/30"
            : "border-black/[0.08] dark:border-white/[0.08]"
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white tracking-tight">
            Company Documents
          </h2>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(e) => {
              handleAddFiles(e.target.files);
              e.target.value = "";
            }}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200 transition-colors cursor-pointer shadow-xs"
          >
            <Plus strokeWidth={2} className="h-3.5 w-3.5" />
            <span>Add Document</span>
          </button>
        </div>

        {documents.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500 dark:text-white/50">
            No company documents uploaded yet. Click &ldquo;+ Add Document&rdquo; or drop files here.
          </div>
        ) : (
          <div className="divide-y divide-slate-200/70 dark:divide-white/[0.08] rounded-xl border border-slate-200/70 dark:border-white/[0.08] bg-slate-900/[0.02] dark:bg-black/20 overflow-hidden">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="px-4 py-3 flex items-center justify-between gap-4 hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.04] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-slate-900/[0.06] dark:bg-white/10 border border-slate-300/60 dark:border-white/10 flex items-center justify-center shrink-0">
                    <FileText
                      strokeWidth={1.75}
                      className="h-4 w-4 text-slate-700 dark:text-white/80"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-slate-900 dark:text-white truncate">
                        {doc.name}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-900/[0.06] dark:bg-white/10 text-slate-600 dark:text-white/75 shrink-0">
                        {doc.type}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-white/50 mt-0.5">
                      {doc.sizeLabel}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteDocument(doc.id)}
                  aria-label={`Remove ${doc.name}`}
                  className="p-1.5 rounded-lg text-slate-400 dark:text-white/45 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 strokeWidth={1.75} className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Company Rules & Financial Limits (Bottom Card — Single Header Only!) */}
      <section className="bg-[#f8f8f7] hover:bg-[#f5f5f3] border border-black/[0.08] shadow-sm dark:bg-neutral-950/55 dark:hover:bg-neutral-950/75 dark:border dark:border-white/[0.08] rounded-2xl p-5 backdrop-blur-md flex flex-col gap-5 transition-all duration-200 dark:shadow-lg">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white tracking-tight">
          Company Rules &amp; Financial Limits
        </h2>

        {/* 3 Clean Interactive Rule Cards in a Row */}
        <div
          data-testid="kb-rule-cards-grid"
          className="grid grid-cols-1 md:grid-cols-3 gap-3.5"
        >
          {/* Card 1: Max Budget (CAPEX Limit) */}
          <div
            data-rule-id={INTERNAL_POLICY_RULE_IDS.maxBudget}
            className="rounded-xl p-4 bg-slate-900/[0.03] dark:bg-black/25 backdrop-blur-md border border-slate-200/70 dark:border-white/10 flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="max-capex-limit-input"
                className="text-xs font-semibold text-slate-900 dark:text-white cursor-pointer"
              >
                Max Budget (CAPEX Limit)
              </label>
              <div className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 bg-white/80 dark:bg-black/40 border border-slate-300/70 dark:border-white/15">
                <span
                  data-testid="kb-currency-prefix"
                  className="text-xs font-semibold text-slate-600 dark:text-white/70 select-none"
                >
                  {currencySymbol}
                </span>
                <input
                  id="max-capex-limit-input"
                  type="number"
                  min={0}
                  step={25000}
                  aria-label="Max CAPEX"
                  value={maxCapexLimit}
                  onChange={(e) => updateMaxCapexLimit(Number(e.target.value))}
                  className="w-24 bg-transparent text-xs font-semibold tabular-nums text-slate-900 dark:text-white focus:outline-none"
                />
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-white/70 leading-relaxed">
              Automatically block projects requiring more upfront budget than this limit.
            </p>
          </div>

          {/* Card 2: Max Payback & Payment Terms */}
          <div
            data-rule-id={INTERNAL_POLICY_RULE_IDS.maxPayback}
            className="rounded-xl p-4 bg-slate-900/[0.03] dark:bg-black/25 backdrop-blur-md border border-slate-200/70 dark:border-white/10 flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                Max Payback &amp; Payment Terms
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                14 months / Net-45
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-white/70 leading-relaxed">
              Flag project briefs with slow payback or Net-60/90 payment terms.
            </p>
          </div>

          {/* Card 3: Minimum Profit Margin */}
          <div
            data-rule-id={INTERNAL_POLICY_RULE_IDS.minMargin}
            className="rounded-xl p-4 bg-slate-900/[0.03] dark:bg-black/25 backdrop-blur-md border border-slate-200/70 dark:border-white/10 flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                Minimum Profit Margin
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-500/15 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30">
                65% Gross Margin
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-white/70 leading-relaxed">
              Require minimum profitability after operational &amp; support costs.
            </p>
          </div>
        </div>

        {/* Single Clean Textarea: Additional Custom Guidelines */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="company-dna-textarea"
            className="text-xs font-semibold text-slate-900 dark:text-white tracking-tight"
          >
            Additional Custom Guidelines
          </label>
          <textarea
            id="company-dna-textarea"
            ref={dnaTextareaRef}
            aria-label="Additional Custom Guidelines"
            value={companyDna}
            onChange={(e) => updateCompanyDna(e.target.value)}
            rows={3}
            placeholder="Write any extra company rules in plain language (e.g., Never transfer IP ownership, always require mutual liability caps)..."
            className="min-h-[108px] w-full resize-none overflow-hidden rounded-xl px-4 py-3 bg-slate-900/[0.04] dark:bg-black/25 backdrop-blur-md border border-slate-300/60 dark:border-white/10 text-xs font-normal text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/35 leading-relaxed focus:outline-none focus:ring-1 focus:ring-slate-400/50 dark:focus:ring-white/20 transition-colors"
          />
        </div>
      </section>
    </div>
  );
}
