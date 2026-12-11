export type Rating = 1 | 2 | 3 | 4;

export interface SourceSection {
  id: string;
  heading: string;
  content: string;
}

export interface SummaryPoint {
  id: string;
  category: "Definition" | "Formula" | "Exam Trap" | "Core Concept";
  title: string;
  detail: string;
  citationId: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  citationId: string;
  easinessFactor: number;
  interval: number;
  repetitions: number;
  nextReview: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  citationId: string;
  conceptTag: string;
}

export interface ConceptNode {
  id: string;
  label: string;
  prerequisiteIds: string[];
  mastery: number;
}

export interface StudyDeck {
  id: string;
  title: string;
  subject: string;
  createdAt: number;
  sections: SourceSection[];
  summary: SummaryPoint[];
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
  concepts: ConceptNode[];
}