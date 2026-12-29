import { calculateInvoiceTotals } from '../services/taxService.js';
import { createInvoice, findInvoiceById, getInvoiceSummary, listInvoices } from '../models/invoiceModel.js';
import { validateInvoiceInput } from '../validators/invoiceValidator.js';

function parseInvoiceId(value) {
  if (!/^\d+$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function createInvoiceController(database) {
  return {
    list(_request, response, next) {
      try {
        response.json({ invoices: listInvoices(database), summary: getInvoiceSummary(database) });
      } catch (error) {
        next(error);
      }
    },

    create(request, response, next) {
      try {
        const invoiceInput = validateInvoiceInput(request.body);
        const totals = calculateInvoiceTotals(invoiceInput.items, invoiceInput.state);
        const invoice = createInvoice(database, { ...invoiceInput, ...totals });
        response.status(201).json({ invoice });
      } catch (error) {
        next(error);
      }
    },

    get(request, response, next) {
      try {
        const id = parseInvoiceId(request.params.id);
        const invoice = id === null ? null : findInvoiceById(database, id);
        if (!invoice) return response.status(404).json({ error: 'Invoice not found.' });
        return response.json({ invoice });
      } catch (error) {
        return next(error);
      }
    },
  };
}
