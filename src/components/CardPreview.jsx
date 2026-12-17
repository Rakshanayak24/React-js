import { detectCardType, maskCardNumber } from '../utils/card.js';

const brandNames = { visa: 'VISA', mastercard: 'mastercard', amex: 'AMEX', card: 'CARD' };
export default function CardPreview({ form }) {
  const brand = detectCardType(form.number);
  return <section className={`bank-card ${brand}`} aria-label="Live card preview">
    <div className="card-top"><span className="brand-mark">{brandNames[brand]}</span><span className="contactless" aria-hidden="true">)))</span></div>
    <div className="chip" aria-hidden="true"><i /><i /><i /><i /></div>
    <div className="preview-number">{maskCardNumber(form.number)}</div>
    <div className="preview-bottom"><div><small>Cardholder</small><strong>{form.name.trim() || 'YOUR NAME'}</strong></div><div><small>Expires</small><strong>{form.expiry || 'MM/YY'}</strong></div></div>
  </section>;
}
