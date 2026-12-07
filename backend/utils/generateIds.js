import crypto from 'crypto';

export const generateOrderId = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ARV-${datePart}-${rand}`;
};

export const generateWholesaleId = () => {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `WHS-${rand}`;
};

export const slugify = (text) => {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};
