import {
  ReviewDate,
  ReviewSessionPlanner,
  type CardRepository,
  type ClockPort,
  type ReviewCard,
  type ReviewSessionRepository,
  type UserId,
} from '../../domain/index.js';

export interface StartedReviewSession {
  readonly date: ReviewDate;
  readonly cards: ReviewCard[];
}

/** Cas d'usage : démarre la session de revue d'un jour (par défaut aujourd'hui) et renvoie les fiches à revoir. */
export class StartReviewSession {
  constructor(
    private readonly cards: CardRepository,
    private readonly sessions: ReviewSessionRepository,
    private readonly clock: ClockPort,
    private readonly planner: ReviewSessionPlanner = new ReviewSessionPlanner(),
  ) {}

  async execute(ownerId: UserId, date?: string): Promise<StartedReviewSession> {
    const sessionDate = date === undefined ? this.clock.today() : ReviewDate.fromString(date);
    const ownedCards = await this.cards.findAllByOwner(ownerId);
    const latestSession = await this.sessions.findLatest(ownerId);

    const session = this.planner.plan(sessionDate, ownedCards, latestSession);
    await this.sessions.save(ownerId, session);

    return { date: session.date, cards: ownedCards.filter((card) => session.includes(card.id)) };
  }
}
