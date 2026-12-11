import { Flashcard, Rating } from "./types";

const QUALITY_MAP: Record<Rating, number> = {
  1: 1,
  2: 3,
  3: 4,
  4: 5,
};

export function reviewFlashcard(card: Flashcard, rating: Rating): Flashcard {
  const q = QUALITY_MAP[rating];
  let { easinessFactor, interval, repetitions } = card;

  if (q < 3) {
    repetitions = 0;
    interval = 0;
  } else {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easinessFactor);
    }
    repetitions += 1;
  }

  easinessFactor = Math.max(
    1.3,
    easinessFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  );

  const nextReview =
    q < 3
      ? Date.now() + 60 * 1000
      : Date.now() + interval * 24 * 60 * 60 * 1000;

  return {
    ...card,
    easinessFactor: Number(easinessFactor.toFixed(2)),
    interval,
    repetitions,
    nextReview,
  };
}

export function getNextIntervalLabel(card: Flashcard, rating: Rating): string {
  const updated = reviewFlashcard(card, rating);
  if (updated.interval === 0) return "1m";
  if (updated.interval === 1) return "1d";
  return `${updated.interval}d`;
}