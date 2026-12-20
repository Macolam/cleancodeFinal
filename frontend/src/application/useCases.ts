import { toCardDraft, type CardDraftInput } from '../domain/cardDraft';
import type { Card, Evaluation, Metric, ReviewOutcome, ReviewSession } from '../domain/model';
import type { ReviewApi, ReviewRequest } from './ports/ReviewApi';
import type { SessionProgress, SessionStore } from './ports/SessionStore';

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
  constructor(
    private readonly api: ReviewApi,
    private readonly store: SessionStore,
  ) {}
  async execute(date?: string): Promise<ReviewSession> {
    const session = await this.api.startReviewSession(date);
    this.store.save({ session, outcomes: {} });
    return session;
  }
}

export class ResumeReviewSession {
  constructor(private readonly store: SessionStore) {}
  execute(today: string): SessionProgress | null {
    const progress = this.store.load();
    return progress?.session.date === today ? progress : null;
  }
}

export class EvaluateMeasure {
  constructor(private readonly api: ReviewApi) {}
  execute(cardId: string, measuredValue: number): Promise<Evaluation> {
    return this.api.evaluateMeasure(cardId, measuredValue);
  }
}

export class ReviewCard {
  constructor(
    private readonly api: ReviewApi,
    private readonly store: SessionStore,
  ) {}
  async execute(cardId: string, request: ReviewRequest): Promise<ReviewOutcome> {
    const outcome = await this.api.reviewCard(cardId, request);
    const progress = this.store.load();
    if (progress) this.store.save({ ...progress, outcomes: { ...progress.outcomes, [cardId]: outcome } });
    return outcome;
  }
}

export interface UseCases {
  listMetrics: ListMetrics;
  listCards: ListCards;
  createCard: CreateCard;
  startReviewSession: StartReviewSession;
  resumeReviewSession: ResumeReviewSession;
  evaluateMeasure: EvaluateMeasure;
  reviewCard: ReviewCard;
}

export function createUseCases(api: ReviewApi, store: SessionStore): UseCases {
  return {
    listMetrics: new ListMetrics(api),
    listCards: new ListCards(api),
    createCard: new CreateCard(api),
    startReviewSession: new StartReviewSession(api, store),
    resumeReviewSession: new ResumeReviewSession(store),
    evaluateMeasure: new EvaluateMeasure(api),
    reviewCard: new ReviewCard(api, store),
  };
}
