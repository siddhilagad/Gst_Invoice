const GST_RATES = [0, 5, 18, 40];

function ItemRow({ item, index, onChange, onRemove, canRemove }) {
  function update(field, value) {
    onChange(index, { ...item, [field]: value });
  }

  return (
    <div className="item-row">
      <label className="field item-description">
        <span>Description</span>
        <input
          value={item.description}
          onChange={(event) => update('description', event.target.value)}
          placeholder="e.g. Visiting cards"
          required
        />
      </label>
      <label className="field item-quantity">
        <span>Quantity</span>
        <input
          type="number"
          min="1"
          step="1"
          inputMode="numeric"
          value={item.quantity}
          onChange={(event) => update('quantity', event.target.value)}
          required
        />
      </label>
      <label className="field item-price">
        <span>Unit price (₹)</span>
        <input
          type="number"
          min="0.01"
          step="0.01"
          inputMode="decimal"
          value={item.unitPrice}
          onChange={(event) => update('unitPrice', event.target.value)}
          placeholder="0.00"
          required
        />
      </label>
      <label className="field item-gst">
        <span>GST rate</span>
        <select value={item.gstRate} onChange={(event) => update('gstRate', event.target.value)}>
          {GST_RATES.map((rate) => <option key={rate} value={rate}>{rate}%</option>)}
        </select>
      </label>
      <button
        className="button button-outline remove-item icon-button"
        type="button"
        onClick={() => onRemove(index)}
        disabled={!canRemove}
        aria-label="Remove item"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4.5 7h15M9 7V4.5h6V7M7 7l.8 13h8.4L17 7M10 10.5v6M14 10.5v6"/></svg>
      </button>
    </div>
  );
}

export default ItemRow;
