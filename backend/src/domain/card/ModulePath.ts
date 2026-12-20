import { DomainError } from '../shared/DomainError.js';

export class InvalidModulePathError extends DomainError {
  constructor() {
    super('Le module à surveiller ne peut pas être vide');
  }
}

/** Chemin du fichier ou du package surveillé, par exemple src/order/OrderService.ts. */
export class ModulePath {
  private constructor(private readonly path: string) {}

  static of(path: string): ModulePath {
    const trimmedPath = path.trim();
    if (trimmedPath === '') {
      throw new InvalidModulePathError();
    }
    return new ModulePath(trimmedPath);
  }

  toString(): string {
    return this.path;
  }
}
