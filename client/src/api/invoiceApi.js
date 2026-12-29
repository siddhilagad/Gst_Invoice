async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Request failed. Please try again.');
  }
  return data;
}

export function getInvoices() {
  return request('/api/invoices');
}

export function getInvoice(id) {
  return request(`/api/invoices/${encodeURIComponent(id)}`);
}

export function createInvoice(invoice) {
  return request('/api/invoices', {
    method: 'POST',
    body: JSON.stringify(invoice),
  });
}

export function createPayment(invoiceId, amount) {
  return request(`/api/invoices/${encodeURIComponent(invoiceId)}/payments`, {
    method: 'POST',
    body: JSON.stringify({ amount }),
  });
}

export function formatMoney(amountPaise) {
  const paise = BigInt(amountPaise);
  const rupees = paise / 100n;
  const remainder = String(paise % 100n).padStart(2, '0');
  const groupedRupees = new Intl.NumberFormat('en-IN').format(rupees);
  return `₹${groupedRupees}.${remainder}`;
}

export function formatPaiseInput(amountPaise) {
  const paise = BigInt(amountPaise);
  return `${paise / 100n}.${String(paise % 100n).padStart(2, '0')}`;
}

export function formatDate(date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00.000Z`));
}
