import { aCard, anOutcome } from '../test/fixtures';
import { LocalStorageSessionStore } from './LocalStorageSessionStore';

const progress = { session: { date: '2026-12-20', cards: [aCard()] }, outcomes: { [aCard().id]: anOutcome() } };

describe('LocalStorageSessionStore', () => {
  beforeEach(() => window.localStorage.clear());

  it('ne renvoie rien quand aucune session n’est mémorisée', () => {
    expect(new LocalStorageSessionStore().load()).toBeNull();
  });

  it('relit la progression enregistrée', () => {
    new LocalStorageSessionStore().save(progress);
    expect(new LocalStorageSessionStore().load()).toEqual(progress);
  });

  it('ignore un contenu illisible', () => {
    window.localStorage.setItem('review-session', '{pas du json');
    expect(new LocalStorageSessionStore().load()).toBeNull();
  });
});
