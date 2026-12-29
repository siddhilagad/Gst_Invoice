import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ItemRow from '../components/ItemRow.jsx';
import { createInvoice } from '../api/invoiceApi.js';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh',
  'Lakshadweep', 'Puducherry',
];

function newItem() {
  return { description: '', quantity: '1', unitPrice: '', gstRate: '18' };
}

function NewInvoice() {
  const navigate = useNavigate();
  const [customerName, setCustomerName] = useState('');
  const [state, setState] = useState('Maharashtra');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().slice(0, 10));
  const [items, setItems] = useState([newItem()]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function changeItem(index, updatedItem) {
    setItems((current) => current.map((item, row) => row === index ? updatedItem : item));
  }

  function removeItem(index) {
    setItems((current) => current.filter((_item, row) => row !== index));
  }

  async function submitInvoice(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const result = await createInvoice({ customerName, state, invoiceDate, items });
      navigate(`/invoices/${result.invoice.id}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-content form-page">
      <header className="page-heading">
        <div><h1>New invoice</h1><strong className="page-tagline">Quick to Bill, Easy to Fulfil!</strong><p>Add the customer and at least one item</p></div>
      </header>

      <form onSubmit={submitInvoice}>
        {error && <div className="error-box form-error" role="alert">{error}</div>}

        <section className="card form-card">
          <h2><span className="section-number">1</span>Customer details</h2>
          <div className="customer-fields">
            <label className="field customer-name">
              <span>Customer name</span>
              <input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Customer or business name" required />
            </label>
            <label className="field customer-state">
              <span>State</span>
              <select value={state} onChange={(event) => setState(event.target.value)} required>
                {INDIAN_STATES.map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
            <label className="field customer-date">
              <span>Invoice date</span>
              <input type="date" value={invoiceDate} onChange={(event) => setInvoiceDate(event.target.value)} required />
            </label>
          </div>
        </section>

        <section className="card form-card items-card">
          <h2><span className="section-number">2</span>Items</h2>
          <div className="item-list">
            {items.map((item, index) => (
              <ItemRow
                key={index}
                item={item}
                index={index}
                onChange={changeItem}
                onRemove={removeItem}
                canRemove={items.length > 1}
              />
            ))}
          </div>
          <button className="button button-accent add-item-button" type="button" onClick={() => setItems((current) => [...current, newItem()])}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Add item
          </button>
        </section>

        <footer className="card form-footer">
          <p className="muted">Tax and totals are calculated by the server when you save.</p>
          <div className="button-row">
            <Link className="button button-outline" to="/">Cancel</Link>
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save invoice'}
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
}

export default NewInvoice;
