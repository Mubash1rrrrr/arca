"use client";

import { ArrowRight, GitBranch } from "lucide-react";
import { ConceptNode } from "@/lib/types";

interface ConceptGraphProps {
  concepts: ConceptNode[];
}

export function ConceptGraph({ concepts }: ConceptGraphProps) {
  const labelMap = Object.fromEntries(concepts.map((c) => [c.id, c.label]));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs text-zinc-400">
        <GitBranch className="h-4 w-4 text-red-400" />
        <span>
          Prerequisite dependency chain extracted from lecture structure
        </span>
      </div>

      <div className="space-y-3">
        {concepts.map((node, idx) => (
          <div
            key={node.id}
            className="rounded-xl border border-zinc-800/80 bg-[#0b0b0d] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-red-500/30 bg-red-500/15 font-mono text-xs font-semibold text-red-300">
                  {idx + 1}
                </span>
                <span className="text-sm font-semibold text-zinc-100">
                  {node.label}
                </span>
              </div>
              <span className="font-mono text-xs text-red-400">
                {node.mastery}% mastery
              </span>
            </div>

            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-900">
              <div
                className="h-full rounded-full bg-gradient-to-r from-red-600 via-rose-500 to-amber-400"
                style={{ width: `${node.mastery}%` }}
              />
            </div>

            {node.prerequisiteIds.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400">
                <span>Requires:</span>
                {node.prerequisiteIds.map((pid) => (
                  <span
                    key={pid}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-[#060607] px-2 py-0.5 text-zinc-300"
                  >
                    {labelMap[pid] || pid}
                    <ArrowRight className="h-2.5 w-2.5 text-red-400" />
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}