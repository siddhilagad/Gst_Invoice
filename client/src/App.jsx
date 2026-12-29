import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import InvoiceDetails from './pages/InvoiceDetails.jsx';
import InvoiceList from './pages/InvoiceList.jsx';
import NewInvoice from './pages/NewInvoice.jsx';

function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <span className="brand-mark" aria-hidden="true">₹</span>
          <span className="brand-copy">
            <strong>GST Invoices</strong>
            <small>Fast Billing, Happy Selling!</small>
          </span>
        </div>
        <nav aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 3.75h7l4 4v12.5H7z"/><path d="M14 3.75v4h4M10 12h5M10 15.5h5"/></svg>
            <span>Invoices</span>
          </NavLink>
          <NavLink to="/new" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
            <span>New invoice</span>
          </NavLink>
        </nav>
      </aside>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<InvoiceList />} />
          <Route path="/new" element={<NewInvoice />} />
          <Route path="/invoices/:id" element={<InvoiceDetails />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
