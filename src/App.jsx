import { useCallback } from 'react';
import PaymentForm from './components/PaymentForm.jsx';
import StatusScreen from './components/StatusScreen.jsx';
import TransactionHistory from './components/TransactionHistory.jsx';
import { mockGateway } from './services/mockGateway.js';
import { usePaymentStore } from './store/paymentStore.js';

function newId() { return globalThis.crypto?.randomUUID?.() || `txn-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`; }

export default function App() {
  const { status, currentTransaction, selectedTransaction, history, attempt, begin, updateTransaction, selectTransaction, resetFlow } = usePaymentStore();
  const processPayment = useCallback(async (form, existing = null) => {
    const nextAttempt = existing ? existing.attempt + 1 : 1;
    const transaction = { ...(existing || {}), id: existing?.id || newId(), amount: existing ? existing.amount : Number(form.amount).toFixed(2), currency: existing ? existing.currency : form.currency, status: 'processing', attempt: nextAttempt, timestamp: new Date().toISOString() };
    begin(transaction);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const result = await mockGateway({ ...transaction, cardNumber: form.number.replace(/\D/g, ''), cardholder: form.name, expiry: form.expiry, cvv: form.cvv }, controller.signal);
      updateTransaction({ ...transaction, status: result.status, message: result.message, timestamp: new Date().toISOString() });
    } catch (error) {
      updateTransaction({ ...transaction, status: error?.name === 'AbortError' ? 'timeout' : 'failed', message: error?.name === 'AbortError' ? 'The request timed out. Please check your history before retrying.' : 'A network issue interrupted the payment. Please try again.', timestamp: new Date().toISOString() });
    } finally { clearTimeout(timeout); }
  }, [begin, updateTransaction]);
  const retry = () => { if (currentTransaction && attempt < 3) processPayment({}, currentTransaction); };
  const onNewPayment = () => resetFlow();
  const onSelect = (transaction) => selectTransaction(transaction);

  return <main className="app-shell"><header className="topbar"><a className="wordmark" href="#top" aria-label="Payflow home"><span className="logo-mark">p</span>payflow<span className="logo-period">.</span></a><div className="topbar-right"><span className="demo-pill"><i /> DEMO MODE</span><span className="topbar-divider" /><span className="topbar-secure">⌑ <span>Secure checkout</span></span></div></header>
    <div className="page-content" id="top"><div className="page-intro"><div className="breadcrumb"><span>Home</span><span>›</span><strong>Checkout</strong></div><div className="intro-copy"><div><span className="eyebrow">SIMPLE. SECURE. SEAMLESS.</span><h1>Complete your payment</h1><p>Enter your card details to finish checking out.</p></div><div className="step-indicator"><span className="step-check">✓</span><div><strong>Secure payment</strong><small>Step 2 of 2</small></div></div></div></div>
      <div className="checkout-card">{status === 'idle' ? <PaymentForm onSubmit={(form) => processPayment(form)} busy={status === 'processing'} /> : <StatusScreen status={status} transaction={currentTransaction || selectedTransaction} attempt={attempt || selectedTransaction?.attempt || 1} onRetry={retry} onNewPayment={onNewPayment} />}</div>
      <TransactionHistory history={history} selected={selectedTransaction} onSelect={onSelect} />
      <footer className="footer"><span>© 2025 Payflow. Payment experience demo.</span><span><a href="#security">Privacy</a><i /> <a href="#security">Terms</a><i /> <a href="#security">Help</a></span></footer>
    </div></main>;
}
