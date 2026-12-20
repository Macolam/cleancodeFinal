/** Erreur levée par un cas d'usage (ressource introuvable, prérequis manquant…), hors règles du domaine. */
export abstract class ApplicationError extends Error {
  protected constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
