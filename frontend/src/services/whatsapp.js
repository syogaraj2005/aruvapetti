const DEFAULT_WA = import.meta.env.VITE_WHATSAPP_NUMBER || '919876543210';

export const buildWhatsAppUrl = (message, customNumber = DEFAULT_WA) => {
  const cleanNumber = String(customNumber || DEFAULT_WA).replace(/\D/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
};

export const getGeneralWhatsAppUrl = (customNumber) =>
  buildWhatsAppUrl(
    'Vanakkam ARUVAPETTI! I would like to enquire about Aruvapetti, Palakathi, Aruval Kathi, or Belts.',
    customNumber
  );

export const getProductWhatsAppUrl = (product, size = '', quantity = 1, customNumber) => {
  const lines = [
    'Vanakkam ARUVAPETTI Team,',
    `I would like to enquire about: *${product.name}* (${product.tamilName || ''})`,
    size ? `Selected Size: ${size}` : null,
    `Quantity: ${quantity}`,
    'Please share availability and pricing details.',
  ].filter(Boolean);
  return buildWhatsAppUrl(lines.join('\n'), customNumber);
};

export const getWholesaleWhatsAppUrl = (enquiry, customNumber) => {
  const lines = [
    `Vanakkam ${enquiry.customerName},`,
    `Regarding your ARUVAPETTI Wholesale Enquiry (${enquiry.enquiryId}) for ${enquiry.requiredQuantity} x ${enquiry.requiredProduct}.`,
  ];
  return buildWhatsAppUrl(lines.join('\n'), enquiry.mobile || customNumber);
};
