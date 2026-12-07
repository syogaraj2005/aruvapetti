import nodemailer from 'nodemailer';

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

export const sendEmail = async ({ to, subject, html, text }) => {
  const mailTransporter = getTransporter();
  const from = process.env.EMAIL_FROM || 'Aruvapetti <noreply@aruvapetti.com>';

  if (!mailTransporter) {
    console.log(`[Email Notification - Dev Mode] To: ${to} | Subject: ${subject}`);
    return { delivered: false, preview: true };
  }

  try {
    const info = await mailTransporter.sendMail({ from, to, subject, text, html });
    return { delivered: true, messageId: info.messageId };
  } catch (err) {
    console.error('Email send error:', err.message);
    return { delivered: false, error: err.message };
  }
};

export const sendOrderConfirmationEmail = async (order) => {
  const itemsHtml = order.items
    .map(
      (i) =>
        `<li>${i.name} (${i.tamilName || ''}) ${i.size ? `[${i.size}]` : ''} × ${i.quantity} — ₹${
          i.unitPrice * i.quantity
        }</li>`
    )
    .join('');

  return sendEmail({
    to: order.customerDetails.email,
    subject: `Order Placed: ${order.orderId} | ARUVAPETTI`,
    text: `Thank you for ordering from ARUVAPETTI. Order ID: ${order.orderId}. Grand Total: ₹${order.totalAmount}.`,
    html: `
      <div style="font-family: sans-serif; color: #1B3B2B; max-width: 600px;">
        <h2>Vanakkam ${order.customerDetails.fullName}!</h2>
        <p>Your order has been recorded with <strong>ARUVAPETTI</strong>.</p>
        <p><strong>Order ID:</strong> ${order.orderId}</p>
        <p><strong>Payment Method:</strong> ${order.paymentMethod} (${order.paymentStatus})</p>
        <ul>${itemsHtml}</ul>
        <p><strong>Subtotal:</strong> ₹${order.subtotal}</p>
        <p><strong>Delivery:</strong> ₹${order.deliveryCharge}</p>
        <p><strong>Grand Total:</strong> ₹${order.totalAmount}</p>
        <p>Traditional Craftsmanship. Modern Shopping.</p>
      </div>
    `,
  });
};

export const sendAdminAlertEmail = async ({ subject, message }) => {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@aruvapetti.com';
  return sendEmail({
    to: adminEmail,
    subject: `[ARUVAPETTI Admin Alert] ${subject}`,
    text: message,
    html: `<p>${message}</p>`,
  });
};
