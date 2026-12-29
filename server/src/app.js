import express from 'express';
import { fileURLToPath } from 'node:url';
import { createInvoiceRoutes } from './routes/invoiceRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const clientDistPath = fileURLToPath(new URL('../../client/dist/', import.meta.url));

export function createApp(database) {
  const app = express();

  app.use(express.json());
  app.use('/api/invoices', createInvoiceRoutes(database));
  app.use('/api', (_request, response) => {
    response.status(404).json({ error: 'API route not found.' });
  });
  app.use(express.static(clientDistPath));
  app.get('*', (_request, response) => {
    response.sendFile(fileURLToPath(new URL('../../client/dist/index.html', import.meta.url)));
  });
  app.use(errorHandler);

  return app;
}
