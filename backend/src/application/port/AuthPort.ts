import type { UserId } from '../../domain/index.js';
import { ApplicationError } from '../ApplicationError.js';

export class AuthenticationError extends ApplicationError {
  constructor(reason: string) {
    super(`Authentification refusée : ${reason}`);
  }
}

/**
 * Port primaire d'authentification : vérifie les informations d'identification d'une requête
 * et en déduit l'utilisateur courant. Le domaine ne connaît que le UserId obtenu.
 */
export interface AuthPort {
  /** @throws AuthenticationError si le jeton fourni est refusé. */
  authenticate(authorizationHeader: string | undefined): Promise<UserId>;
}
