import type { ReviewSession } from '../session/ReviewSession.js';
import type { ReviewDate } from '../shared/ReviewDate.js';
import type { UserId } from '../shared/UserId.js';

/** Port secondaire : historique des sessions de revue (agrégat ReviewSession), propre à chaque utilisateur. */
export interface ReviewSessionRepository {
  save(ownerId: UserId, session: ReviewSession): Promise<void>;
  findByDate(ownerId: UserId, date: ReviewDate): Promise<ReviewSession | null>;
  /** Session la plus récente, ou null si aucune session n'a encore eu lieu. */
  findLatest(ownerId: UserId): Promise<ReviewSession | null>;
}
