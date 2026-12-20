import { useState, type FormEvent } from 'react';
import type { CardDraftInput } from '../domain/cardDraft';
import type { Metric } from '../domain/model';
import { errorMessage } from './errorMessage';

interface CreateCardFormProps {
  metrics: Metric[];
  onCreate: (input: CardDraftInput) => Promise<void>;
}

const EMPTY_INPUT: CardDraftInput = { module: '', metric: '', threshold: '', tags: '' };

export function CreateCardForm({ metrics, onCreate }: CreateCardFormProps) {
  const [input, setInput] = useState<CardDraftInput>(EMPTY_INPUT);
  const [error, setError] = useState<string | null>(null);

  const update = (changes: Partial<CardDraftInput>) => setInput((current) => ({ ...current, ...changes }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      await onCreate(input);
      setInput(EMPTY_INPUT);
      setError(null);
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }

  return (
    <form onSubmit={submit} aria-label="Créer une fiche">
      <label>
        Module
        <input value={input.module} onChange={(event) => update({ module: event.target.value })} />
      </label>
      <label>
        Métrique
        <select
          value={input.metric}
          onChange={(event) => update({ metric: event.target.value as CardDraftInput['metric'] })}
        >
          <option value="">— choisir —</option>
          {metrics.map((metric) => (
            <option key={metric.code} value={metric.code}>
              {metric.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Seuil
        <input
          type="number"
          step="any"
          value={input.threshold}
          onChange={(event) => update({ threshold: event.target.value })}
        />
      </label>
      <label>
        Tags (séparés par des virgules)
        <input value={input.tags} onChange={(event) => update({ tags: event.target.value })} />
      </label>
      <button type="submit">Créer la fiche</button>
      {error ? <p role="alert">{error}</p> : null}
    </form>
  );
}
