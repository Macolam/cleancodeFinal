import {
  ReviewSession,
  type ReviewDate,
  type ReviewSessionRepository,
  type ReviewSessionSnapshot,
  type UserId,
} from '../../domain/index.js';

/** Adaptateur sortant : historique des sessions de chaque utilisateur, conservé en mémoire. */
export class InMemoryReviewSessionRepository implements ReviewSessionRepository {
  private readonly snapshotsByOwner = new Map<string, ReviewSessionSnapshot[]>();

  async save(ownerId: UserId, session: ReviewSession): Promise<void> {
    const otherSessions = this.snapshotsOf(ownerId).filter((snapshot) => snapshot.date !== session.date.toString());
    this.snapshotsByOwner.set(ownerId.toString(), [...otherSessions, session.toSnapshot()]);
  }

  async findByDate(ownerId: UserId, date: ReviewDate): Promise<ReviewSession | null> {
    const snapshot = this.snapshotsOf(ownerId).find((candidate) => candidate.date === date.toString());
    return snapshot ? ReviewSession.restore(snapshot) : null;
  }

  async findLatest(ownerId: UserId): Promise<ReviewSession | null> {
    const sessions = this.snapshotsOf(ownerId).map((snapshot) => ReviewSession.restore(snapshot));
    return sessions.reduce<ReviewSession | null>(
      (latest, session) => (latest === null || latest.date.isBefore(session.date) ? session : latest),
      null,
    );
  }

  private snapshotsOf(ownerId: UserId): ReviewSessionSnapshot[] {
    return this.snapshotsByOwner.get(ownerId.toString()) ?? [];
  }
}
