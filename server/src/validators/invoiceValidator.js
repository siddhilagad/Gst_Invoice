export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

const GST_RATES = new Set([0, 5, 18, 40]);
const MAX_SAFE_BIGINT = BigInt(Number.MAX_SAFE_INTEGER);

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function parseRupeesToPaise(value, label = 'Amount') {
  if (typeof value === 'string' && /^-\d+(?:\.\d{1,2})?$/.test(value.trim())) {
    throw new ValidationError(`${label} must be greater than 0.`);
  }
  if (typeof value !== 'string' || !/^\d+(?:\.\d{1,2})?$/.test(value.trim())) {
    throw new ValidationError(`${label} must be a valid amount with at most 2 decimal places.`);
  }

  const [rupees, fraction = ''] = value.trim().split('.');
  const paise = BigInt(rupees) * 100n + BigInt(fraction.padEnd(2, '0') || '0');
  if (paise > MAX_SAFE_BIGINT) {
    throw new ValidationError(`${label} is too large.`);
  }

  return Number(paise);
}

function positiveInteger(value, label) {
  let integer;
  if (typeof value === 'number' && Number.isSafeInteger(value)) {
    integer = BigInt(value);
  } else if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    integer = BigInt(value.trim());
  } else {
    throw new ValidationError(`${label} must be a positive whole number.`);
  }

  if (integer <= 0n) {
    throw new ValidationError(`${label} must be a positive whole number.`);
  }
  if (integer > MAX_SAFE_BIGINT) {
    throw new ValidationError(`${label} is too large.`);
  }
  return Number(integer);
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateInvoiceInput(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new ValidationError('Invoice details are required.');
  }

  const customerName = typeof input.customerName === 'string' ? input.customerName.trim() : '';
  if (!customerName) throw new ValidationError('Customer name is required.');

  const state = typeof input.state === 'string' ? input.state.trim() : '';
  if (!INDIAN_STATES.includes(state)) {
    throw new ValidationError('Select a valid Indian state or union territory.');
  }

  if (!validDate(input.invoiceDate)) {
    throw new ValidationError('Enter a valid invoice date in YYYY-MM-DD format.');
  }

  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new ValidationError('Add at least one invoice item.');
  }

  const items = input.items.map((item, index) => {
    const row = index + 1;
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new ValidationError(`Item ${row}: item details are required.`);
    }

    const description = typeof item.description === 'string' ? item.description.trim() : '';
    if (!description) throw new ValidationError(`Item ${row}: description is required.`);

    const quantity = positiveInteger(item.quantity, `Item ${row} quantity`);
    const unitPricePaise = parseRupeesToPaise(item.unitPrice, `Item ${row} unit price`);
    if (unitPricePaise <= 0) throw new ValidationError(`Item ${row} unit price must be greater than 0.`);

    const gstRate = typeof item.gstRate === 'string' && /^\d+$/.test(item.gstRate.trim())
      ? Number(item.gstRate.trim())
      : item.gstRate;
    if (!GST_RATES.has(gstRate)) {
      throw new ValidationError(`Item ${row}: GST rate must be 0%, 5%, 18%, or 40%.`);
    }

    return { description, quantity, unitPricePaise, gstRate };
  });

  return { customerName, state, invoiceDate: input.invoiceDate, items };
}

export function validatePaymentInput(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new ValidationError('Payment amount is required.');
  }
  const amountPaise = parseRupeesToPaise(input.amount, 'Payment amount');
  if (amountPaise <= 0) throw new ValidationError('Payment amount must be greater than 0.');
  return { amountPaise };
}
