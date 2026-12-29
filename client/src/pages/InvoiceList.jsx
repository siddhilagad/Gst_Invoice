import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDate, formatMoney, getInvoices } from '../api/invoiceApi.js';

function InvoiceList() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getInvoices()
      .then((result) => { if (active) setData(result); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <div className="page-content">
      <header className="page-heading">
        <div>
          <h1>Invoices</h1>
          <strong className="page-tagline">Track Every Bill, Enjoy Every Deal!</strong>
          <p>All invoices and their payment status</p>
        </div>
        <Link className="button button-primary" to="/new"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>New invoice</Link>
      </header>

      {error && <div className="error-box" role="alert">{error}</div>}
      {loading ? (
        <div className="card state-card" role="status">Loading invoices…</div>
      ) : data ? (
        <>
          <section className="summary-grid" aria-label="Invoice summary">
            <article className="card summary-card">
              <span className="summary-icon summary-icon-billed" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 3.75h7l4 4v12.5H7z"/><path d="M14 3.75v4h4M10 12h5M10 15.5h5"/></svg></span>
              <div><span>Total billed</span><strong>{formatMoney(data.summary.totalBilledPaise)}</strong></div>
            </article>
            <article className="card summary-card">
              <span className="summary-icon summary-icon-received" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="m8.5 12 2.3 2.3 4.8-5"/></svg></span>
              <div><span>Received</span><strong>{formatMoney(data.summary.receivedPaise)}</strong></div>
            </article>
            <article className="card summary-card">
              <span className="summary-icon summary-icon-outstanding" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 7.5v5l3 2"/></svg></span>
              <div><span>Outstanding</span><strong>{formatMoney(data.summary.outstandingPaise)}</strong></div>
            </article>
          </section>

          <section className="card table-card" aria-label="Invoices">
            {data.invoices.length === 0 ? (
              <div className="empty-state">
                <h2>No invoices yet</h2>
                <p>Create an invoice to see it here.</p>
                <Link className="button button-primary" to="/new">Create your first invoice</Link>
              </div>
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Invoice no.</th><th>Customer</th><th>Date</th>
                      <th className="money-heading">Total (₹)</th><th className="money-heading">Balance (₹)</th><th>Status</th><th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.invoices.map((invoice) => (
                      <tr key={invoice.id}>
                        <td data-label="Invoice no.">{invoice.invoiceNumber}</td>
                        <td data-label="Customer"><span className="customer-cell"><span className="customer-avatar" aria-hidden="true">{invoice.customerName.trim().charAt(0).toUpperCase()}</span>{invoice.customerName}</span></td>
                        <td data-label="Date">{formatDate(invoice.invoiceDate)}</td>
                        <td className="money-cell" data-label="Total (₹)">{formatMoney(invoice.totalPaise)}</td>
                        <td className="money-cell" data-label="Balance (₹)">{formatMoney(invoice.balancePaise)}</td>
                        <td data-label="Status"><span className={`status-badge status-${invoice.status.toLowerCase().replaceAll(' ', '-')}`}>{invoice.status}</span></td>
                        <td data-label="Action"><Link className="button button-outline button-small" to={`/invoices/${invoice.id}`}>View</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}

export default InvoiceList;
