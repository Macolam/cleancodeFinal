import type { ReviewOutcome, ReviewSession } from '../../domain/model';

export interface SessionProgress {
  session: ReviewSession;
  outcomes: Record<string, ReviewOutcome>;
}

/**
 * Port secondaire : mémorise la session en cours. Le back n'en autorise qu'une par jour,
 * il ne faut donc pas la perdre au rechargement de la page.
 */
export interface SessionStore {
  load(): SessionProgress | null;
  save(progress: SessionProgress): void;
}
