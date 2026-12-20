import type { Card, CardDraft, Evaluation, Metric, ReviewOutcome, ReviewSession } from '../../domain/model';

export interface ReviewRequest {
  measuredValue: number;
  forceConformity: boolean;
}

/** Port secondaire : tout ce dont le front a besoin du back. */
export interface ReviewApi {
  listMetrics(): Promise<Metric[]>;
  listCards(tags?: string[]): Promise<Card[]>;
  createCard(draft: CardDraft): Promise<Card>;
  startReviewSession(date?: string): Promise<ReviewSession>;
  evaluateMeasure(cardId: string, measuredValue: number): Promise<Evaluation>;
  reviewCard(cardId: string, request: ReviewRequest): Promise<ReviewOutcome>;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
