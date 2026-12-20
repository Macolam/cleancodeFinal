import { ApplicationError } from './ApplicationError.js';

export class CardNotFoundError extends ApplicationError {
  constructor(cardId: string) {
    super(`Fiche introuvable : « ${cardId} »`);
  }
}

export class NoReviewSessionError extends ApplicationError {
  constructor() {
    super("Aucune session de revue n'a été démarrée : démarrez la session du jour avant de revoir une fiche");
  }
}
