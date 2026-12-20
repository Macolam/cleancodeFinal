# Domaine (back) : modèle DDD

Le domaine (`backend/src/domain`) ne dépend d'aucun framework : ni Express, ni horloge système, ni générateur d'UUID. Il communique avec l'extérieur uniquement par ses **ports** (`port/`). L'API publique est exposée par `backend/src/domain/index.ts`.

## Langage omniprésent

| Métier | Code | Nature DDD |
|---|---|---|
| Fiche de revue | `ReviewCard` | Entité, racine d'agrégat |
| Session de revue | `ReviewSession` | Entité, racine d'agrégat (identifiée par sa date) |
| Module | `ModulePath` | Objet valeur (non vide) |
| Seuil | `Threshold` | Objet valeur (strictement positif) |
| Mesure | `MeasuredValue` | Objet valeur (positive ou nulle) |
| Niveau | `Level` | Objet valeur : `LEVEL_1` à `LEVEL_6`, puis `STABILIZED` |
| Écart | `Deviation` | Objet valeur : \|mesure − seuil\| / seuil |
| Tolérance d'écart mineur | `MINOR_DEVIATION_TOLERANCE` = 0,2 | Constante du domaine |
| Évaluation | `Evaluation` | Objet valeur : mesure, seuil, sens, écart, conformité |
| Conformité | `Conformity` | `CONFORM`, `MINOR_DEVIATION`, `MAJOR_DEVIATION` |
| Métrique | `Metric` + `MetricRegistry` | Stratégie + catalogue extensible |
| Sens de comparaison | `Comparison` (`AT_LEAST`, `AT_MOST`) | Stratégie |
| Dérogation | `review(..., { forceConformity: true })` → `waived` | Comportement de `ReviewCard` |
| Date de revue | `ReviewDate` | Objet valeur (AAAA-MM-JJ, sans heure) |
| Planification d'une session | `ReviewSessionPlanner` | Service de domaine |
| Horloge | `ClockPort` | Port secondaire |
| Fiche revue / stabilisée | `CardReviewed`, `CardStabilized` | Événements de domaine |

## Agrégats et invariants

```mermaid
classDiagram
  class ReviewCard {
    <<Aggregate Root>>
    CardId id
    ModulePath module
    Metric metric
    Threshold threshold
    Tags tags
    Level level
    ReviewDate? lastReviewDate
    create(NewReviewCard)$
    restore(snapshot, metrics)$
    evaluate(MeasuredValue) Evaluation
    review(MeasuredValue, ReviewDate, options) ReviewOutcome
    isDueOn(ReviewDate) bool
  }
  class ReviewSession {
    <<Aggregate Root>>
    ReviewDate date
    CardId[] cardIds
    start(date, cardIds)$
    assertIncludes(CardId)
  }
  class ReviewSessionPlanner {
    <<Domain Service>>
    plan(date, cards, latestSession) ReviewSession
  }
  class Metric {
    <<interface>>
    code
    label
    unit
    Comparison comparison
  }
  ReviewCard --> Metric
  ReviewCard --> Level
  ReviewCard ..> Evaluation : produit
  ReviewSession ..> ReviewCard : référence par CardId
  ReviewSessionPlanner ..> ReviewCard
  ReviewSessionPlanner ..> ReviewSession : crée
  MetricRegistry o-- Metric
```

- **ReviewCard** : seule la fiche fait évoluer son niveau. Conforme (ou dérogation) : niveau supérieur ; niveau 6 conforme : `STABILIZED`. Écart ≤ 20 % : recul d'un niveau (minimum 1). Écart > 20 % : retour au niveau 1. Une fiche stabilisée ne peut plus être revue.
- **ReviewSession** : référence les fiches **par identifiant** (pas d'agrégat imbriqué) et refuse la revue d'une fiche non proposée (`CardNotInSessionError`).
- **Une modification d'agrégat par opération** : revoir une fiche ne modifie que `ReviewCard`. Une fiche est « évaluée dans la session » si sa `lastReviewDate` est la date de la session ; la session reste immuable.
- **Un repository par racine d'agrégat** : `CardRepository`, `ReviewSessionRepository`.

## Règles de planification (`ReviewSessionPlanner`)

- Une fiche est **due** si elle n'a jamais été revue, ou si `date ≥ lastReviewDate + délai(niveau)`. Délais : 1, 2, 3, 5, 8 et 13 jours.
- Les fiches de la session précédente **non évaluées** sont reproposées.
- Une fiche `STABILIZED` n'est jamais proposée.
- **Une seule session par jour** (`SessionAlreadyStartedError`), jamais antérieure à la dernière (`SessionOutOfOrderError`).

## Erreurs de domaine → HTTP (à appliquer dans l'infrastructure)

| Erreur | HTTP |
|---|---|
| `InvalidThresholdError`, `InvalidModulePathError`, `UnknownMetricError`, `InvalidMeasureError`, `InvalidReviewDateError`, `CardNotInSessionError`, `CardStabilizedError` | 400 |
| `InvalidCardIdError` (identifiant de chemin mal formé) | 404 |
| `SessionAlreadyStartedError`, `SessionOutOfOrderError` | 409 |

Toutes héritent de `DomainError` ; leur `message` est prêt pour le format `{ message }` du contrat.

## Extension : ajouter une métrique

1. Créer une classe dans `metric/metrics/` qui implémente `Metric` (code, libellé, unité, `AT_LEAST` ou `AT_MOST`).
2. L'enregistrer dans `MetricRegistry.withDefaultMetrics()` (ou via `register`).

Aucune autre classe du domaine n'est modifiée (test d'extensibilité dans `MetricRegistry.test.ts`).
