import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createUseCases } from './application/useCases';
import { HttpReviewApi } from './infrastructure/HttpReviewApi';
import { App } from './ui/App';
import { UseCasesProvider } from './ui/UseCasesContext';

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
const useCases = createUseCases(new HttpReviewApi(apiUrl));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UseCasesProvider useCases={useCases}>
      <App />
    </UseCasesProvider>
  </StrictMode>,
);
