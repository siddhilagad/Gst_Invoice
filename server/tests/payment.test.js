import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createDatabase } from '../src/config/db.js';

const validInvoice = {
  customerName: 'Sample customer A',
  state: 'Maharashtra',
  invoiceDate: '2026-12-29',
  items: [
    { description: 'Visiting cards', quantity: 3, unitPrice: '249.50', gstRate: 18 },
    { description: 'Paper bags', quantity: 10, unitPrice: '42.00', gstRate: 5 },
  ],
};

let database;
let api;

beforeEach(() => {
  database = createDatabase(':memory:');
  api = request(createApp(database));
});

afterEach(() => {
  database.close();
});

async function makeInvoice(payload = validInvoice) {
  const response = await api.post('/api/invoices').send(payload);
  expect(response.status).toBe(201);
  return response.body.invoice;
}

describe('invoice and payment API', () => {
  it('creates invoices, calculates server totals, lists them and summarizes payment status', async () => {
    const invoice = await makeInvoice();

    expect(invoice.invoiceNumber).toBe('INV-0001');
    expect(invoice.totalPaise).toBe(132424);
    expect(invoice.status).toBe('Unpaid');

    const list = await api.get('/api/invoices');
    expect(list.status).toBe(200);
    expect(list.body).toMatchObject({
      invoices: [{ invoiceNumber: 'INV-0001', balancePaise: 132424, status: 'Unpaid' }],
      summary: { totalBilledPaise: 132424, receivedPaise: 0, outstandingPaise: 132424 },
    });

    const details = await api.get(`/api/invoices/${invoice.id}`);
    expect(details.status).toBe(200);
    expect(details.body.invoice.items).toHaveLength(2);
    expect(details.body.invoice.payments).toEqual([]);
  });

  it('accepts partial and full payments but rejects an amount above the remaining balance', async () => {
    const invoice = await makeInvoice();

    const partial = await api.post(`/api/invoices/${invoice.id}/payments`).send({ amount: '1000.00' });
    expect(partial.status).toBe(201);
    expect(partial.body.invoice.balancePaise).toBe(32424);
    expect(partial.body.invoice.status).toBe('Partially paid');

    const tooMuch = await api.post(`/api/invoices/${invoice.id}/payments`).send({ amount: '324.25' });
    expect(tooMuch.status).toBe(400);
    expect(tooMuch.body.error).toMatch(/balance/i);

    const finalPayment = await api.post(`/api/invoices/${invoice.id}/payments`).send({ amount: '324.24' });
    expect(finalPayment.status).toBe(201);
    expect(finalPayment.body.invoice.balancePaise).toBe(0);
    expect(finalPayment.body.invoice.status).toBe('Paid');
    expect(finalPayment.body.invoice.payments.map(({ amountPaise }) => amountPaise)).toEqual([
      100000,
      32424,
    ]);
  });

  it('rejects invalid invoice content with clear HTTP 400 errors', async () => {
    const cases = [
      [{ ...validInvoice, items: [] }, /at least one/i],
      [{ ...validInvoice, items: [{ ...validInvoice.items[0], quantity: -1 }] }, /quantity/i],
      [{ ...validInvoice, items: [{ ...validInvoice.items[0], gstRate: 12 }] }, /GST rate/i],
      [{ ...validInvoice, items: [{ ...validInvoice.items[0], unitPrice: '-1.00' }] }, /greater than 0/i],
      [{ ...validInvoice, items: [{ ...validInvoice.items[0], unitPrice: '1.005' }] }, /2 decimal/i],
      [{ ...validInvoice, state: 'Atlantis' }, /state/i],
      [{ ...validInvoice, invoiceDate: '2026-02-30' }, /date/i],
    ];

    for (const [payload, message] of cases) {
      const response = await api.post('/api/invoices').send(payload);
      expect(response.status).toBe(400);
      expect(response.body.error).toMatch(message);
    }
  });

  it('rejects zero, negative, malformed and excessively large payments', async () => {
    const invoice = await makeInvoice();
    const invalidAmounts = ['0', '-1.00', '1.001', '999999999999999999999999999.00'];

    for (const amount of invalidAmounts) {
      const response = await api.post(`/api/invoices/${invoice.id}/payments`).send({ amount });
      expect(response.status).toBe(400);
      expect(response.body.error).toBeTruthy();
    }
  });

  it('returns 404 for missing invoices', async () => {
    expect((await api.get('/api/invoices/999')).status).toBe(404);
    expect((await api.post('/api/invoices/999/payments').send({ amount: '1.00' })).status).toBe(404);
  });
});
