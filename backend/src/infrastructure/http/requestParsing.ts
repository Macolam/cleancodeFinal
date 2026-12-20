import type { CreateCardCommand } from '../../application/card/CreateCard.js';
import type { RecordReviewCommand } from '../../application/review/RecordReview.js';

/** Corps ou paramètre de requête qui ne respecte pas la forme attendue par le contrat (types, champs requis). */
export class InvalidRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidRequestError';
  }
}

type Fields = Record<string, unknown>;

function asObject(body: unknown, { optional = false } = {}): Fields {
  if (optional && (body === undefined || body === null)) {
    return {};
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new InvalidRequestError('Le corps de la requête doit être un objet JSON');
  }
  return body as Fields;
}

function requiredString(fields: Fields, name: string): string {
  if (typeof fields[name] !== 'string') {
    throw new InvalidRequestError(`Le champ « ${name} » est requis et doit être une chaîne de caractères`);
  }
  return fields[name];
}

function requiredNumber(fields: Fields, name: string): number {
  if (typeof fields[name] !== 'number') {
    throw new InvalidRequestError(`Le champ « ${name} » est requis et doit être un nombre`);
  }
  return fields[name];
}

function optionalString(fields: Fields, name: string): string | undefined {
  return fields[name] === undefined ? undefined : requiredString(fields, name);
}

function optionalBoolean(fields: Fields, name: string): boolean | undefined {
  const value = fields[name];
  if (value !== undefined && typeof value !== 'boolean') {
    throw new InvalidRequestError(`Le champ « ${name} » doit être un booléen`);
  }
  return value;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function optionalStringArray(fields: Fields, name: string): string[] | undefined {
  const value = fields[name];
  if (value !== undefined && !isStringArray(value)) {
    throw new InvalidRequestError(`Le champ « ${name} » doit être une liste de chaînes de caractères`);
  }
  return value;
}

export function parseCreateCard(body: unknown): CreateCardCommand {
  const fields = asObject(body);
  return {
    module: requiredString(fields, 'module'),
    metric: requiredString(fields, 'metric'),
    threshold: requiredNumber(fields, 'threshold'),
    tags: optionalStringArray(fields, 'tags'),
  };
}

export function parseMeasuredValue(body: unknown): number {
  return requiredNumber(asObject(body), 'measuredValue');
}

export function parseReview(body: unknown): RecordReviewCommand {
  const fields = asObject(body);
  return {
    measuredValue: requiredNumber(fields, 'measuredValue'),
    forceConformity: optionalBoolean(fields, 'forceConformity'),
  };
}

export function parseSessionDate(body: unknown): string | undefined {
  return optionalString(asObject(body, { optional: true }), 'date');
}

/** Paramètre « tags » répété (?tags=a&tags=b) ou unique (?tags=a). */
export function parseTagsQuery(tags: unknown): string[] {
  if (tags === undefined) {
    return [];
  }
  if (typeof tags === 'string') {
    return [tags];
  }
  if (isStringArray(tags)) {
    return tags;
  }
  throw new InvalidRequestError('Le paramètre « tags » doit être une liste de chaînes de caractères');
}
