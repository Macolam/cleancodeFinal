import type { ErrorRequestHandler } from 'express';
import { ApplicationError } from '../../application/ApplicationError.js';
import { CardNotFoundError } from '../../application/errors.js';
import { AuthenticationError } from '../../application/port/AuthPort.js';
import {
  DomainError,
  InvalidCardIdError,
  SessionAlreadyStartedError,
  SessionOutOfOrderError,
} from '../../domain/index.js';
import { InvalidRequestError } from './requestParsing.js';

/** Classe d'erreur, y compris abstraite ou à constructeur protégé (DomainError, ApplicationError). */
type ErrorClass = Function & { prototype: Error };

/** Correspondance erreur → statut HTTP (cf. docs/domaine.md). Toute autre erreur du domaine vaut 400. */
const STATUS_BY_ERROR: ReadonlyArray<readonly [ErrorClass, number]> = [
  [InvalidCardIdError, 404],
  [CardNotFoundError, 404],
  [SessionAlreadyStartedError, 409],
  [SessionOutOfOrderError, 409],
  [AuthenticationError, 401],
  [DomainError, 400],
  [ApplicationError, 400],
  [InvalidRequestError, 400],
];

/** Erreur levée par Express lui-même, par exemple un corps JSON mal formé (statut 4xx exposable). */
function isClientHttpError(error: unknown): error is Error & { status: number } {
  const status = (error as { status?: unknown } | null)?.status;
  return error instanceof Error && typeof status === 'number' && status >= 400 && status < 500;
}

function statusOf(error: unknown): number {
  const match = STATUS_BY_ERROR.find(([errorClass]) => error instanceof errorClass);
  if (match) {
    return match[1];
  }
  return isClientHttpError(error) ? error.status : 500;
}

/** Traduit toute erreur en réponse { message } conforme au contrat. */
export function errorHandler(logError: (error: unknown) => void = console.error): ErrorRequestHandler {
  return (error, _request, response, _next) => {
    const status = statusOf(error);
    if (status === 500) {
      logError(error);
    }
    const message = status === 500 ? 'Erreur interne du serveur' : (error as Error).message;
    response.status(status).json({ message });
  };
}
