export function mockGateway(payload, signal) {
  return new Promise((resolve, reject) => {
    const roll = Math.random();
    const delay = roll >= 0.85 ? 8000 : 2000;
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      if (roll < 0.6) resolve({ status: 'success', message: 'Payment approved. You’re all set.' });
      else if (roll < 0.85) resolve({ status: 'failed', message: 'The bank declined this payment. Please try another card.' });
      else resolve({ status: 'success', message: 'Payment approved. You’re all set.' });
    }, delay);
    function onAbort() {
      clearTimeout(timer);
      const error = new Error('Payment request timed out.');
      error.name = 'AbortError';
      reject(error);
    }
    if (signal?.aborted) onAbort();
    else signal?.addEventListener('abort', onAbort, { once: true });
    void payload;
  });
}
