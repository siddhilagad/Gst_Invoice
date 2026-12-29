import { Router } from 'express';
import { createInvoiceController } from '../controllers/invoiceController.js';
import { createPaymentController } from '../controllers/paymentController.js';

export function createInvoiceRoutes(database) {
  const router = Router();
  const invoices = createInvoiceController(database);
  const payments = createPaymentController(database);

  router.get('/', invoices.list);
  router.post('/', invoices.create);
  router.get('/:id', invoices.get);
  router.post('/:id/payments', payments.create);

  return router;
}
