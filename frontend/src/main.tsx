import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createUseCases } from './application/useCases';
import { HttpReviewApi } from './infrastructure/HttpReviewApi';
import { LocalStorageSessionStore } from './infrastructure/LocalStorageSessionStore';
import { App } from './ui/App';
import './ui/styles.css';
import { UseCasesProvider } from './ui/UseCasesContext';

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
const useCases = createUseCases(new HttpReviewApi(apiUrl), new LocalStorageSessionStore());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UseCasesProvider useCases={useCases}>
      <App />
    </UseCasesProvider>
  </StrictMode>,
);
