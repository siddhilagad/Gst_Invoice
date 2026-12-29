import { describe, expect, it } from 'vitest';
import { calculateInvoiceTotals } from '../src/services/taxService.js';

const testItems = [
  { description: 'Visiting cards', quantity: 3, unitPricePaise: 24950, gstRate: 18 },
  { description: 'Paper bags', quantity: 10, unitPricePaise: 4200, gstRate: 5 },
];

describe('calculateInvoiceTotals', () => {
  it('calculates Maharashtra CGST and SGST using paise', () => {
    const invoice = calculateInvoiceTotals(testItems, 'Maharashtra');

    expect(invoice).toMatchObject({
      taxablePaise: 116850,
      cgstPaise: 7787,
      sgstPaise: 7787,
      igstPaise: 0,
      totalPaise: 132424,
    });
    expect(invoice.items.map(({ cgstPaise, sgstPaise }) => [cgstPaise, sgstPaise])).toEqual([
      [6737, 6737],
      [1050, 1050],
    ]);
  });

  it('calculates Karnataka IGST using paise', () => {
    const invoice = calculateInvoiceTotals(testItems, 'Karnataka');

    expect(invoice).toMatchObject({
      taxablePaise: 116850,
      cgstPaise: 0,
      sgstPaise: 0,
      igstPaise: 15573,
      totalPaise: 132423,
    });
    expect(invoice.items.map(({ igstPaise }) => igstPaise)).toEqual([13473, 2100]);
  });

  it('rounds taxes separately for each item before summing', () => {
    const invoice = calculateInvoiceTotals(
      [
        { quantity: 1, unitPricePaise: 20, gstRate: 5 },
        { quantity: 1, unitPricePaise: 20, gstRate: 5 },
      ],
      'Maharashtra',
    );

    expect(invoice.cgstPaise).toBe(2);
    expect(invoice.sgstPaise).toBe(2);
    expect(invoice.totalPaise).toBe(44);
  });

  it('rejects an invoice without items', () => {
    expect(() => calculateInvoiceTotals([], 'Maharashtra')).toThrow(
      'An invoice must contain at least one item.',
    );
  });

  it('rejects a negative quantity', () => {
    expect(() =>
      calculateInvoiceTotals(
        [{ quantity: -1, unitPricePaise: 24950, gstRate: 18 }],
        'Maharashtra',
      ),
    ).toThrow('Item 1: quantity must be a positive whole number.');
  });

  it('rejects GST rates outside the allowed set', () => {
    expect(() =>
      calculateInvoiceTotals(
        [{ quantity: 1, unitPricePaise: 100, gstRate: 12 }],
        'Maharashtra',
      ),
    ).toThrow('Item 1: GST rate must be 0%, 5%, 18%, or 40%.');
  });

  it('rejects amounts whose intermediate calculations exceed safe limits', () => {
    expect(() =>
      calculateInvoiceTotals(
        [{ quantity: Number.MAX_SAFE_INTEGER, unitPricePaise: 2, gstRate: 40 }],
        'Maharashtra',
      ),
    ).toThrow('Item 1 taxable amount exceeds the maximum supported amount.');
  });
});
