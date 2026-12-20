import type { SessionProgress, SessionStore } from '../application/ports/SessionStore';

const STORAGE_KEY = 'review-session';

export class LocalStorageSessionStore implements SessionStore {
  constructor(private readonly storage: Pick<Storage, 'getItem' | 'setItem'> = window.localStorage) {}

  load(): SessionProgress | null {
    const raw = this.storage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    try {
      return JSON.parse(raw) as SessionProgress;
    } catch {
      return null;
    }
  }

  save(progress: SessionProgress): void {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }
}
