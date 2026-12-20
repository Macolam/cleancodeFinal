import {
  ModulePath,
  ReviewCard,
  Tags,
  Threshold,
  type CardRepository,
  type MetricRegistry,
  type UserId,
} from '../../domain/index.js';

export interface CreateCardCommand {
  readonly module: string;
  readonly metric: string;
  readonly threshold: number;
  readonly tags?: readonly string[];
}

/** Cas d'usage : crée une fiche au niveau 1 pour l'utilisateur courant. */
export class CreateCard {
  constructor(
    private readonly cards: CardRepository,
    private readonly metrics: MetricRegistry,
  ) {}

  async execute(ownerId: UserId, command: CreateCardCommand): Promise<ReviewCard> {
    const card = ReviewCard.create({
      id: this.cards.nextId(),
      ownerId,
      module: ModulePath.of(command.module),
      metric: this.metrics.findByCode(command.metric),
      threshold: Threshold.of(command.threshold),
      tags: Tags.of(command.tags ?? []),
    });
    await this.cards.save(card);
    return card;
  }
}
