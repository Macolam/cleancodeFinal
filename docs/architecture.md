# Architecture

Application web de **revue de code espacée** : un front React et un back Node/TypeScript qui communiquent uniquement par le contrat `docs/swagger.yaml`. Chaque côté est découpé en **architecture hexagonale** : le cœur métier ne dépend d'aucun framework, il parle au monde extérieur par des **ports**, que des **adaptateurs** réalisent.

## 1. Vue d'ensemble

```mermaid
flowchart LR
  subgraph Front["Front : React + TypeScript"]
    UI["ui/ (adaptateur entrant)<br/>composants React"]
    FApp["application/<br/>cas d'usage + ports"]
    FDom["domain/<br/>modèle, validation"]
    FHttp["infrastructure/<br/>HttpReviewApi (adaptateur sortant)"]
    UI --> FApp --> FDom
    FApp -. "port ReviewApi" .-> FHttp
  end

  subgraph Back["Back : Node + TypeScript"]
    Ctrl["infrastructure/http<br/>contrôleurs REST (adaptateur entrant)"]
    BApp["application/<br/>cas d'usage"]
    BDom["domain/<br/>agrégats, règles, métriques"]
    Repo["infrastructure/<br/>repository en mémoire + horloge<br/>(adaptateurs sortants)"]
    Ctrl --> BApp --> BDom
    BApp -. "ports CardRepository, ClockPort…" .-> Repo
  end

  FHttp == "HTTP / JSON<br/>contrat Swagger" ==> Ctrl
```

Le **contrat Swagger** est la seule frontière entre front et back. Cela permet de brancher notre front sur le back d'un autre groupe, et inversement.

## 2. Front : couches et responsabilités

| Couche | Dossier | Responsabilité | Dépend de |
|---|---|---|---|
| Domaine | `src/domain` | Types métier (`Card`, `Level`, `Evaluation`…), validation d'une saisie de fiche (`toCardDraft`), libellés (niveaux, conformité, écart). Aucune dépendance. | rien |
| Application | `src/application` | **Cas d'usage** (`CreateCard`, `StartReviewSession`, `EvaluateMeasure`, `ReviewCard`…) et **ports** (`ReviewApi`, `ReminderScheduler`). | domaine |
| Infrastructure | `src/infrastructure` | `HttpReviewApi` : adaptateur sortant qui réalise le port `ReviewApi` en appelant le back avec `fetch`. | application |
| UI | `src/ui` | Adaptateur entrant : composants React qui appellent les cas d'usage via un contexte (`UseCasesProvider`). Aucune règle métier. | application, domaine |
| Composition | `src/main.tsx` | Seul endroit qui assemble `HttpReviewApi` + cas d'usage + UI. | tout |

Flux d'une revue : `ReviewCardItem` (clic « Valider ») → `ReviewCard.execute` → port `ReviewApi.reviewCard` → `HttpReviewApi` → `PATCH /cards/{id}/review`.

```mermaid
sequenceDiagram
  actor U as Utilisateur
  participant UI as ReviewCardItem (ui)
  participant UC as ReviewCard (application)
  participant P as ReviewApi (port)
  participant H as HttpReviewApi (infra)
  participant B as Back
  U->>UI: saisit la mesure, clique « Valider »
  UI->>UC: execute(cardId, mesure, dérogation)
  UC->>P: reviewCard(...)
  P->>H: (implémentation)
  H->>B: PATCH /cards/{id}/review
  B-->>H: ReviewOutcome (carte, évaluation, ancien niveau)
  H-->>UI: ReviewOutcome
  UI-->>U: « Conforme : Niveau 1 → Niveau 2 »
```

## 3. Back : couches et responsabilités

Le back est conçu par les autres membres du groupe selon le même découpage ; voici les responsabilités attendues.

| Couche | Dossier | Responsabilité |
|---|---|---|
| Domaine | `backend/src/domain` | Agrégats `ReviewCard` et `ReviewSession`, value objects `Level`, `Threshold`, `Deviation`, constante `MINOR_DEVIATION_TOLERANCE`, métriques extensibles (une classe par métrique + registre), règles de changement de niveau, ports secondaires `CardRepository`, `ClockPort`. |
| Application | `backend/src/application` | Cas d'usage : créer une fiche, lister (filtre par tags), démarrer une session, évaluer une mesure, enregistrer une revue. |
| Infrastructure | `backend/src/infrastructure` | Contrôleurs REST conformes au Swagger (entrant) ; repository en mémoire avec jeu `seedCards` et horloge système (sortants). |

## 4. Gestion des utilisateurs (architecture seulement)

Aucune implémentation, mais le code est prêt à l'accueillir :

- Le back porte un `UserId` sur chaque fiche ; les cas d'usage reçoivent l'utilisateur courant et le repository filtre par propriétaire.
- Un port `AuthPort` (vérifier un jeton → `UserId`) est appelé par un middleware d'adaptateur entrant ; le domaine ne connaît pas l'authentification.
- Côté front, un futur adaptateur ajouterait le jeton dans `HttpReviewApi` (un seul point de modification) ; l'UI n'a pas à changer.

## 5. Notifications (architecture seulement)

Le front expose le port `ReminderScheduler` (`src/application/ports/ReminderScheduler.ts`) : « programmer un rappel quotidien à `hour:minute` ». Un adaptateur sortant le réaliserait (notifications du navigateur via service worker, ou rappel envoyé par le back). L'heure choisie serait stockée avec le profil de l'utilisateur (cf. §4). Aucune implémentation n'est fournie.

## 6. Extension : exemples

- **Nouvelle métrique** : côté back, une nouvelle classe de métrique enregistrée dans le registre ; côté front, rien à changer, car la liste vient de `GET /metrics` et alimente le formulaire.
- **Nouveau cas d'usage front** : une classe dans `application/useCases.ts` plus une méthode sur le port `ReviewApi` ; l'UI l'obtient par le contexte.
- **Autre transport** (GraphQL, mock) : un nouvel adaptateur de `ReviewApi`, sans toucher au reste.
