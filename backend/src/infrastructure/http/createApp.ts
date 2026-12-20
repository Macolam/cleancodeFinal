import cors from 'cors';
import express, { type Express } from 'express';
import type { AuthPort } from '../../application/port/AuthPort.js';
import { authenticate } from './authenticate.js';
import { errorHandler } from './errorHandler.js';
import { createRoutes, type UseCases } from './routes.js';

export interface AppDependencies {
  readonly useCases: UseCases;
  readonly auth: AuthPort;
  readonly logError?: (error: unknown) => void;
}

/** Application Express : CORS (front sur un autre port), JSON, authentification, routes et erreurs. */
export function createApp({ useCases, auth, logError }: AppDependencies): Express {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(authenticate(auth));
  app.use(createRoutes(useCases));
  app.use((request, response) => {
    response.status(404).json({ message: `Route inconnue : ${request.method} ${request.path}` });
  });
  app.use(errorHandler(logError));
  return app;
}
