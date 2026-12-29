import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PaymentForm from '../components/PaymentForm.jsx';
import { formatDate, formatMoney, getInvoice } from '../api/invoiceApi.js';

function InvoiceDetails() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const isMaharashtra = invoice?.state === 'Maharashtra';

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getInvoice(id)
      .then((result) => { if (active) setInvoice(result.invoice); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <div className="card state-card" role="status">Loading invoice…</div>;
  if (error) return <div className="page-content"><div className="error-box" role="alert">{error}</div><Link to="/">Back to invoices</Link></div>;
  if (!invoice) return null;

  return (
    <div className="page-content">
      <header className="page-heading details-heading">
        <div>
          <Link className="back-link" to="/">← Invoices</Link>
          <h1>Invoice {invoice.invoiceNumber}</h1>
          <strong className="page-tagline">Track Every Bill, Enjoy Every Deal!</strong>
          <p>{invoice.customerName} · {invoice.state} · {formatDate(invoice.invoiceDate)}</p>
        </div>
        <span className={`status-badge status-${invoice.status.toLowerCase().replaceAll(' ', '-')}`}>{invoice.status}</span>
      </header>

      <section className="card invoice-table-card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Item</th><th>Qty</th><th className="money-heading">Unit price</th><th>GST</th><th className="money-heading">Taxable</th>
                {isMaharashtra ? <><th className="money-heading">CGST</th><th className="money-heading">SGST</th></> : <th className="money-heading">IGST</th>}
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td data-label="Item">{item.description}</td>
                  <td data-label="Qty">{item.quantity}</td>
                  <td className="money-cell" data-label="Unit price">{formatMoney(item.unitPricePaise)}</td>
                  <td data-label="GST">{item.gstRate}%</td>
                  <td className="money-cell" data-label="Taxable">{formatMoney(item.taxablePaise)}</td>
                  {isMaharashtra ? (
                    <><td className="money-cell" data-label="CGST">{formatMoney(item.cgstPaise)}</td><td className="money-cell" data-label="SGST">{formatMoney(item.sgstPaise)}</td></>
                  ) : <td className="money-cell" data-label="IGST">{formatMoney(item.igstPaise)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="totals-wrap">
          <dl className="totals-list">
            <div><dt>Taxable value</dt><dd>{formatMoney(invoice.taxablePaise)}</dd></div>
            {isMaharashtra ? (
              <>
                <div><dt>CGST</dt><dd>{formatMoney(invoice.cgstPaise)}</dd></div>
                <div><dt>SGST</dt><dd>{formatMoney(invoice.sgstPaise)}</dd></div>
              </>
            ) : <div><dt>IGST</dt><dd>{formatMoney(invoice.igstPaise)}</dd></div>}
            <div className="total-line"><dt>Invoice total</dt><dd>{formatMoney(invoice.totalPaise)}</dd></div>
            <div><dt>Paid</dt><dd>{formatMoney(invoice.paidPaise)}</dd></div>
            <div className="balance-line"><dt>Balance</dt><dd>{formatMoney(invoice.balancePaise)}</dd></div>
          </dl>
        </div>
      </section>

      <div className="details-bottom-grid">
        <section className="card payment-history">
          <h2>Payments</h2>
          {invoice.payments.length === 0 ? (
            <p className="empty-inline">No payments recorded yet.</p>
          ) : (
            <div className="table-scroll">
              <table>
                <thead><tr><th>Date</th><th>Amount (₹)</th></tr></thead>
                <tbody>
                  {invoice.payments.map((payment) => (
                    <tr key={payment.id}>
                      <td data-label="Date">{formatDate(payment.paymentDate)}</td>
                      <td data-label="Amount (₹)">{formatMoney(payment.amountPaise)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <PaymentForm invoice={invoice} onPaid={setInvoice} />
      </div>
    </div>
  );
}

export default InvoiceDetails;
