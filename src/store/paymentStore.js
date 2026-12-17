import { create } from 'zustand';

const STORAGE_KEY = 'payflow-transactions-v1';
function readHistory() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}

export const usePaymentStore = create((set, get) => ({
  status: 'idle',
  currentTransaction: null,
  selectedTransaction: null,
  history: readHistory(),
  attempt: 0,
  setStatus: (status) => set({ status }),
  begin: (transaction) => set({ status: 'processing', currentTransaction: transaction, selectedTransaction: transaction, attempt: transaction.attempt }),
  updateTransaction: (transaction) => {
    const history = get().history;
    const index = history.findIndex((item) => item.id === transaction.id);
    const next = index < 0 ? [transaction, ...history] : history.map((item) => item.id === transaction.id ? transaction : item);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* Keep the in-memory history usable if storage is unavailable. */ }
    set({ history: next, currentTransaction: transaction, selectedTransaction: transaction, status: transaction.status, attempt: transaction.attempt });
  },
  selectTransaction: (transaction) => set({ selectedTransaction: transaction }),
  resetFlow: () => set({ status: 'idle', currentTransaction: null, selectedTransaction: null, attempt: 0 }),
}));
