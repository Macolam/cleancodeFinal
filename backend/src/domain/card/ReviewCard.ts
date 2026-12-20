import { CardReviewed } from '../event/CardReviewed.js';
import { CardStabilized } from '../event/CardStabilized.js';
import { Evaluation } from '../evaluation/Evaluation.js';
import type { MeasuredValue } from '../evaluation/MeasuredValue.js';
import type { Metric, MetricCode } from '../metric/Metric.js';
import type { MetricRegistry } from '../metric/MetricRegistry.js';
import { AggregateRoot } from '../shared/AggregateRoot.js';
import { ReviewDate } from '../shared/ReviewDate.js';
import { UserId } from '../shared/UserId.js';
import { CardId } from './CardId.js';
import { Level } from './Level.js';
import { ModulePath } from './ModulePath.js';
import type { ReviewOutcome } from './ReviewOutcome.js';
import { Tags } from './Tags.js';
import { Threshold } from './Threshold.js';

export interface NewReviewCard {
  readonly id: CardId;
  readonly ownerId: UserId;
  readonly module: ModulePath;
  readonly metric: Metric;
  readonly threshold: Threshold;
  readonly tags?: Tags;
}

export interface ReviewOptions {
  /** Dérogation : la fiche est considérée conforme quelle que soit la mesure. */
  readonly forceConformity?: boolean;
}

/** État primitif d'une fiche, utilisé par les adaptateurs de persistance. */
export interface ReviewCardSnapshot {
  readonly id: string;
  readonly ownerId: string;
  readonly module: string;
  readonly metric: MetricCode;
  readonly threshold: number;
  readonly tags: readonly string[];
  readonly level: string;
  readonly lastReviewDate: string | null;
}

/** Racine d'agrégat : fiche de revue d'un module selon une métrique et un seuil. */
export class ReviewCard extends AggregateRoot {
  private constructor(
    readonly id: CardId,
    readonly ownerId: UserId,
    readonly module: ModulePath,
    readonly metric: Metric,
    readonly threshold: Threshold,
    readonly tags: Tags,
    private currentLevel: Level,
    private lastReview: ReviewDate | null,
  ) {
    super();
  }

  static create({ id, ownerId, module, metric, threshold, tags = Tags.none() }: NewReviewCard): ReviewCard {
    return new ReviewCard(id, ownerId, module, metric, threshold, tags, Level.initial(), null);
  }

  static restore(snapshot: ReviewCardSnapshot, metrics: MetricRegistry): ReviewCard {
    return new ReviewCard(
      CardId.fromString(snapshot.id),
      UserId.of(snapshot.ownerId),
      ModulePath.of(snapshot.module),
      metrics.findByCode(snapshot.metric),
      Threshold.of(snapshot.threshold),
      Tags.of(snapshot.tags),
      Level.fromName(snapshot.level),
      snapshot.lastReviewDate === null ? null : ReviewDate.fromString(snapshot.lastReviewDate),
    );
  }

  isOwnedBy(userId: UserId): boolean {
    return this.ownerId.equals(userId);
  }

  get level(): Level {
    return this.currentLevel;
  }

  get lastReviewDate(): ReviewDate | null {
    return this.lastReview;
  }

  /** Compare une mesure au seuil de la fiche, sans changer son état. */
  evaluate(measuredValue: MeasuredValue): Evaluation {
    return Evaluation.of(this.metric.comparison, this.threshold, measuredValue);
  }

  /** Enregistre la mesure relevée ce jour et fait évoluer le niveau de la fiche. */
  review(measuredValue: MeasuredValue, date: ReviewDate, { forceConformity = false }: ReviewOptions = {}): ReviewOutcome {
    const previousLevel = this.currentLevel;
    const evaluation = this.evaluate(measuredValue);
    const waived = forceConformity && !evaluation.isConform();
    const retainedConformity = waived ? 'CONFORM' : evaluation.conformity;

    this.currentLevel = previousLevel.afterReview(retainedConformity);
    this.lastReview = date;
    this.recordReviewEvents(date, previousLevel, evaluation, waived);

    return { card: this, evaluation, previousLevel, waived };
  }

  /** Une fiche est due si elle n'a jamais été revue ou si le délai de son niveau est écoulé. */
  isDueOn(date: ReviewDate): boolean {
    if (this.currentLevel.isStabilized()) {
      return false;
    }
    if (this.lastReview === null) {
      return true;
    }
    return date.isOnOrAfter(this.lastReview.addDays(this.currentLevel.reviewDelayInDays()));
  }

  wasReviewedOn(date: ReviewDate): boolean {
    return this.lastReview?.equals(date) ?? false;
  }

  toSnapshot(): ReviewCardSnapshot {
    return {
      id: this.id.toString(),
      ownerId: this.ownerId.toString(),
      module: this.module.toString(),
      metric: this.metric.code,
      threshold: this.threshold.value,
      tags: this.tags.toArray(),
      level: this.currentLevel.name,
      lastReviewDate: this.lastReview?.toString() ?? null,
    };
  }

  private recordReviewEvents(date: ReviewDate, previousLevel: Level, evaluation: Evaluation, waived: boolean): void {
    this.record(new CardReviewed(this.id, date, previousLevel, this.currentLevel, evaluation.conformity, waived));
    if (this.currentLevel.isStabilized()) {
      this.record(new CardStabilized(this.id, date));
    }
  }
}
