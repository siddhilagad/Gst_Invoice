import { useState } from 'react';
import { createPayment, formatMoney, formatPaiseInput } from '../api/invoiceApi.js';

function PaymentForm({ invoice, onPaid }) {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submitPayment(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const result = await createPayment(invoice.id, amount);
      setAmount('');
      onPaid(result.invoice);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card payment-form" onSubmit={submitPayment}>
      <h2>Record payment</h2>
      {invoice.balancePaise > 0 ? (
        <>
          <label className="field">
            <span>Amount (₹)</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              max={formatPaiseInput(invoice.balancePaise)}
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
              required
            />
          </label>
          <p className="muted small-text">Remaining balance: {formatMoney(invoice.balancePaise)}</p>
          {error && <div className="error-box" role="alert">{error}</div>}
          <button className="button button-primary full-width" type="submit" disabled={saving}>
            {saving ? 'Recording…' : 'Record payment'}
          </button>
        </>
      ) : (
        <p className="success-message">This invoice is fully paid.</p>
      )}
    </form>
  );
}

export default PaymentForm;
