import { useMemo, useState } from 'react';
import { formatCardNumber, formatExpiry, digitsOnly, detectCardType, validateForm } from '../utils/card.js';
import CardPreview from './CardPreview.jsx';

const initial = { name: '', number: '', expiry: '', cvv: '', amount: '48.00', currency: 'USD' };
const labels = { name: 'Cardholder name', number: 'Card number', expiry: 'Expiry date', cvv: 'Security code', amount: 'Amount' };
export default function PaymentForm({ onSubmit, busy }) {
  const [form, setForm] = useState(initial);
  const [touched, setTouched] = useState({});
  const errors = useMemo(() => validateForm(form), [form]);
  const valid = Object.values(errors).every((error) => !error);
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const field = (key, props = {}) => <div className={`field ${touched[key] && errors[key] ? 'has-error' : ''}`}>
    <label htmlFor={key}>{labels[key]}</label>
    {props.children}
    {touched[key] && errors[key] && <p className="field-error" id={`${key}-error`} role="alert">{errors[key]}</p>}
  </div>;
  const described = (key) => touched[key] && errors[key] ? { 'aria-describedby': `${key}-error`, 'aria-invalid': true } : {};
  const submit = (event) => { event.preventDefault(); setTouched(Object.fromEntries(Object.keys(labels).map((key) => [key, true]))); if (valid && !busy) onSubmit(form); };

  return <div className="checkout-grid">
    <section className="form-panel" aria-labelledby="payment-title">
      <div className="section-heading"><div><span className="eyebrow">PAYMENT DETAILS</span><h2 id="payment-title">Pay securely</h2><p>Your card details are encrypted and secure.</p></div><span className="lock-icon" aria-label="Secure checkout">⌑</span></div>
      <form onSubmit={submit} noValidate>
        {field('name')}<input id="name" autoComplete="cc-name" placeholder="e.g. Alex Morgan" value={form.name} onChange={(e) => update('name', e.target.value)} onBlur={() => setTouched((v) => ({ ...v, name: true }))} {...described('name')} />
        {field('number')}<div className="input-wrap"><input id="number" inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000" value={form.number} onChange={(e) => update('number', formatCardNumber(e.target.value))} onBlur={() => setTouched((v) => ({ ...v, number: true }))} {...described('number')} /><span className={`card-badge ${detectCardType(form.number)}`} aria-label={`${detectCardType(form.number)} card`}>{detectCardType(form.number) === 'card' ? 'CARD' : detectCardType(form.number).toUpperCase()}</span></div>
        <div className="split-fields">{field('expiry')}<input id="expiry" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" value={form.expiry} onChange={(e) => update('expiry', formatExpiry(e.target.value))} onBlur={() => setTouched((v) => ({ ...v, expiry: true }))} {...described('expiry')} />{field('cvv')}<input id="cvv" inputMode="numeric" autoComplete="cc-csc" placeholder={detectCardType(form.number) === 'amex' ? '0000' : '000'} value={form.cvv} onChange={(e) => update('cvv', digitsOnly(e.target.value).slice(0, detectCardType(form.number) === 'amex' ? 4 : 3))} onBlur={() => setTouched((v) => ({ ...v, cvv: true }))} {...described('cvv')} /></div>
        {field('amount')}<div className="amount-row"><span className="currency-symbol">{form.currency === 'USD' ? '$' : '₹'}</span><input id="amount" inputMode="decimal" value={form.amount} onChange={(e) => update('amount', e.target.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1'))} onBlur={() => setTouched((v) => ({ ...v, amount: true }))} {...described('amount')} /><select aria-label="Currency" value={form.currency} onChange={(e) => update('currency', e.target.value)}><option value="USD">USD</option><option value="INR">INR</option></select></div>
        <button className="pay-button" type="submit" disabled={!valid || busy}><span>Pay {form.currency === 'USD' ? '$' : '₹'}{form.amount || '0.00'}</span><span aria-hidden="true">→</span></button>
        <p className="secure-note"><span>◈</span> Payments are protected with 256-bit encryption</p>
      </form>
    </section>
    <aside className="preview-panel"><div className="preview-label"><span className="eyebrow">YOUR CARD</span><span className="live-dot">LIVE PREVIEW</span></div><CardPreview form={form} /><div className="preview-caption"><span className="caption-icon">✦</span><p>Your card details stay private and are never stored on this device.</p></div><div className="trust-row"><span>🔒 Secure checkout</span><span>✳ PCI compliant</span></div></aside>
  </div>;
}
