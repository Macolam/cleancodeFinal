import { createBackend, createSeededBackend } from './infrastructure/composition.js';

const DEFAULT_PORT = 8080;

const port = Number(process.env.PORT ?? DEFAULT_PORT);
const withDemoData = process.env.SEED !== 'false';

const { app } = withDemoData ? await createSeededBackend() : createBackend();

app.listen(port, () => {
  console.log(`Back « revue de code espacée » à l'écoute sur http://localhost:${port}`);
});
