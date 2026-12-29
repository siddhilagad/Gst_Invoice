import { findInvoiceById } from './invoiceModel.js';

export class MissingInvoiceError extends Error {}
export class PaymentExceedsBalanceError extends Error {}

export function recordPayment(database, invoiceId, amountPaise, paymentDate) {
  const savePayment = database.transaction(() => {
    const invoice = database.prepare(`
      SELECT i.total_paise AS totalPaise,
        COALESCE(SUM(p.amount_paise), 0) AS paidPaise
      FROM invoices i
      LEFT JOIN payments p ON p.invoice_id = i.id
      WHERE i.id = ?
      GROUP BY i.id
    `).get(invoiceId);

    if (!invoice) throw new MissingInvoiceError('Invoice not found.');

    const balancePaise = invoice.totalPaise - invoice.paidPaise;
    if (amountPaise > balancePaise) {
      throw new PaymentExceedsBalanceError(`Payment cannot be more than the balance of ${balancePaise} paise.`);
    }

    database.prepare(`
      INSERT INTO payments (invoice_id, amount_paise, payment_date)
      VALUES (?, ?, ?)
    `).run(invoiceId, amountPaise, paymentDate);
  });

  savePayment.immediate();
  return findInvoiceById(database, invoiceId);
}
