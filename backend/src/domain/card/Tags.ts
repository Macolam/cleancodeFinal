export class Tags {
  private constructor(private readonly values: ReadonlySet<string>) {}

  static none(): Tags {
    return new Tags(new Set());
  }

  static of(values: readonly string[]): Tags {
    const cleanedValues = values.map((value) => value.trim()).filter((value) => value !== '');
    return new Tags(new Set(cleanedValues));
  }

  /** Vrai si au moins un des tags recherchés est présent ; une recherche sans tag accepte tout. */
  hasAnyOf(searchedTags: readonly string[]): boolean {
    return searchedTags.length === 0 || searchedTags.some((tag) => this.values.has(tag));
  }

  toArray(): string[] {
    return [...this.values];
  }
}
