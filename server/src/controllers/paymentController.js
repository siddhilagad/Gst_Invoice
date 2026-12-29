import { recordPayment, MissingInvoiceError, PaymentExceedsBalanceError } from '../models/paymentModel.js';
import { validatePaymentInput } from '../validators/invoiceValidator.js';

export function createPaymentController(database) {
  return {
    create(request, response, next) {
      try {
        const invoiceId = Number(request.params.id);
        if (!/^\d+$/.test(request.params.id) || !Number.isSafeInteger(invoiceId) || invoiceId <= 0) {
          return response.status(404).json({ error: 'Invoice not found.' });
        }

        const { amountPaise } = validatePaymentInput(request.body);
        const invoice = recordPayment(database, invoiceId, amountPaise, new Date().toISOString().slice(0, 10));
        return response.status(201).json({ invoice });
      } catch (error) {
        if (error instanceof MissingInvoiceError) {
          return response.status(404).json({ error: 'Invoice not found.' });
        }
        if (error instanceof PaymentExceedsBalanceError) {
          return response.status(400).json({ error: error.message });
        }
        return next(error);
      }
    },
  };
}
