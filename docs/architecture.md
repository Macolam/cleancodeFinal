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

| Couche | Dossier | Responsabilité | Dépend de |
|---|---|---|---|
| Domaine | `backend/src/domain` | Agrégats `ReviewCard` et `ReviewSession`, objets valeur (`Level`, `Threshold`, `Deviation`, `UserId`…), métriques extensibles, règles de changement de niveau, ports secondaires `CardRepository`, `ReviewSessionRepository`, `ClockPort`. Détails : `docs/domaine.md`. | rien |
| Application | `backend/src/application` | Un cas d'usage par classe : `ListMetrics`, `CreateCard`, `ListCards`, `StartReviewSession`, `EvaluateMeasure`, `RecordReview`. Ports propres à l'application : `AuthPort`, `DomainEventPublisher`. | domaine |
| Infrastructure | `backend/src/infrastructure` | Entrant : `http/` (Express, une route par cas d'usage, conversion JSON ↔ domaine, erreurs → HTTP). Sortants : `persistence/` (repositories en mémoire), `clock/SystemClock`, `event/InMemoryDomainEventPublisher`, `auth/StubBearerAuth`, `seed/` (fiches de démonstration). | application, domaine |
| Composition | `backend/src/infrastructure/composition.ts`, `backend/src/main.ts` | Seul endroit qui choisit les adaptateurs et assemble les cas d'usage ; `main.ts` démarre le serveur. | tout |

Flux d'une revue : `PATCH /cards/{id}/review` → `routes.ts` (lecture du corps) → `RecordReview.execute` → `OwnedCards` retrouve la fiche de l'utilisateur → `ReviewSessionRepository.findLatest` → `ReviewSession.assertIncludes` → `ReviewCard.review` → `CardRepository.save` → publication de `CardReviewed` (et `CardStabilized`) → réponse `ReviewOutcome`.

Choix d'implémentation :

- **Date d'une revue** : la revue est datée du jour de la **dernière session** de l'utilisateur. C'est ce qui la marque « évaluée dans la session » et permet de démarrer une session à une date choisie (`POST /review-sessions` avec `date`) puis d'y revoir les fiches. Sans session démarrée, la revue est refusée (400).
- **Corps de requête** : les types et champs requis sont vérifiés dans l'adaptateur HTTP (`requestParsing.ts`, 400) ; les règles métier (seuil > 0, mesure ≥ 0, module non vide…) restent dans le domaine.
- **Persistance en mémoire** : les données sont perdues à l'arrêt du serveur ; une base de données ne demanderait qu'un nouvel adaptateur des deux repositories.

### Lancer le back

```bash
cd backend
npm ci
npm run dev        # serveur sur http://localhost:8080, rechargé à chaque modification
npm run build && npm start   # version compilée
npm run test:coverage
```

Variables d'environnement : `PORT` (défaut `8080`), `SEED=false` pour démarrer sans les fiches de démonstration. Le CORS est ouvert pour que le front (port 5173) puisse appeler le back.

## 4. Gestion des utilisateurs (architecture)

Pas de compte ni de connexion, mais tout le chemin est en place :

- Chaque fiche porte un `ownerId` (`UserId`), et les sessions sont rangées par utilisateur : chacun a sa propre session du jour.
- Les cas d'usage reçoivent l'utilisateur courant ; `CardRepository.findAllByOwner` et `ReviewSessionRepository` filtrent par propriétaire. La fiche d'un autre utilisateur est traitée comme introuvable (404).
- Le port `AuthPort` (`application/port/AuthPort.ts`) transforme l'en-tête `Authorization` en `UserId` ; le middleware `infrastructure/http/authenticate.ts` l'appelle avant chaque route. Le domaine ne connaît pas l'authentification.
- L'adaptateur fourni, `StubBearerAuth`, est volontairement factice : `Bearer alice` identifie l'utilisateur `alice`, et une requête sans jeton est attribuée à `default-user`, pour rester compatible avec le contrat (qui n'a pas d'authentification). Un vrai adaptateur (JWT, OAuth…) remplacerait cette seule classe dans `composition.ts`.
- Côté front, un futur adaptateur ajouterait le jeton dans `HttpReviewApi` (un seul point de modification) ; l'UI n'a pas à changer.

## 5. Notifications (architecture seulement)

Le front expose le port `ReminderScheduler` (`src/application/ports/ReminderScheduler.ts`) : « programmer un rappel quotidien à `hour:minute` ». Un adaptateur sortant le réaliserait (notifications du navigateur via service worker, ou rappel envoyé par le back). L'heure choisie serait stockée avec le profil de l'utilisateur (cf. §4). Aucune implémentation n'est fournie.

## 6. Extension : exemples

- **Nouvelle métrique** : côté back, une nouvelle classe de métrique enregistrée dans le registre ; côté front, rien à changer, car la liste vient de `GET /metrics` et alimente le formulaire.
- **Nouveau stockage** (base de données) : côté back, deux adaptateurs qui réalisent `CardRepository` et `ReviewSessionRepository`, branchés dans `composition.ts`.
- **Notifications** : côté back, un adaptateur de `DomainEventPublisher` qui réagit à `CardReviewed` et `CardStabilized`.
- **Nouveau cas d'usage front** : une classe dans `application/useCases.ts` plus une méthode sur le port `ReviewApi` ; l'UI l'obtient par le contexte.
- **Autre transport** (GraphQL, mock) : un nouvel adaptateur de `ReviewApi`, sans toucher au reste.
