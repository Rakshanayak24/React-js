export const digitsOnly = (value) => value.replace(/\D/g, '');

export function detectCardType(number) {
  const digits = digitsOnly(number);
  if (/^3[47]/.test(digits)) return 'amex';
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) return 'mastercard';
  if (/^4/.test(digits)) return 'visa';
  return 'card';
}

export function formatCardNumber(value) {
  const digits = digitsOnly(value).slice(0, 19);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

export function formatExpiry(value) {
  const digits = digitsOnly(value).slice(0, 4);
  if (digits.length < 3) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function validateCardNumber(value) {
  const digits = digitsOnly(value);
  const type = detectCardType(digits);
  if ((type === 'amex' && digits.length !== 15) || (type !== 'amex' && digits.length !== 16)) return 'Enter a valid card number.';
  let sum = 0;
  let doubleDigit = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (doubleDigit) { digit *= 2; if (digit > 9) digit -= 9; }
    sum += digit;
    doubleDigit = !doubleDigit;
  }
  return sum % 10 === 0 ? '' : 'Check the card number and try again.';
}

export function validateExpiry(value) {
  if (!/^\d{2}\/\d{2}$/.test(value)) return 'Use MM/YY format.';
  const [month, year] = value.split('/').map(Number);
  if (month < 1 || month > 12) return 'Enter a month from 01 to 12.';
  const now = new Date();
  const currentMonth = now.getFullYear() * 12 + now.getMonth();
  return year + 2000 >= 2000 && (year + 2000) * 12 + month - 1 >= currentMonth ? '' : 'This card has expired.';
}

export function validateForm(form) {
  const numberError = validateCardNumber(form.number);
  const type = detectCardType(form.number);
  const expiryError = validateExpiry(form.expiry);
  const cvvLength = digitsOnly(form.cvv).length;
  const errors = {
    name: form.name.trim().length >= 2 ? '' : 'Enter the cardholder name.',
    number: numberError,
    expiry: expiryError,
    cvv: cvvLength === (type === 'amex' ? 4 : 3) ? '' : `Enter a ${type === 'amex' ? '4' : '3'}-digit security code.`,
    amount: Number(form.amount) > 0 && Number.isFinite(Number(form.amount)) ? '' : 'Enter an amount greater than zero.',
  };
  return errors;
}

export function maskCardNumber(value) {
  const digits = digitsOnly(value);
  if (!digits) return '••••  ••••  ••••  ••••';
  return `${'•'.repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`.replace(/(.{4})/g, '$1 ').trim();
}
