import { createContext, useContext, type ReactNode } from 'react';
import type { UseCases } from '../application/useCases';

const UseCasesContext = createContext<UseCases | null>(null);

export function UseCasesProvider({ useCases, children }: { useCases: UseCases; children: ReactNode }) {
  return <UseCasesContext.Provider value={useCases}>{children}</UseCasesContext.Provider>;
}

export function useUseCases(): UseCases {
  const useCases = useContext(UseCasesContext);
  if (useCases === null) throw new Error('UseCasesProvider manquant.');
  return useCases;
}
