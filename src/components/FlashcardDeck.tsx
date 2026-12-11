"use client";

import { useState, useEffect, useCallback } from "react";
import { RotateCw, CheckCircle2, Sparkles, CalendarClock } from "lucide-react";
import { Flashcard, Rating } from "@/lib/types";
import { getNextIntervalLabel } from "@/lib/sm2";

interface FlashcardDeckProps {
  cards: Flashcard[];
  onRateCard: (cardId: string, rating: Rating) => void;
  onSelectCitation: (id: string) => void;
}

const RATING_OPTIONS: { rating: Rating; label: string; color: string }[] = [
  { rating: 1, label: "Again", color: "border-red-500/40 bg-red-500/10 text-red-300 hover:bg-red-500/20" },
  { rating: 2, label: "Hard", color: "border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20" },
  { rating: 3, label: "Good", color: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20" },
  { rating: 4, label: "Easy", color: "border-zinc-500/40 bg-zinc-800/80 text-zinc-200 hover:bg-zinc-700/80" },
];

export function FlashcardDeck({
  cards,
  onRateCard,
  onSelectCitation,
}: FlashcardDeckProps) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const safeIndex = cards.length > 0 ? index % cards.length : 0;
  const currentCard = cards[safeIndex];

  const handleRate = useCallback(
    (rating: Rating) => {
      if (!currentCard) return;
      onRateCard(currentCard.id, rating);
      setFlipped(false);
      setIndex((prev) => (prev + 1) % cards.length);
    },
    [currentCard, cards.length, onRateCard]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && ["1", "2", "3", "4"].includes(e.key)) {
        handleRate(Number(e.key) as Rating);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flipped, handleRate]);

  if (!currentCard) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-zinc-800 bg-[#0b0b0d] text-zinc-400">
        <CheckCircle2 className="mb-2 h-8 w-8 text-red-400" />
        <p className="text-sm font-medium">No flashcards in this deck yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-zinc-400">
        <span>
          Card <strong className="text-zinc-100">{safeIndex + 1}</strong> of{" "}
          <strong className="text-zinc-100">{cards.length}</strong>
        </span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 font-mono text-zinc-400">
            <CalendarClock className="h-3.5 w-3.5 text-red-400" />
            EF: {currentCard.easinessFactor.toFixed(2)} · Int: {currentCard.interval}d
          </span>
          <button
            onClick={() => onSelectCitation(currentCard.citationId)}
            className="inline-flex items-center gap-1 rounded-md border border-red-500/30 bg-red-500/10 px-2 py-0.5 font-mono text-red-300 hover:bg-red-500/20"
          >
            <Sparkles className="h-3 w-3" />
            {currentCard.citationId}
          </button>
        </div>
      </div>

      <div
        onClick={() => setFlipped((f) => !f)}
        className="group relative flex min-h-[250px] cursor-pointer flex-col justify-between rounded-2xl border border-zinc-800/90 bg-[radial-gradient(ellipse_at_top,_rgba(239,68,68,0.09),_#0a0a0c_70%)] p-6 shadow-xl transition hover:border-red-500/50"
      >
        <div className="flex items-center justify-between">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${
              flipped
                ? "border-red-500/30 bg-red-500/10 text-red-300"
                : "border-zinc-800 bg-zinc-900 text-zinc-400"
            }`}
          >
            {flipped ? "Answer" : "Prompt"}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-zinc-500 group-hover:text-zinc-300">
            <RotateCw className="h-3.5 w-3.5" />
            Space or click to flip
          </span>
        </div>

        <p className="my-6 text-center text-base font-medium leading-relaxed text-zinc-100">
          {flipped ? currentCard.back : currentCard.front}
        </p>

        <div className="text-center text-[11px] text-zinc-500">
          {flipped ? "Rate recall difficulty (Keys 1–4)" : "Recall the answer before revealing"}
        </div>
      </div>

      {flipped ? (
        <div className="grid grid-cols-4 gap-2.5">
          {RATING_OPTIONS.map(({ rating, label, color }) => (
            <button
              key={rating}
              onClick={() => handleRate(rating)}
              className={`flex flex-col items-center rounded-xl border px-3 py-2.5 transition ${color}`}
            >
              <span className="text-xs font-semibold">
                {rating}. {label}
              </span>
              <span className="mt-0.5 font-mono text-[11px] opacity-80">
                {getNextIntervalLabel(currentCard, rating)}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <button
          onClick={() => setFlipped(true)}
          className="w-full rounded-xl bg-gradient-to-r from-red-600 to-rose-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-950/50 transition hover:from-red-500 hover:to-rose-500"
        >
          Show Answer
        </button>
      )}
    </div>
  );
}