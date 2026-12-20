import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApiError, type ReviewApi } from '../application/ports/ReviewApi';
import { createUseCases } from '../application/useCases';
import { aCard, aSessionStore, aStubApi, anEvaluation, anOutcome } from '../test/fixtures';
import { App } from './App';
import { UseCasesProvider } from './UseCasesContext';

function renderApp(api: ReviewApi, store = aSessionStore()) {
  render(
    <UseCasesProvider useCases={createUseCases(api, store)}>
      <App />
    </UseCasesProvider>,
  );
}

async function startSession(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /Démarrer la session/ }));
  return screen.findByRole('listitem', { name: /Revue de src\/order\/OrderService.ts/ });
}

describe('liste des fiches', () => {
  it('affiche les fiches avec métrique, seuil, niveau et tags', async () => {
    renderApp(aStubApi());
    const list = await screen.findByRole('list', { name: 'Fiches de revue' });
    expect(within(list).getByText('src/order/OrderService.ts')).toBeInTheDocument();
    expect(within(list).getByText(/Complexité cyclomatique maximale/)).toBeInTheDocument();
    expect(within(list).getByText('Niveau 1')).toBeInTheDocument();
    expect(within(list).getByText('back')).toBeInTheDocument();
  });

  it('affiche la dernière revue quand elle existe', async () => {
    renderApp(aStubApi({ listCards: vi.fn().mockResolvedValue([aCard({ lastReviewDate: '2026-12-19' })]) }));
    expect(await screen.findByText(/dernière revue le 2026-12-19/)).toBeInTheDocument();
  });

  it('indique quand il n’y a aucune fiche', async () => {
    renderApp(aStubApi({ listCards: vi.fn().mockResolvedValue([]) }));
    expect(await screen.findByText('Aucune fiche.')).toBeInTheDocument();
  });

  it('filtre par tags en interrogeant le back', async () => {
    const api = aStubApi();
    const user = userEvent.setup();
    renderApp(api);
    await user.type(await screen.findByLabelText(/Filtrer par tags/), 'back, domain');
    expect(api.listCards).toHaveBeenLastCalledWith(['back', 'domain']);
  });

  it('signale une erreur de chargement', async () => {
    renderApp(aStubApi({ listCards: vi.fn().mockRejectedValue(new ApiError(500, 'Back indisponible')) }));
    expect(await screen.findByText('Back indisponible')).toBeInTheDocument();
  });

  it('signale une erreur de chargement des métriques', async () => {
    renderApp(aStubApi({ listMetrics: vi.fn().mockRejectedValue(new Error('Pas de métriques')) }));
    expect(await screen.findByText('Pas de métriques')).toBeInTheDocument();
  });
});

describe('création d’une fiche', () => {
  it('crée la fiche, vide le formulaire et rafraîchit la liste', async () => {
    const api = aStubApi();
    const user = userEvent.setup();
    renderApp(api);
    const form = await screen.findByRole('form', { name: 'Créer une fiche' });
    await screen.findByRole('option', { name: 'Couverture de test' });

    await user.type(within(form).getByLabelText('Module'), 'src/a.ts');
    await user.selectOptions(within(form).getByLabelText('Métrique'), 'TEST_COVERAGE');
    await user.type(within(form).getByLabelText('Seuil'), '80');
    await user.type(within(form).getByLabelText(/Tags/), 'back');
    await user.click(within(form).getByRole('button', { name: 'Créer la fiche' }));

    expect(api.createCard).toHaveBeenCalledWith({
      module: 'src/a.ts',
      metric: 'TEST_COVERAGE',
      threshold: 80,
      tags: ['back'],
    });
    expect(within(form).getByLabelText('Module')).toHaveValue('');
    expect(api.listCards).toHaveBeenCalledTimes(2);
  });

  it('affiche les erreurs de saisie sans appeler le back', async () => {
    const api = aStubApi();
    const user = userEvent.setup();
    renderApp(api);
    const form = await screen.findByRole('form', { name: 'Créer une fiche' });
    await user.click(within(form).getByRole('button', { name: 'Créer la fiche' }));
    expect(await within(form).findByRole('alert')).toHaveTextContent(/strictement positif/);
    expect(api.createCard).not.toHaveBeenCalled();
  });
});

describe('session de revue', () => {
  it('affiche les fiches à revoir', async () => {
    const user = userEvent.setup();
    renderApp(aStubApi());
    await startSession(user);
    expect(screen.getByText(/Session du 2026-12-20 : 1 fiche/)).toBeInTheDocument();
  });

  it('affiche le refus du back quand une session existe déjà', async () => {
    const api = aStubApi({ startReviewSession: vi.fn().mockRejectedValue(new ApiError(409, 'Session déjà réalisée')) });
    const user = userEvent.setup();
    renderApp(api);
    await user.click(screen.getByRole('button', { name: /Démarrer la session/ }));
    expect(await screen.findByText('Session déjà réalisée')).toBeInTheDocument();
  });

  it('désactive les actions tant qu’aucune mesure n’est saisie', async () => {
    const user = userEvent.setup();
    renderApp(aStubApi());
    const item = await startSession(user);
    expect(within(item).getByRole('button', { name: 'Comparer' })).toBeDisabled();
    expect(within(item).getByRole('button', { name: 'Valider la revue' })).toBeDisabled();
  });

  it('compare la mesure au seuil et affiche l’écart', async () => {
    const api = aStubApi();
    const user = userEvent.setup();
    renderApp(api);
    const item = await startSession(user);
    await user.type(within(item).getByLabelText(/Mesure pour/), '13');
    await user.click(within(item).getByRole('button', { name: 'Comparer' }));

    const result = await within(item).findByLabelText('Résultat de la comparaison');
    expect(result).toHaveTextContent('Écart majeur');
    expect(result).toHaveTextContent('écart 30 %');
    expect(api.evaluateMeasure).toHaveBeenCalledWith(aCard().id, 13);
    expect(api.reviewCard).not.toHaveBeenCalled();
  });

  it('n’affiche pas d’écart pour une mesure conforme', async () => {
    const api = aStubApi({
      evaluateMeasure: vi.fn().mockResolvedValue(anEvaluation({ conformity: 'CONFORM', deviationRate: 0, measuredValue: 8 })),
    });
    const user = userEvent.setup();
    renderApp(api);
    const item = await startSession(user);
    await user.type(within(item).getByLabelText(/Mesure pour/), '8');
    await user.click(within(item).getByRole('button', { name: 'Comparer' }));
    const result = await within(item).findByLabelText('Résultat de la comparaison');
    expect(result).toHaveTextContent('Conforme');
    expect(result).not.toHaveTextContent('écart');
  });

  it('valide la revue et montre le changement de niveau', async () => {
    const api = aStubApi();
    const user = userEvent.setup();
    renderApp(api);
    const item = await startSession(user);
    await user.type(within(item).getByLabelText(/Mesure pour/), '8');
    await user.click(within(item).getByRole('button', { name: 'Valider la revue' }));

    expect(api.reviewCard).toHaveBeenCalledWith(aCard().id, { measuredValue: 8, forceConformity: false });
    expect(await within(item).findByLabelText('Résultat de la revue')).toHaveTextContent('Niveau 1 → Niveau 2');
  });

  it('envoie la dérogation et l’indique dans le résultat', async () => {
    const api = aStubApi({ reviewCard: vi.fn().mockResolvedValue(anOutcome({ waived: true })) });
    const user = userEvent.setup();
    renderApp(api);
    const item = await startSession(user);
    await user.type(within(item).getByLabelText(/Mesure pour/), '99');
    await user.click(within(item).getByLabelText(/Dérogation/));
    await user.click(within(item).getByRole('button', { name: 'Valider la revue' }));

    expect(api.reviewCard).toHaveBeenCalledWith(aCard().id, { measuredValue: 99, forceConformity: true });
    expect(await within(item).findByLabelText('Résultat de la revue')).toHaveTextContent('(dérogation)');
  });

  it('affiche l’erreur du back lors de la validation', async () => {
    const api = aStubApi({ reviewCard: vi.fn().mockRejectedValue(new ApiError(400, 'Fiche non proposée aujourd’hui')) });
    const user = userEvent.setup();
    renderApp(api);
    const item = await startSession(user);
    await user.type(within(item).getByLabelText(/Mesure pour/), '8');
    await user.click(within(item).getByRole('button', { name: 'Valider la revue' }));
    expect(await within(item).findByRole('alert')).toHaveTextContent('Fiche non proposée aujourd’hui');
  });
});

describe('reprise et rafraîchissement', () => {
  const today = new Date().toLocaleDateString('en-CA');

  it('retrouve la session du jour et ses résultats après un rechargement', async () => {
    const store = aSessionStore({ session: { date: today, cards: [aCard()] }, outcomes: { [aCard().id]: anOutcome() } });
    renderApp(aStubApi(), store);
    expect(await screen.findByLabelText('Résultat de la revue')).toHaveTextContent('Niveau 1 → Niveau 2');
  });

  it('ignore la session d’un autre jour', async () => {
    const store = aSessionStore({ session: { date: '2000-01-01', cards: [aCard()] }, outcomes: {} });
    renderApp(aStubApi(), store);
    await screen.findByRole('list', { name: 'Fiches de revue' });
    expect(screen.queryByText(/Session du/)).not.toBeInTheDocument();
  });

  it('rafraîchit la liste des fiches après une revue', async () => {
    const api = aStubApi();
    const user = userEvent.setup();
    renderApp(api);
    const item = await startSession(user);
    await user.type(within(item).getByLabelText(/Mesure pour/), '8');
    await user.click(within(item).getByRole('button', { name: 'Valider la revue' }));
    await within(item).findByLabelText('Résultat de la revue');
    expect(api.listCards).toHaveBeenCalledTimes(2);
  });
});

describe('UseCasesProvider', () => {
  it('exige un fournisseur', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<App />)).toThrow('UseCasesProvider manquant.');
  });
});
