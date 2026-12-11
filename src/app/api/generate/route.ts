import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { StudyDeck, SummaryPoint, Flashcard, QuizQuestion, SourceSection } from "@/lib/types";

const DeckOutputSchema = z.object({
  title: z.string(),
  subject: z.string(),
  sections: z
    .array(
      z.object({
        id: z.string(),
        heading: z.string(),
        content: z.string(),
      })
    )
    .min(1),
  summary: z.array(
    z.object({
      id: z.string(),
      category: z.enum(["Definition", "Formula", "Exam Trap", "Core Concept"]),
      title: z.string(),
      detail: z.string(),
      citationId: z.string(),
    })
  ),
  flashcards: z.array(
    z.object({
      id: z.string(),
      front: z.string(),
      back: z.string(),
      citationId: z.string(),
    })
  ),
  quiz: z.array(
    z.object({
      id: z.string(),
      question: z.string(),
      options: z.array(z.string()).length(4),
      correctIndex: z.number().int().min(0).max(3),
      explanation: z.string(),
      citationId: z.string(),
      conceptTag: z.string(),
    })
  ),
  concepts: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      prerequisiteIds: z.array(z.string()),
      mastery: z.number().min(0).max(100),
    })
  ),
});

function cleanPdfText(raw: string): string {
  return raw
    .replace(/\[Page \d+\]/g, "\n\n")
    .replace(/\s+/g, " ")
    .replace(/([.?!])\s+(?=[A-Z])/g, "$1\n")
    .trim();
}

function extractSentences(text: string): string[] {
  return text
    .split(/\n+|(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 45 && s.length <= 320 && /[a-zA-Z]{4,}/.test(s));
}

function inferHeading(chunk: string, fallbackIndex: number): string {
  const firstLine = chunk.split(/\n|\./)[0].trim();
  const words = firstLine.split(/\s+/).slice(0, 6).join(" ");
  if (words.length >= 4 && words.length <= 55) {
    return words.replace(/[,:;]+$/, "");
  }
  return `Section ${fallbackIndex}`;
}

function buildSmartLocalDeck(
  rawText: string,
  subject: string,
  title: string
): StudyDeck {
  const normalized = cleanPdfText(rawText);
  const allSentences = extractSentences(normalized);

  const safeSentences =
    allSentences.length > 0
      ? allSentences
      : [normalized.slice(0, 400) || "Uploaded document content."];

  const sectionCount = Math.min(4, Math.max(1, Math.ceil(safeSentences.length / 4)));
  const perSection = Math.ceil(safeSentences.length / sectionCount);

  const sections: SourceSection[] = [];
  for (let i = 0; i < sectionCount; i++) {
    const slice = safeSentences.slice(i * perSection, (i + 1) * perSection);
    if (slice.length === 0) continue;
    const joined = slice.join(" ");
    sections.push({
      id: `§${i + 1}`,
      heading: inferHeading(slice[0], i + 1),
      content: joined.slice(0, 1200),
    });
  }

  const summary: SummaryPoint[] = [];
  const flashcards: Flashcard[] = [];
  const quiz: QuizQuestion[] = [];
  const now = Date.now();

  const candidateTerms: { term: string; definition: string; sectionId: string }[] = [];

  sections.forEach((sec) => {
    const secSentences = extractSentences(sec.content);
    secSentences.forEach((sentence) => {
      const defMatch = sentence.match(
        /^([A-Z][A-Za-z0-9\s\-()]{2,42}?)\s+(?:is|are|refers to|means|represents|defines)\s+(.{25,220})\.?$/
      );
      if (defMatch) {
        candidateTerms.push({
          term: defMatch[1].trim(),
          definition: defMatch[2].trim(),
          sectionId: sec.id,
        });
      }
    });

    const topSentences = secSentences.slice(0, 2);
    topSentences.forEach((s, idx) => {
      const isDef = /\b(is|are|refers to|defined as|means)\b/i.test(s);
      const isFormula = /[=+\-*/^]|O\(|complexity|equation|formula/i.test(s);
      summary.push({
        id: `sum-${sec.id}-${idx}`,
        category: isFormula ? "Formula" : isDef ? "Definition" : "Core Concept",
        title: inferHeading(s, summary.length + 1),
        detail: s,
        citationId: sec.id,
      });
    });
  });

  candidateTerms.slice(0, 6).forEach((item, idx) => {
    flashcards.push({
      id: `fc-def-${idx + 1}`,
      front: `What is ${item.term}?`,
      back: `${item.term} — ${item.definition}.`,
      citationId: item.sectionId,
      easinessFactor: 2.5,
      interval: 0,
      repetitions: 0,
      nextReview: now,
    });
  });

  if (flashcards.length < 4) {
    sections.forEach((sec, idx) => {
      const sents = extractSentences(sec.content);
      const target = sents[sents.length - 1] || sec.content.slice(0, 220);
      if (flashcards.length < 6) {
        flashcards.push({
          id: `fc-sec-${idx + 1}`,
          front: `Explain the key mechanism or takeaway regarding "${sec.heading}".`,
          back: target,
          citationId: sec.id,
          easinessFactor: 2.5,
          interval: 0,
          repetitions: 0,
          nextReview: now,
        });
      }
    });
  }

  const distractorPool = candidateTerms.map((c) => c.definition);
  const sentencePool = safeSentences.map((s) => s.slice(0, 140));

  candidateTerms.slice(0, 4).forEach((item, idx) => {
    const wrongChoices = distractorPool
      .filter((d) => d !== item.definition)
      .slice(0, 3);

    while (wrongChoices.length < 3) {
      const fallbackSent =
        sentencePool[(idx + wrongChoices.length + 1) % sentencePool.length] ||
        `A secondary property unrelated to ${item.term}`;
      if (!wrongChoices.includes(fallbackSent) && fallbackSent !== item.definition) {
        wrongChoices.push(fallbackSent);
      } else {
        wrongChoices.push(`An inverse condition where ${item.term} is disabled`);
      }
    }

    const correctIndex = idx % 4;
    const options = [...wrongChoices];
    options.splice(correctIndex, 0, item.definition);

    quiz.push({
      id: `q-term-${idx + 1}`,
      question: `According to your notes, which statement accurately describes "${item.term}"?`,
      options: options.slice(0, 4),
      correctIndex,
      explanation: `Directly stated in ${item.sectionId}: "${item.term} is ${item.definition}."`,
      citationId: item.sectionId,
      conceptTag: item.term,
    });
  });

  if (quiz.length === 0) {
    sections.slice(0, 3).forEach((sec, idx) => {
      const fact = extractSentences(sec.content)[0] || sec.content.slice(0, 140);
      const otherFacts = sections
        .filter((s) => s.id !== sec.id)
        .map((s) => extractSentences(s.content)[0] || s.heading);

      while (otherFacts.length < 3) {
        otherFacts.push(`None of the mechanisms described in ${sec.heading}`);
      }

      const correctIndex = idx % 4;
      const options = [...otherFacts.slice(0, 3)];
      options.splice(correctIndex, 0, fact);

      quiz.push({
        id: `q-fact-${idx + 1}`,
        question: `Which statement is directly supported by ${sec.id} (${sec.heading})?`,
        options: options.slice(0, 4),
        correctIndex,
        explanation: `Grounded in ${sec.id}: ${fact}`,
        citationId: sec.id,
        conceptTag: sec.heading,
      });
    });
  }

  return {
    id: `deck-${now}`,
    title: title || "Uploaded Study Notes",
    subject: subject || "General CS",
    createdAt: now,
    sections,
    summary: summary.slice(0, 6),
    flashcards: flashcards.slice(0, 6),
    quiz: quiz.slice(0, 4),
    concepts: sections.map((sec, idx) => ({
      id: `c-${idx + 1}`,
      label: sec.heading,
      prerequisiteIds: idx > 0 ? [`c-${idx}`] : [],
      mastery: 50,
    })),
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawText = String(body.text || "").slice(0, 24000);
    const subject = String(body.subject || "Computer Science").trim();
    const title = String(body.title || "Untitled Lecture Notes").trim();
    const userApiKey = String(body.apiKey || "").trim();

    if (rawText.length < 30) {
      return NextResponse.json(
        { error: "Please provide at least a paragraph of readable text." },
        { status: 400 }
      );
    }

    const apiKey = userApiKey || process.env.GEMINI_API_KEY || "";

    if (!apiKey) {
      const localDeck = buildSmartLocalDeck(rawText, subject, title);
      return NextResponse.json({
        deck: localDeck,
        mode: "local-nlp",
        notice:
          "Generated with Smart Local Extractor. Add a free Gemini API key for deep LLM synthesis.",
      });
    }

    const prompt = `You are an expert computer science and academic tutor. Read the following lecture notes carefully and generate a deeply relevant, accurate JSON study deck grounded strictly in the text provided.

STRICT RULES:
1. Divide the source notes into 2 to 4 cohesive sections with IDs "§1", "§2", "§3", "§4". Keep the actual informative content from the user's PDF in each section.
2. Every summary item, flashcard, and quiz question MUST directly test or summarize specific facts, formulas, algorithms, or concepts from the user's text—NEVER invent generic placeholders.
3. Every summary item, flashcard, and quiz question MUST reference a valid "citationId" ("§1", "§2", etc.) where that exact fact appears.
4. Quiz questions must have 4 plausible, topic-relevant options where only 1 is completely accurate according to the source text.
5. Output ONLY valid JSON matching this schema:
{
  "title": "${title}",
  "subject": "${subject}",
  "sections": [{ "id": "§1", "heading": "...", "content": "..." }],
  "summary": [{ "id": "s1", "category": "Definition" | "Formula" | "Exam Trap" | "Core Concept", "title": "...", "detail": "...", "citationId": "§1" }],
  "flashcards": [{ "id": "fc1", "front": "...", "back": "...", "citationId": "§1" }],
  "quiz": [{ "id": "q1", "question": "...", "options": ["...", "...", "...", "..."], "correctIndex": 0, "explanation": "...", "citationId": "§1", "conceptTag": "..." }],
  "concepts": [{ "id": "c1", "label": "...", "prerequisiteIds": [], "mastery": 50 }]
}

SOURCE DOCUMENT:
${rawText}`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.15,
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errBody = await geminiRes.text();
      if (userApiKey) {
        return NextResponse.json(
          {
            error: `Gemini API rejected the key (${geminiRes.status}). Check your key or leave it blank to use Local NLP mode. Details: ${errBody.slice(0, 140)}`,
          },
          { status: 400 }
        );
      }
      const localDeck = buildSmartLocalDeck(rawText, subject, title);
      return NextResponse.json({ deck: localDeck, mode: "local-nlp" });
    }

    const geminiData = await geminiRes.json();
    const rawJson =
      geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = DeckOutputSchema.parse(JSON.parse(rawJson));
    const now = Date.now();

    const deck: StudyDeck = {
      id: `deck-${now}`,
      title: parsed.title,
      subject: parsed.subject,
      createdAt: now,
      sections: parsed.sections,
      summary: parsed.summary,
      flashcards: parsed.flashcards.map((fc) => ({
        ...fc,
        easinessFactor: 2.5,
        interval: 0,
        repetitions: 0,
        nextReview: now,
      })),
      quiz: parsed.quiz,
      concepts: parsed.concepts,
    };

    return NextResponse.json({ deck, mode: "gemini" });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to synthesize study deck from document.",
      },
      { status: 500 }
    );
  }
}