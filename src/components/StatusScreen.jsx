import { useEffect, useRef } from 'react';
const content = {
  processing: { icon: '↻', title: 'Confirming your payment', message: 'Please keep this window open. This usually takes a few seconds.' },
  success: { icon: '✓', title: 'Payment successful', message: 'Your payment has been confirmed. A receipt is on its way.' },
  failed: { icon: '!', title: 'Payment could not be completed', message: 'The bank declined this payment. You can try again or use a different card.' },
  timeout: { icon: '◷', title: 'Taking longer than expected', message: 'We couldn’t confirm the payment in time. Check your history before trying again.' },
};
export default function StatusScreen({ status, transaction, attempt, onRetry, onNewPayment }) {
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus(); }, [status]);
  const item = content[status];
  if (!item) return null;
  const finished = status !== 'processing';
  return <section className={`status-screen ${status}`} aria-live="polite" aria-labelledby="status-title">
    <div className={`status-icon ${status}`}>{item.icon}</div><span className="eyebrow">{status === 'processing' ? 'SECURE CHECKOUT' : `ATTEMPT ${attempt} OF 3`}</span>
    <h2 id="status-title" ref={heading} tabIndex="-1">{item.title}</h2><p className="status-message">{item.message}</p>
    {transaction && <div className="receipt-card"><div><span>Amount</span><strong>{transaction.currency === 'INR' ? '₹' : '$'}{transaction.amount} {transaction.currency}</strong></div><div><span>Transaction ID</span><strong className="transaction-id">{transaction.id.slice(0, 8).toUpperCase()}</strong></div>{finished && <div><span>Status</span><strong className="status-text">{status === 'success' ? 'Paid' : status === 'timeout' ? 'Timed out' : 'Declined'}</strong></div>}</div>}
    {status === 'processing' ? <div className="progress-track"><span /></div> : <div className="status-actions">{status !== 'success' && attempt < 3 && <button className="pay-button" onClick={onRetry}>Try again <span>→</span></button>}{status !== 'success' && attempt >= 3 && <p className="retry-limit">You’ve reached the 3 attempt limit. Please contact your bank.</p>}<button className="secondary-button" onClick={onNewPayment}>{status === 'success' ? 'Make another payment' : 'Start a new payment'}</button></div>}
  </section>;
}
