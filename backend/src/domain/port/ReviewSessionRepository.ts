import type { ReviewSession } from '../session/ReviewSession.js';
import type { ReviewDate } from '../shared/ReviewDate.js';

/** Port secondaire : historique des sessions de revue (agrégat ReviewSession). */
export interface ReviewSessionRepository {
  save(session: ReviewSession): Promise<void>;
  findByDate(date: ReviewDate): Promise<ReviewSession | null>;
  /** Session la plus récente, ou null si aucune session n'a encore eu lieu. */
  findLatest(): Promise<ReviewSession | null>;
}
