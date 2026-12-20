import { describe, expect, it } from 'vitest';
import { MetricRegistry, UnknownMetricError } from '../metric/MetricRegistry.js';
import { CyclomaticComplexity } from '../metric/metrics/CyclomaticComplexity.js';
import { CardId } from './CardId.js';
import { ModulePath } from './ModulePath.js';
import { InvalidLevelError } from './Level.js';
import { ReviewCard, type ReviewCardSnapshot } from './ReviewCard.js';
import { InvalidThresholdError } from './Threshold.js';
import { Tags } from './Tags.js';
import { Threshold } from './Threshold.js';
import { UserId } from '../shared/UserId.js';

const CARD_ID = '3f1c2a4e-8b7d-4c1a-9e2f-5d6b7a8c9d0e';

describe('ReviewCard', () => {
  describe('création', () => {
    it('place une nouvelle fiche au niveau 1, sans revue passée', () => {
      const metric = new CyclomaticComplexity();
      const card = ReviewCard.create({
        id: CardId.fromString(CARD_ID),
        ownerId: UserId.of('alice'),
        module: ModulePath.of('src/order/OrderService.ts'),
        metric,
        threshold: Threshold.of(10),
        tags: Tags.of(['back', 'domain']),
      });

      expect(card.id.toString()).toBe(CARD_ID);
      expect(card.ownerId.toString()).toBe('alice');
      expect(card.module.toString()).toBe('src/order/OrderService.ts');
      expect(card.metric).toBe(metric);
      expect(card.threshold.value).toBe(10);
      expect(card.tags.toArray()).toEqual(['back', 'domain']);
      expect(card.level.name).toBe('LEVEL_1');
      expect(card.lastReviewDate).toBeNull();
    });

    it('n’a aucun tag si aucun n’est fourni', () => {
      const card = ReviewCard.create({
        id: CardId.fromString(CARD_ID),
        ownerId: UserId.of('alice'),
        module: ModulePath.of('src/order'),
        metric: new CyclomaticComplexity(),
        threshold: Threshold.of(10),
      });

      expect(card.tags.toArray()).toEqual([]);
    });
  });

  describe('propriétaire', () => {
    it('appartient à l’utilisateur qui l’a créée, et à lui seul', () => {
      const card = ReviewCard.create({
        id: CardId.fromString(CARD_ID),
        ownerId: UserId.of('alice'),
        module: ModulePath.of('src/order'),
        metric: new CyclomaticComplexity(),
        threshold: Threshold.of(10),
      });

      expect(card.isOwnedBy(UserId.of('alice'))).toBe(true);
      expect(card.isOwnedBy(UserId.of('bob'))).toBe(false);
    });
  });

  describe('persistance', () => {
    const metrics = MetricRegistry.withDefaultMetrics();
    const snapshot: ReviewCardSnapshot = {
      id: CARD_ID,
      ownerId: 'alice',
      module: 'src/order/OrderService.ts',
      metric: 'CYCLOMATIC_COMPLEXITY',
      threshold: 10,
      tags: ['back'],
      level: 'LEVEL_3',
      lastReviewDate: '2026-03-01',
    };

    it('se reconstitue à partir d’un instantané et le restitue à l’identique', () => {
      const card = ReviewCard.restore(snapshot, metrics);

      expect(card.level.name).toBe('LEVEL_3');
      expect(card.lastReviewDate?.toString()).toBe('2026-03-01');
      expect(card.metric).toBeInstanceOf(CyclomaticComplexity);
      expect(card.toSnapshot()).toEqual(snapshot);
    });

    it('accepte une fiche jamais revue', () => {
      const card = ReviewCard.restore({ ...snapshot, lastReviewDate: null }, metrics);

      expect(card.toSnapshot().lastReviewDate).toBeNull();
    });

    it('vérifie les invariants de l’instantané', () => {
      expect(() => ReviewCard.restore({ ...snapshot, threshold: 0 }, metrics)).toThrow(InvalidThresholdError);
      expect(() => ReviewCard.restore({ ...snapshot, level: 'LEVEL_9' }, metrics)).toThrow(InvalidLevelError);
      expect(() => ReviewCard.restore({ ...snapshot, metric: 'UNKNOWN' }, metrics)).toThrow(UnknownMetricError);
    });
  });
});
