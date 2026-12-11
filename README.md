# Arca — Citation-Grounded AI Study Vault & Active Recall Engine

![Arca Citation Workspace](./preview/dashboard.png)

| Active Recall Quiz | PDF & Lecture Synthesis Modal |
| :---: | :---: |
| ![Active Recall Quiz](./preview/quiz.png) | ![PDF Import Modal](./preview/import.png) |

**Arca** is a dark-mode academic knowledge vault that transforms raw lecture notes and PDF documents into citation-grounded summaries, SuperMemo-2 (SM-2) spaced-repetition flashcards, active-recall quizzes, and prerequisite concept graphs.

## Key Engineering Highlights

* **Paragraph-Level Citation Grounding (`[§1]`–`[§4]`):** Every synthesized summary card, flashcard, and quiz question is validated against a strict `Zod` schema requiring a valid `citationId`. Clicking any citation badge scrolls to and highlights the exact source paragraph in the split-pane viewer.
* **SuperMemo-2 (SM-2) Spaced Repetition Scheduler:** Implements the SM-2 algorithm (`easinessFactor`, `interval`, `repetitions`, `nextReview`) in pure TypeScript so recall ratings (`Again`, `Hard`, `Good`, `Easy`) mathematically adapt future review intervals.
* **Client-Side PDF Extraction + Hybrid Synthesis Pipeline:** Extracts text from multi-page `.pdf`, `.md`, and `.txt` files in the browser via `pdfjs-dist`, paired with a Next.js API route supporting Gemini 2.5 Flash structured JSON generation, Bring-Your-Own-Key (BYOK), and a zero-key local NLP extractor.
* **Prerequisite Concept Dependency Graph:** Maps foundational-to-advanced concept ordering and mastery progress across subjects.

## System Architecture

```text
  [PDF / MD / TXT Upload]
            │
            ▼
  Client PDF Extractor (pdfjs-dist)
            │
            ▼
  POST /api/generate ──► Gemini 2.5 Flash (Structured JSON) ──► Zod Schema Validator
            │                                                           │
            └── (No API Key) ──► Smart Local NLP Extractor ─────────────┘
                                                                        │
                                                                        ▼
                                                     Split-Pane Workspace + LocalStorage
                                                    ┌───────────────┬───────────────────┐
                                                    │ Source Viewer │  SM-2 Scheduler   │
                                                    │ (§ Highlight) │  Quiz & Graph UI  │
                                                    └───────────────┴───────────────────┘


                                                    # Arca — Citation-Grounded AI Study Vault & Active Recall Engine

**[Live Demo: arca-theta-two.vercel.app](https://arca-theta-two.vercel.app/)**
