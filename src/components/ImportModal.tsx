"use client";

import { useState } from "react";
import { X, Upload, Sparkles, KeyRound, Loader2, FileText } from "lucide-react";
import { extractTextFromFile } from "@/lib/pdfExtract";
import { StudyDeck } from "@/lib/types";

interface ImportModalProps {
  open: boolean;
  onClose: () => void;
  onDeckCreated: (deck: StudyDeck) => void;
}

export function ImportModal({ open, onClose, onDeckCreated }: ImportModalProps) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Computer Science");
  const [text, setText] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setFileName(file.name);
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, ""));
    }
    try {
      setStatus("Extracting text from document...");
      const extracted = await extractTextFromFile(file);
      setText(extracted);
      setStatus("");
    } catch {
      setError("Could not read PDF text. Try pasting the notes directly.");
      setStatus("");
    }
  };

  const handleSynthesize = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setStatus("Synthesizing cited notes, SM-2 cards, and quiz...");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, subject, text, apiKey }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Synthesis failed");
      }
      onDeckCreated(data.deck);
      setTitle("");
      setText("");
      setFileName("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
      setStatus("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-xl rounded-2xl border border-zinc-800/90 bg-[#09090b] p-6 shadow-[0_0_50px_-12px_rgba(239,68,68,0.25)]">
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-red-400" />
            <h2 className="text-base font-semibold text-zinc-100">
              Synthesize New Study Vault
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSynthesize} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">
                Deck Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Virtual Memory & Paging"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-[#050506] px-3 py-2 text-xs text-zinc-100 outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">
                Subject Folder
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Operating Systems"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-[#050506] px-3 py-2 text-xs text-zinc-100 outline-none focus:border-red-500"
              />
            </div>
          </div>

          <div>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-zinc-700/90 bg-[#060608] px-4 py-3 text-xs text-zinc-300 transition hover:border-red-500/60">
              <span className="flex items-center gap-2">
                {fileName ? (
                  <>
                    <FileText className="h-4 w-4 text-red-400" />
                    <span className="font-medium text-zinc-100">{fileName}</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 text-red-400" />
                    <span>Upload PDF, Markdown (.md), or Text (.txt)</span>
                  </>
                )}
              </span>
              <span className="rounded bg-zinc-900 px-2 py-0.5 text-[11px] text-zinc-400">
                Browse
              </span>
              <input
                type="file"
                accept=".pdf,.md,.txt"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">
              Lecture Notes Content
            </label>
            <textarea
              rows={5}
              required
              placeholder="Paste raw lecture notes or upload a PDF above..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-[#050506] p-3 text-xs leading-relaxed text-zinc-200 outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-zinc-400">
              <KeyRound className="h-3.5 w-3.5 text-red-400" />
              Optional Gemini API Key (BYOK for AI synthesis; works offline without key)
            </label>
            <input
              type="password"
              placeholder="AIzaSy... (leave blank to use built-in parser)"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-[#050506] px-3 py-2 text-xs text-zinc-100 outline-none focus:border-red-500"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </p>
          )}

          {status && (
            <p className="flex items-center gap-2 text-xs text-red-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {status}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-800 px-4 py-2 text-xs font-medium text-zinc-400 hover:bg-zinc-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || text.trim().length < 30}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-red-600 to-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-red-950/50 transition hover:from-red-500 hover:to-rose-500 disabled:opacity-40"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Generate Study Vault
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}