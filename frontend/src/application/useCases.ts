import { toCardDraft, type CardDraftInput } from '../domain/cardDraft';
import type { Card, Evaluation, Metric, ReviewOutcome, ReviewSession } from '../domain/model';
import type { ReviewApi, ReviewRequest } from './ports/ReviewApi';

export class ListMetrics {
  constructor(private readonly api: ReviewApi) {}
  execute(): Promise<Metric[]> {
    return this.api.listMetrics();
  }
}

export class ListCards {
  constructor(private readonly api: ReviewApi) {}
  execute(tags: string[] = []): Promise<Card[]> {
    return this.api.listCards(tags);
  }
}

export class CreateCard {
  constructor(private readonly api: ReviewApi) {}
  async execute(input: CardDraftInput): Promise<Card> {
    return this.api.createCard(toCardDraft(input));
  }
}

export class StartReviewSession {
  constructor(private readonly api: ReviewApi) {}
  execute(date?: string): Promise<ReviewSession> {
    return this.api.startReviewSession(date);
  }
}

export class EvaluateMeasure {
  constructor(private readonly api: ReviewApi) {}
  execute(cardId: string, measuredValue: number): Promise<Evaluation> {
    return this.api.evaluateMeasure(cardId, measuredValue);
  }
}

export class ReviewCard {
  constructor(private readonly api: ReviewApi) {}
  execute(cardId: string, request: ReviewRequest): Promise<ReviewOutcome> {
    return this.api.reviewCard(cardId, request);
  }
}

export interface UseCases {
  listMetrics: ListMetrics;
  listCards: ListCards;
  createCard: CreateCard;
  startReviewSession: StartReviewSession;
  evaluateMeasure: EvaluateMeasure;
  reviewCard: ReviewCard;
}

export function createUseCases(api: ReviewApi): UseCases {
  return {
    listMetrics: new ListMetrics(api),
    listCards: new ListCards(api),
    createCard: new CreateCard(api),
    startReviewSession: new StartReviewSession(api),
    evaluateMeasure: new EvaluateMeasure(api),
    reviewCard: new ReviewCard(api),
  };
}
