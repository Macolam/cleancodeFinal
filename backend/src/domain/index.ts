// Point d'entrée public du domaine, utilisé par les couches application et infrastructure.
export { CardId, InvalidCardIdError } from './card/CardId.js';
export { CardStabilizedError, InvalidLevelError, Level, LEVEL_NAMES, type LevelName } from './card/Level.js';
export { InvalidModulePathError, ModulePath } from './card/ModulePath.js';
export { ReviewCard, type NewReviewCard, type ReviewCardSnapshot, type ReviewOptions } from './card/ReviewCard.js';
export type { ReviewOutcome } from './card/ReviewOutcome.js';
export { Tags } from './card/Tags.js';
export { InvalidThresholdError, Threshold } from './card/Threshold.js';
export type { Conformity } from './evaluation/Conformity.js';
export { Deviation, MINOR_DEVIATION_TOLERANCE } from './evaluation/Deviation.js';
export { Evaluation } from './evaluation/Evaluation.js';
export { InvalidMeasureError, MeasuredValue } from './evaluation/MeasuredValue.js';
export { CardReviewed } from './event/CardReviewed.js';
export { CardStabilized } from './event/CardStabilized.js';
export type { DomainEvent } from './event/DomainEvent.js';
export { AT_LEAST, AT_MOST, type Comparison, type ComparisonName } from './metric/Comparison.js';
export type { Metric, MetricCode } from './metric/Metric.js';
export { DuplicateMetricError, MetricRegistry, UnknownMetricError } from './metric/MetricRegistry.js';
export type { CardRepository } from './port/CardRepository.js';
export type { ClockPort } from './port/ClockPort.js';
export type { ReviewSessionRepository } from './port/ReviewSessionRepository.js';
export { CardNotInSessionError, ReviewSession, type ReviewSessionSnapshot } from './session/ReviewSession.js';
export {
  ReviewSessionPlanner,
  SessionAlreadyStartedError,
  SessionOutOfOrderError,
} from './session/ReviewSessionPlanner.js';
export { DomainError } from './shared/DomainError.js';
export { InvalidReviewDateError, ReviewDate } from './shared/ReviewDate.js';
export { InvalidUserIdError, UserId } from './shared/UserId.js';
