"use client";

import { useState, useEffect } from "react";
import {
  Vault,
  Plus,
  FileText,
  Layers,
  HelpCircle,
  GitBranch,
  Sparkles,
  Clock,
  FolderOpen,
  Trash2,
} from "lucide-react";
import { SAMPLE_DECKS } from "@/lib/sampleDecks";
import { StudyDeck, Rating } from "@/lib/types";
import { reviewFlashcard } from "@/lib/sm2";
import { SourceViewer } from "@/components/SourceViewer";
import { FlashcardDeck } from "@/components/FlashcardDeck";
import { QuizRunner } from "@/components/QuizRunner";
import { ConceptGraph } from "@/components/ConceptGraph";
import { ImportModal } from "@/components/ImportModal";

type ActiveTab = "summary" | "flashcards" | "quiz" | "graph";

const STORAGE_KEY = "arca_study_decks_v1";

export default function ArcaWorkspace() {
  const [decks, setDecks] = useState<StudyDeck[]>(SAMPLE_DECKS);
  const [activeDeckId, setActiveDeckId] = useState<string>(SAMPLE_DECKS[0].id);
  const [activeTab, setActiveTab] = useState<ActiveTab>("summary");
  const [activeCitationId, setActiveCitationId] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [now, setNow] = useState<number>(0);

  useEffect(() => {
    setNow(Date.now());
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as StudyDeck[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setDecks(parsed);
          setActiveDeckId(parsed[0].id);
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const persistDecks = (updated: StudyDeck[]) => {
    setDecks(updated);
    setNow(Date.now());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const activeDeck =
    decks.find((d) => d.id === activeDeckId) || decks[0];

  const totalDueCards =
    now === 0
      ? 0
      : decks.reduce(
          (sum, d) => sum + d.flashcards.filter((c) => c.nextReview <= now).length,
          0
        );

  const handleRateCard = (cardId: string, rating: Rating) => {
    const updated = decks.map((deck) => {
      if (deck.id !== activeDeck.id) return deck;
      return {
        ...deck,
        flashcards: deck.flashcards.map((fc) =>
          fc.id === cardId ? reviewFlashcard(fc, rating) : fc
        ),
      };
    });
    persistDecks(updated);
  };

  const handleDeckCreated = (newDeck: StudyDeck) => {
    const updated = [newDeck, ...decks];
    persistDecks(updated);
    setActiveDeckId(newDeck.id);
    setActiveTab("summary");
    setActiveCitationId(null);
  };

  const handleDeleteDeck = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (decks.length <= 1) return;
    const updated = decks.filter((d) => d.id !== id);
    persistDecks(updated);
    if (activeDeckId === id) {
      setActiveDeckId(updated[0].id);
    }
  };

  const categoryBadgeColor: Record<string, string> = {
    Definition: "border-zinc-700 bg-zinc-900 text-zinc-300",
    Formula: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    "Exam Trap": "border-red-500/40 bg-red-500/15 text-red-300",
    "Core Concept": "border-rose-500/30 bg-rose-500/10 text-rose-300",
  };

  return (
    <div className="flex h-screen flex-col bg-[#050505] text-zinc-100">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-900 bg-[#050505]/95 px-5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/40 bg-gradient-to-br from-red-600 to-rose-700 text-white shadow-[0_0_20px_rgba(239,68,68,0.35)]">
            <Vault className="h-4 w-4" />
          </div>
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-sm font-bold tracking-widest text-zinc-100">
              ARCA
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            <span className="hidden text-xs text-zinc-500 sm:inline">
              Citation-Grounded Active Recall Vault
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1.5 rounded-full border border-zinc-800/90 bg-[#0a0a0c] px-3 py-1 text-xs text-zinc-300 sm:flex">
            <Clock className="h-3.5 w-3.5 text-red-400" />
            <span>
              <strong className="text-zinc-100">{totalDueCards}</strong> SM-2 cards due
            </span>
          </div>
          <button
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-red-600 to-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-red-950/50 transition hover:from-red-500 hover:to-rose-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Import PDF / Notes
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-zinc-900 bg-[#060607] p-3.5 md:flex">
          <div className="mb-2.5 flex items-center gap-1.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
            <FolderOpen className="h-3.5 w-3.5 text-red-400" />
            Study Vaults ({decks.length})
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto">
            {decks.map((deck) => {
              const isSelected = deck.id === activeDeck.id;
              const due =
                now === 0
                  ? 0
                  : deck.flashcards.filter((c) => c.nextReview <= now).length;
              return (
                <div
                  key={deck.id}
                  onClick={() => {
                    setActiveDeckId(deck.id);
                    setActiveCitationId(null);
                  }}
                  className={`group cursor-pointer rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? "border-red-500/40 bg-gradient-to-r from-red-950/35 to-[#0d0a0b] text-zinc-100 shadow-[0_0_20px_-8px_rgba(239,68,68,0.4)]"
                      : "border-transparent bg-[#0a0a0c] text-zinc-400 hover:border-zinc-800 hover:text-zinc-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-red-400">
                      {deck.subject}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {due > 0 && (
                        <span className="rounded-full border border-red-500/30 bg-red-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-red-300">
                          {due} due
                        </span>
                      )}
                      {decks.length > 1 && (
                        <button
                          onClick={(e) => handleDeleteDeck(deck.id, e)}
                          title="Delete vault"
                          className="opacity-0 transition hover:text-red-400 group-hover:opacity-100"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs font-semibold">
                    {deck.title}
                  </p>
                </div>
              );
            })}
          </div>
        </aside>

        <main className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-2">
          <div className="min-h-0 overflow-hidden">
            <SourceViewer
              title={activeDeck.title}
              subject={activeDeck.subject}
              sections={activeDeck.sections}
              activeCitationId={activeCitationId}
              onSelectCitation={setActiveCitationId}
            />
          </div>

          <div className="flex min-h-0 flex-col bg-[#050505]">
            <div className="flex shrink-0 items-center gap-1 border-b border-zinc-900 px-4 py-2.5">
              {[
                { id: "summary", label: "Summary", icon: FileText },
                { id: "flashcards", label: "SM-2 Cards", icon: Layers },
                { id: "quiz", label: "Quiz", icon: HelpCircle },
                { id: "graph", label: "Concept Map", icon: GitBranch },
              ].map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id as ActiveTab)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${ active ? "border border-red-500/40 bg-red-500/15 text-red-200 shadow-[0_0_15px_-4px_rgba(239,68,68,0.4)]" : "text-zinc-400 hover:bg-zinc-900/80 hover:text-zinc-200" }`} > <Icon className={`h-3.5 w-3.5 ${active ? "text-red-400" : ""}`} />
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {activeTab === "summary" && (
                <div className="space-y-3.5">
                  {activeDeck.summary.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-zinc-800/80 bg-[#0b0b0d] p-4 transition hover:border-red-500/30"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                            categoryBadgeColor[item.category] ||
                            categoryBadgeColor["Core Concept"]
                          }`}
                        >
                          {item.category}
                        </span>
                        <button
                          onClick={() => setActiveCitationId(item.citationId)}
                          className="inline-flex items-center gap-1 rounded-md border border-red-500/30 bg-red-500/10 px-2 py-0.5 font-mono text-xs text-red-300 hover:bg-red-500/20"
                        >
                          <Sparkles className="h-3 w-3" />
                          {item.citationId}
                        </button>
                      </div>
                      <h3 className="text-sm font-semibold text-zinc-100">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "flashcards" && (
                <FlashcardDeck
                  cards={activeDeck.flashcards}
                  onRateCard={handleRateCard}
                  onSelectCitation={setActiveCitationId}
                />
              )}

              {activeTab === "quiz" && (
                <QuizRunner
                  questions={activeDeck.quiz}
                  onSelectCitation={setActiveCitationId}
                />
              )}

              {activeTab === "graph" && (
                <ConceptGraph concepts={activeDeck.concepts} />
              )}
            </div>
          </div>
        </main>
      </div>

      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onDeckCreated={handleDeckCreated}
      />
    </div>
  );
}