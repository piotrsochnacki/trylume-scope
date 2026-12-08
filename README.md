# TryLume Voice | Zero-UI AI Automation Agent

TryLume Voice is an applied AI application designed to completely eliminate manual form-clicking and field reporting friction. It captures unstructured chaos (voice notes, photos of defects, or loose field observations), processes it through multimodal LLM APIs, and enforces strict data structure to generate ready-to-use business reports.

## 🚀 The Business Problem Solved
Field workers, sales reps, and logistics personnel waste thousands of hours manually inputting data into CRMs, ERPs, or Excel sheets. Traditional apps require navigating complex UIs. TryLume Voice introduces a **Zero-UI approach**: provide the data naturally, and the system handles the strict formatting, validation, and export.

## ⚙️ Core Architecture & Guardrails

*   **Multimodal Processing:** Seamlessly handles both audio dictation and image analysis using leading LLM APIs.
*   **Strict JSON Schema Enforcement:** Acts as a primary guardrail. The LLM is restricted to outputting only validated, strictly typed JSON objects, preventing hallucinations in the final report.
*   **Enterprise-Grade Privacy:** Reports (.xlsx via SheetJS, PDF generation) are compiled **locally in the browser**. No sensitive corporate data is sent to external servers for document generation.
*   **Offline-Ready Foundation:** Built with service workers and aggressive cache-busting tailored for mobile environments (iOS Safari) to ensure high availability in the field.

## 🛠 Tech Stack
*   **Frontend:** React, TypeScript, Vite, Tailwind CSS
*   **AI Integration:** Google Cloud Vertex AI (Gemini) / DeepSeek API
*   **Data Processing:** SheetJS (`xlsx`), Local PDF generation (`jsPDF`)
*   **Architecture:** Agentic workflows with prompt chaining and strict output formatting

## 🔒 Security Note
This project adheres to strict security practices. API keys and Google Cloud Project IDs are managed entirely via environment variables and are never committed to version control.

## 💻 Local Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/piotrsochnacki/trylume-voice.git
   cd trylume-voice
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Fill in your `GOOGLE_CLOUD_PROJECT` and API credentials in `.env`.
4. Start the development server:
   ```bash
   npm run dev
   ```
