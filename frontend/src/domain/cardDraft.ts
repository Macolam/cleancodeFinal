import type { CardDraft, MetricCode } from './model';

export interface CardDraftInput {
  module: string;
  metric: MetricCode | '';
  threshold: string;
  tags: string;
}

export class InvalidCardDraftError extends Error {
  constructor(public readonly reasons: string[]) {
    super(reasons.join(' '));
  }
}

export function parseTags(raw: string): string[] {
  const tags = raw
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
  return [...new Set(tags)];
}

export function toCardDraft(input: CardDraftInput): CardDraft {
  const reasons: string[] = [];
  const threshold = Number(input.threshold);

  if (input.module.trim() === '') reasons.push('Le module est obligatoire.');
  if (input.metric === '') reasons.push('Choisissez une métrique.');
  if (input.threshold.trim() === '' || !(threshold > 0)) reasons.push('Le seuil doit être strictement positif.');
  if (reasons.length > 0 || input.metric === '') throw new InvalidCardDraftError(reasons);

  return {
    module: input.module.trim(),
    metric: input.metric,
    threshold,
    tags: parseTags(input.tags),
  };
}
