"use client";

import { useEffect, useRef } from "react";
import { BookOpen, Sparkles } from "lucide-react";
import { SourceSection } from "@/lib/types";

interface SourceViewerProps {
  title: string;
  subject: string;
  sections: SourceSection[];
  activeCitationId: string | null;
  onSelectCitation: (id: string | null) => void;
}

export function SourceViewer({
  title,
  subject,
  sections,
  activeCitationId,
  onSelectCitation,
}: SourceViewerProps) {
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (activeCitationId && sectionRefs.current[activeCitationId]) {
      sectionRefs.current[activeCitationId]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [activeCitationId]);

  return (
    <div className="flex h-full flex-col border-r border-zinc-900 bg-[#070708]">
      <div className="flex items-center justify-between border-b border-zinc-900 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-400">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-red-400/90">
              {subject} · Grounded Source
            </span>
            <h2 className="text-sm font-semibold text-zinc-100 line-clamp-1">
              {title}
            </h2>
          </div>
        </div>
        {activeCitationId && (
          <button
            onClick={() => onSelectCitation(null)}
            className="rounded-md border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-300 transition hover:bg-red-500/20"
          >
            Clear {activeCitationId}
          </button>
        )}
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {sections.map((section) => {
          const isHighlighted = activeCitationId === section.id;
          return (
            <div
              key={section.id}
              ref={(el) => {
                sectionRefs.current[section.id] = el;
              }}
              onClick={() =>
                onSelectCitation(isHighlighted ? null : section.id)
              }
              className={`cursor-pointer rounded-xl border p-4 transition-all duration-200 ${
                isHighlighted
                  ? "border-red-500/70 bg-gradient-to-br from-red-950/35 via-[#0d090a] to-[#09090b] shadow-[0_0_30px_-6px_rgba(239,68,68,0.3)]"
                  : "border-zinc-800/70 bg-[#0b0b0d] hover:border-zinc-700/80"
              }`}
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${
                    isHighlighted
                      ? "border-red-500/40 bg-red-500/20 text-red-300"
                      : "border-zinc-800 bg-zinc-900 text-red-400"
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  {section.id}
                </span>
                <span className="text-xs font-medium text-zinc-400">
                  {section.heading}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-zinc-300">
                {section.content}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}