const ALLOWED_GST_RATES = new Set([0, 5, 18, 40]);
const MAX_SAFE_BIGINT = BigInt(Number.MAX_SAFE_INTEGER);

function toSafeNumber(value, label) {
  if (value > MAX_SAFE_BIGINT) {
    throw new RangeError(`${label} exceeds the maximum supported amount.`);
  }

  return Number(value);
}

function validateItem(item, index) {
  if (!item || !Number.isSafeInteger(item.quantity) || item.quantity <= 0) {
    throw new RangeError(`Item ${index + 1}: quantity must be a positive whole number.`);
  }

  if (!Number.isSafeInteger(item.unitPricePaise) || item.unitPricePaise <= 0) {
    throw new RangeError(`Item ${index + 1}: unit price must be a positive safe integer in paise.`);
  }

  if (!ALLOWED_GST_RATES.has(item.gstRate)) {
    throw new RangeError(`Item ${index + 1}: GST rate must be 0%, 5%, 18%, or 40%.`);
  }
}

/** Calculate GST per item using integer paise only. */
export function calculateInvoiceTotals(items, state) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new RangeError('An invoice must contain at least one item.');
  }

  if (typeof state !== 'string' || state.trim() === '') {
    throw new RangeError('State is required to calculate GST.');
  }

  const isMaharashtra = state === 'Maharashtra';
  const calculatedItems = items.map((item, index) => {
    validateItem(item, index);

    const taxable = BigInt(item.quantity) * BigInt(item.unitPricePaise);
    const rate = BigInt(item.gstRate);
    const taxablePaise = toSafeNumber(taxable, `Item ${index + 1} taxable amount`);
    let cgstPaise = 0;
    let sgstPaise = 0;
    let igstPaise = 0;

    if (isMaharashtra) {
      cgstPaise = toSafeNumber((taxable * rate + 100n) / 200n, `Item ${index + 1} CGST`);
      sgstPaise = toSafeNumber((taxable * rate + 100n) / 200n, `Item ${index + 1} SGST`);
    } else {
      igstPaise = toSafeNumber((taxable * rate + 50n) / 100n, `Item ${index + 1} IGST`);
    }

    const totalPaise = toSafeNumber(
      BigInt(taxablePaise) + BigInt(cgstPaise) + BigInt(sgstPaise) + BigInt(igstPaise),
      `Item ${index + 1} total`,
    );

    return { ...item, taxablePaise, cgstPaise, sgstPaise, igstPaise, totalPaise };
  });

  const totals = calculatedItems.reduce(
    (sum, item) => ({
      taxablePaise: toSafeNumber(BigInt(sum.taxablePaise) + BigInt(item.taxablePaise), 'Invoice taxable amount'),
      cgstPaise: toSafeNumber(BigInt(sum.cgstPaise) + BigInt(item.cgstPaise), 'Invoice CGST'),
      sgstPaise: toSafeNumber(BigInt(sum.sgstPaise) + BigInt(item.sgstPaise), 'Invoice SGST'),
      igstPaise: toSafeNumber(BigInt(sum.igstPaise) + BigInt(item.igstPaise), 'Invoice IGST'),
      totalPaise: toSafeNumber(BigInt(sum.totalPaise) + BigInt(item.totalPaise), 'Invoice total'),
    }),
    { taxablePaise: 0, cgstPaise: 0, sgstPaise: 0, igstPaise: 0, totalPaise: 0 },
  );

  return { items: calculatedItems, ...totals };
}
