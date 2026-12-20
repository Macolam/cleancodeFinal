import { ApiError, type ReviewApi, type ReviewRequest } from '../application/ports/ReviewApi';
import type { Card, CardDraft, Evaluation, Metric, ReviewOutcome, ReviewSession } from '../domain/model';

type FetchFunction = typeof fetch;

/** Adaptateur sortant : implémente le port ReviewApi selon le contrat Swagger. */
export class HttpReviewApi implements ReviewApi {
  constructor(
    private readonly baseUrl: string,
    private readonly fetchFunction: FetchFunction = (...args) => fetch(...args),
  ) {}

  listMetrics(): Promise<Metric[]> {
    return this.send('GET', '/metrics');
  }

  listCards(tags: string[] = []): Promise<Card[]> {
    const query = new URLSearchParams(tags.map((tag) => ['tags', tag])).toString();
    return this.send('GET', query === '' ? '/cards' : `/cards?${query}`);
  }

  createCard(draft: CardDraft): Promise<Card> {
    return this.send('POST', '/cards', draft);
  }

  startReviewSession(date?: string): Promise<ReviewSession> {
    return this.send('POST', '/review-sessions', date ? { date } : undefined);
  }

  evaluateMeasure(cardId: string, measuredValue: number): Promise<Evaluation> {
    return this.send('POST', `/cards/${encodeURIComponent(cardId)}/evaluation`, { measuredValue });
  }

  reviewCard(cardId: string, request: ReviewRequest): Promise<ReviewOutcome> {
    return this.send('PATCH', `/cards/${encodeURIComponent(cardId)}/review`, request);
  }

  private async send<T>(method: string, path: string, body?: unknown): Promise<T> {
    const response = await this.fetchFunction(`${this.baseUrl}${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!response.ok) throw new ApiError(response.status, await this.readErrorMessage(response));
    return (await response.json()) as T;
  }

  private async readErrorMessage(response: Response): Promise<string> {
    try {
      const payload = (await response.json()) as { message?: string };
      return payload.message ?? response.statusText;
    } catch {
      return response.statusText || `Erreur ${response.status}`;
    }
  }
}
