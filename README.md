# Payflow payment gateway demo

A responsive React checkout that simulates a card payment lifecycle in the browser. It does not connect to a processor and must not be used to collect real payment details.

## Run locally

Requirements: Node.js 20 or later and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production bundle, run `npm run build`; `npm run preview` serves that bundle locally.

## What is included

- Live name, card, expiry, security code, and amount validation, with Visa, Mastercard, and Amex detection and a live card preview.
- USD and INR amount selection and Luhn validation for card numbers.
- Zustand store for payment status and history. Transaction history persists in localStorage.
- Mock gateway with randomized approval (60%), decline (25%), and delayed response (15%). Requests are cancelled after 6 seconds with `AbortController`.
- Up to three attempts share a frontend-generated transaction ID. The transaction history replaces the same record on retry.
- Accessible labels, linked validation messages, keyboard focus visibility, result focus management, and responsive layouts.

## Assumptions

- This is a UI assignment demo only. Card data is never sent to a backend, logged, or persisted; the mock service ignores the payload. Do not enter real card details.
- Since no product price was provided, the initial amount is editable and defaults to USD 48.00.
- Each individual attempt waits about two seconds before a normal result. The timeout outcome waits eight seconds, so the UI cancels it at six seconds.
- A declined, timed-out, or network-failed attempt is recorded once per transaction; retries update the existing history item.
- Deployment and GitHub publishing require a configured hosting account and repository. Connect this folder to the intended public GitHub repository, then deploy the Vite app with the commands above. No account credentials or existing repository were supplied.
