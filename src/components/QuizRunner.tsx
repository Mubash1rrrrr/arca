"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, Sparkles, RotateCcw, Award } from "lucide-react";
import { QuizQuestion } from "@/lib/types";

interface QuizRunnerProps {
  questions: QuizQuestion[];
  onSelectCitation: (id: string) => void;
}

export function QuizRunner({ questions, onSelectCitation }: QuizRunnerProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (questions.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-[#0b0b0d] p-8 text-center text-sm text-zinc-400">
        No quiz questions available for this deck yet.
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const score = questions.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-5">
      {submitted && (
        <div className="flex items-center justify-between rounded-xl border border-red-500/40 bg-red-950/25 p-4">
          <div className="flex items-center gap-3">
            <Award className="h-6 w-6 text-red-400" />
            <div>
              <p className="text-sm font-semibold text-zinc-100">
                Score: {score} / {questions.length} (
                {Math.round((score / questions.length) * 100)}%)
              </p>
              <p className="text-xs text-zinc-400">
                Click any citation badge below to verify missed concepts in your notes.
              </p>
            </div>
          </div>
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Retake
          </button>
        </div>
      )}

      {questions.map((q, qIdx) => {
        const picked = answers[q.id];
        return (
          <div
            key={q.id}
            className="space-y-3 rounded-xl border border-zinc-800/80 bg-[#0b0b0d] p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium text-zinc-100">
                <span className="mr-2 font-mono text-red-400">
                  Q{qIdx + 1}.
                </span>
                {q.question}
              </p>
              <button
                onClick={() => onSelectCitation(q.citationId)}
                className="shrink-0 inline-flex items-center gap-1 rounded-md border border-red-500/30 bg-red-500/10 px-2 py-0.5 font-mono text-xs text-red-300 hover:bg-red-500/20"
              >
                <Sparkles className="h-3 w-3" />
                {q.citationId}
              </button>
            </div>

            <div className="space-y-2">
              {q.options.map((opt, optIdx) => {
                const isSelected = picked === optIdx;
                const isCorrect = q.correctIndex === optIdx;

                let style =
                  "border-zinc-800/90 bg-[#070708] text-zinc-300 hover:border-zinc-700";
                if (submitted) {
                  if (isCorrect) {
                    style =
                      "border-emerald-500/60 bg-emerald-500/10 text-emerald-200";
                  } else if (isSelected && !isCorrect) {
                    style = "border-red-500/60 bg-red-500/15 text-red-200";
                  }
                } else if (isSelected) {
                  style =
                    "border-red-500/80 bg-red-500/15 text-red-100";
                }

                return (
                  <button
                    key={optIdx}
                    disabled={submitted}
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                    }
                    className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs transition ${style}`}
                  >
                    <span>{opt}</span>
                    {submitted && isCorrect && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    )}
                    {submitted && isSelected && !isCorrect && (
                      <XCircle className="h-4 w-4 shrink-0 text-red-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {submitted && (
              <div className="rounded-lg border border-zinc-800/80 bg-[#060607] p-3 text-xs leading-relaxed text-zinc-400">
                <strong className="text-zinc-200">Explanation: </strong>
                {q.explanation}
              </div>
            )}
          </div>
        );
      })}

      {!submitted && (
        <button
          disabled={answeredCount < questions.length}
          onClick={() => setSubmitted(true)}
          className="w-full rounded-xl bg-gradient-to-r from-red-600 to-rose-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-950/40 transition hover:from-red-500 hover:to-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {answeredCount < questions.length
            ? `Answer all questions to grade (${answeredCount}/${questions.length})`
            : "Submit Quiz"}
        </button>
      )}
    </div>
  );
}