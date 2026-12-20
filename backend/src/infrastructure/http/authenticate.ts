import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { AuthPort } from '../../application/port/AuthPort.js';
import type { UserId } from '../../domain/index.js';

/** Middleware d'adaptateur entrant : place l'utilisateur authentifié dans res.locals.userId. */
export function authenticate(auth: AuthPort): RequestHandler {
  return async (request: Request, response: Response, next: NextFunction) => {
    response.locals.userId = await auth.authenticate(request.get('Authorization'));
    next();
  };
}

/** Utilisateur courant d'une requête déjà passée par le middleware authenticate. */
export function currentUser(response: Response): UserId {
  return response.locals.userId as UserId;
}
