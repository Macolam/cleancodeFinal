import { Router } from 'express';
import type { CreateCard } from '../../application/card/CreateCard.js';
import type { ListCards } from '../../application/card/ListCards.js';
import type { ListMetrics } from '../../application/card/ListMetrics.js';
import type { EvaluateMeasure } from '../../application/review/EvaluateMeasure.js';
import type { RecordReview } from '../../application/review/RecordReview.js';
import type { StartReviewSession } from '../../application/review/StartReviewSession.js';
import { currentUser } from './authenticate.js';
import {
  toCardJson,
  toEvaluationJson,
  toMetricJson,
  toReviewOutcomeJson,
  toReviewSessionJson,
} from './presenters.js';
import { parseCreateCard, parseMeasuredValue, parseReview, parseSessionDate, parseTagsQuery } from './requestParsing.js';

export interface UseCases {
  readonly listMetrics: ListMetrics;
  readonly listCards: ListCards;
  readonly createCard: CreateCard;
  readonly startReviewSession: StartReviewSession;
  readonly evaluateMeasure: EvaluateMeasure;
  readonly recordReview: RecordReview;
}

/** Adaptateur entrant : routes REST du contrat docs/swagger.yaml, une par cas d'usage. */
export function createRoutes(useCases: UseCases): Router {
  const router = Router();

  router.get('/metrics', (_request, response) => {
    response.json(useCases.listMetrics.execute().map(toMetricJson));
  });

  router.get('/cards', async (request, response) => {
    const cards = await useCases.listCards.execute(currentUser(response), parseTagsQuery(request.query.tags));
    response.json(cards.map(toCardJson));
  });

  router.post('/cards', async (request, response) => {
    const card = await useCases.createCard.execute(currentUser(response), parseCreateCard(request.body));
    response.status(201).json(toCardJson(card));
  });

  router.post('/review-sessions', async (request, response) => {
    const session = await useCases.startReviewSession.execute(currentUser(response), parseSessionDate(request.body));
    response.status(201).json(toReviewSessionJson(session));
  });

  router.post('/cards/:cardId/evaluation', async (request, response) => {
    const evaluation = await useCases.evaluateMeasure.execute(
      currentUser(response),
      request.params.cardId,
      parseMeasuredValue(request.body),
    );
    response.json(toEvaluationJson(evaluation));
  });

  router.patch('/cards/:cardId/review', async (request, response) => {
    const outcome = await useCases.recordReview.execute(
      currentUser(response),
      request.params.cardId,
      parseReview(request.body),
    );
    response.json(toReviewOutcomeJson(outcome));
  });

  return router;
}
