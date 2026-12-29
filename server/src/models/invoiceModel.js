function paymentStatus(paidPaise, balancePaise) {
  if (paidPaise === 0) return 'Unpaid';
  if (balancePaise === 0) return 'Paid';
  return 'Partially paid';
}

export function createInvoice(database, invoice) {
  const saveInvoice = database.transaction((data) => {
    const id = database.prepare('SELECT COALESCE(MAX(id), 0) + 1 AS id FROM invoices').get().id;
    const invoiceNumber = `INV-${String(id).padStart(4, '0')}`;

    database.prepare(`
      INSERT INTO invoices (
        id, invoice_number, customer_name, state, invoice_date,
        taxable_paise, cgst_paise, sgst_paise, igst_paise, total_paise
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      invoiceNumber,
      data.customerName,
      data.state,
      data.invoiceDate,
      data.taxablePaise,
      data.cgstPaise,
      data.sgstPaise,
      data.igstPaise,
      data.totalPaise,
    );

    const insertItem = database.prepare(`
      INSERT INTO items (
        invoice_id, description, quantity, unit_price_paise, gst_rate,
        taxable_paise, cgst_paise, sgst_paise, igst_paise, total_paise
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of data.items) {
      insertItem.run(
        id,
        item.description,
        item.quantity,
        item.unitPricePaise,
        item.gstRate,
        item.taxablePaise,
        item.cgstPaise,
        item.sgstPaise,
        item.igstPaise,
        item.totalPaise,
      );
    }

    return id;
  });

  const id = saveInvoice.immediate(invoice);
  return findInvoiceById(database, id);
}

export function listInvoices(database) {
  return database.prepare(`
    SELECT
      i.id,
      i.invoice_number AS invoiceNumber,
      i.customer_name AS customerName,
      i.state,
      i.invoice_date AS invoiceDate,
      i.total_paise AS totalPaise,
      COALESCE(p.paid_paise, 0) AS paidPaise,
      i.total_paise - COALESCE(p.paid_paise, 0) AS balancePaise
    FROM invoices i
    LEFT JOIN (
      SELECT invoice_id, SUM(amount_paise) AS paid_paise
      FROM payments
      GROUP BY invoice_id
    ) p ON p.invoice_id = i.id
    ORDER BY i.id DESC
  `).all().map((invoice) => ({
    ...invoice,
    status: paymentStatus(invoice.paidPaise, invoice.balancePaise),
  }));
}

export function getInvoiceSummary(database) {
  return database.prepare(`
    SELECT
      COALESCE((SELECT SUM(total_paise) FROM invoices), 0) AS totalBilledPaise,
      COALESCE((SELECT SUM(amount_paise) FROM payments), 0) AS receivedPaise,
      COALESCE((SELECT SUM(i.total_paise - COALESCE(p.paid_paise, 0))
        FROM invoices i
        LEFT JOIN (SELECT invoice_id, SUM(amount_paise) AS paid_paise
          FROM payments GROUP BY invoice_id) p ON p.invoice_id = i.id), 0) AS outstandingPaise
  `).get();
}

export function findInvoiceById(database, id) {
  const invoice = database.prepare(`
    SELECT
      i.id,
      i.invoice_number AS invoiceNumber,
      i.customer_name AS customerName,
      i.state,
      i.invoice_date AS invoiceDate,
      i.taxable_paise AS taxablePaise,
      i.cgst_paise AS cgstPaise,
      i.sgst_paise AS sgstPaise,
      i.igst_paise AS igstPaise,
      i.total_paise AS totalPaise,
      COALESCE(SUM(p.amount_paise), 0) AS paidPaise
    FROM invoices i
    LEFT JOIN payments p ON p.invoice_id = i.id
    WHERE i.id = ?
    GROUP BY i.id
  `).get(id);

  if (!invoice) return null;

  const items = database.prepare(`
    SELECT
      id,
      description,
      quantity,
      unit_price_paise AS unitPricePaise,
      gst_rate AS gstRate,
      taxable_paise AS taxablePaise,
      cgst_paise AS cgstPaise,
      sgst_paise AS sgstPaise,
      igst_paise AS igstPaise,
      total_paise AS totalPaise
    FROM items
    WHERE invoice_id = ?
    ORDER BY id
  `).all(id);
  const payments = database.prepare(`
    SELECT id, amount_paise AS amountPaise, payment_date AS paymentDate
    FROM payments
    WHERE invoice_id = ?
    ORDER BY id
  `).all(id);
  const balancePaise = invoice.totalPaise - invoice.paidPaise;

  return {
    ...invoice,
    balancePaise,
    status: paymentStatus(invoice.paidPaise, balancePaise),
    items,
    payments,
  };
}
