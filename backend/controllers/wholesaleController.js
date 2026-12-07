import WholesaleEnquiry from '../models/WholesaleEnquiry.js';
import { generateWholesaleId } from '../utils/generateIds.js';
import { sendEmail, sendAdminAlertEmail } from '../services/emailService.js';

export const createWholesaleEnquiry = async (req, res, next) => {
  try {
    const {
      customerName,
      mobile,
      email,
      businessName,
      requiredProduct,
      requiredQuantity,
      location,
      additionalMessage,
    } = req.body;

    const enquiryId = generateWholesaleId();

    const enquiry = await WholesaleEnquiry.create({
      enquiryId,
      user: req.user ? req.user._id : null,
      customerName,
      mobile,
      email,
      businessName: businessName || '',
      requiredProduct,
      requiredQuantity: Number(requiredQuantity),
      location,
      additionalMessage: additionalMessage || '',
    });

    sendEmail({
      to: email,
      subject: `Wholesale Enquiry Received (${enquiryId}) | ARUVAPETTI`,
      text: `Thank you ${customerName}. We received your bulk enquiry (${enquiryId}) for ${requiredProduct} (${requiredQuantity} units).`,
      html: `<p>Dear ${customerName},</p><p>Your wholesale enquiry <strong>${enquiryId}</strong> for <strong>${requiredProduct}</strong> (Qty: ${requiredQuantity}) has been logged.</p>`,
    }).catch(() => {});

    sendAdminAlertEmail({
      subject: `New Wholesale Enquiry ${enquiryId}`,
      message: `Bulk enquiry from ${customerName} (${businessName || 'Direct'}, ${mobile}) for ${requiredQuantity} × ${requiredProduct} in ${location}.`,
    }).catch(() => {});

    res.status(201).json({
      success: true,
      message: 'Wholesale enquiry submitted! Our team will contact you shortly.',
      enquiry,
    });
  } catch (error) {
    next(error);
  }
};
