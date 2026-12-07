import ContactMessage from '../models/ContactMessage.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import { sendAdminAlertEmail } from '../services/emailService.js';

export const createContactMessage = async (req, res, next) => {
  try {
    const { name, email, mobile, subject, message } = req.body;
    const contactMessage = await ContactMessage.create({
      name,
      email,
      mobile: mobile || '',
      subject: subject || 'General Enquiry',
      message,
    });

    sendAdminAlertEmail({
      subject: `Contact Message from ${name}`,
      message: `${name} (${email}, ${mobile || 'N/A'}): ${message}`,
    }).catch(() => {});

    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out. Our team will get back to you soon.',
      contactMessage,
    });
  } catch (error) {
    next(error);
  }
};

export const getWebsiteSettings = async (req, res, next) => {
  try {
    let settings = await WebsiteSettings.findOne({ key: 'main' });
    if (!settings) {
      settings = await WebsiteSettings.create({ key: 'main' });
    }
    res.json({ success: true, settings });
  } catch (error) {
    next(error);
  }
};
