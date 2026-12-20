import { AuthenticationError, type AuthPort } from '../../application/port/AuthPort.js';
import { UserId } from '../../domain/index.js';

const BEARER_PATTERN = /^Bearer\s+(\S+)$/i;

/**
 * Adaptateur d'authentification de démonstration (l'authentification n'est attendue qu'au niveau
 * de l'architecture) : le jeton « Bearer <identifiant> » est pris tel quel comme identifiant, et une
 * requête sans jeton est attribuée à l'utilisateur par défaut, pour rester compatible avec le contrat.
 * Un vrai adaptateur (JWT, OAuth…) vérifierait la signature du jeton, sans rien changer d'autre.
 */
export class StubBearerAuth implements AuthPort {
  constructor(private readonly defaultUserId: UserId) {}

  async authenticate(authorizationHeader: string | undefined): Promise<UserId> {
    if (authorizationHeader === undefined || authorizationHeader.trim() === '') {
      return this.defaultUserId;
    }
    const match = BEARER_PATTERN.exec(authorizationHeader.trim());
    if (!match) {
      throw new AuthenticationError('jeton attendu au format « Bearer <jeton> »');
    }
    return UserId.of(match[1]);
  }
}
