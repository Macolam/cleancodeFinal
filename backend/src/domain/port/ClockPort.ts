import type { ReviewDate } from '../shared/ReviewDate.js';

/** Port secondaire : le domaine obtient la date du jour sans dépendre de l'horloge système. */
export interface ClockPort {
  today(): ReviewDate;
}
