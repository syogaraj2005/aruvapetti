import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Address from '../models/Address.js';
import { sendEmail } from '../services/emailService.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  mobile: user.mobile,
  role: user.role,
  preferredLanguage: user.preferredLanguage || 'en',
  createdAt: user.createdAt,
});

export const register = async (req, res, next) => {
  try {
    const { name, email, mobile, password, preferredLanguage } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email is already registered.' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      mobile: mobile || '',
      password,
      role: 'customer',
      preferredLanguage: preferredLanguage === 'ta' ? 'ta' : 'en',
    });

    const token = signToken(user._id);
    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated.' });
    }

    const token = signToken(user._id);
    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const [user, addresses] = await Promise.all([
      User.findById(req.user._id),
      Address.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 }),
    ]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.json({ success: true, user: formatUser(user), addresses });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, mobile, preferredLanguage } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (name) user.name = name;
    if (mobile !== undefined) user.mobile = mobile;
    if (preferredLanguage && ['en', 'ta'].includes(preferredLanguage)) {
      user.preferredLanguage = preferredLanguage;
    }

    await user.save();
    res.json({ success: true, message: 'Profile updated.', user: formatUser(user) });
  } catch (error) {
    next(error);
  }
};

export const addAddress = async (req, res, next) => {
  try {
    const payload = { ...req.body, user: req.user._id };
    if (payload.isDefault) {
      await Address.updateMany({ user: req.user._id }, { isDefault: false });
    }
    const address = await Address.create(payload);
    res.status(201).json({ success: true, address });
  } catch (error) {
    next(error);
  }
};

export const deleteAddress = async (req, res, next) => {
  try {
    const deleted = await Address.findOneAndDelete({
      _id: req.params.addressId,
      user: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Address not found.' });
    }
    res.json({ success: true, message: 'Address removed.' });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.json({
        success: true,
        message: 'If an account matches that email, a password reset link has been sent.',
      });
    }

    const resetToken = crypto.randomBytes(24).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;
    await user.save({ validateBeforeSave: false });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

    await sendEmail({
      to: user.email,
      subject: 'Password Reset | ARUVAPETTI',
      text: `Reset your ARUVAPETTI password (valid 15 minutes): ${resetUrl}`,
      html: `<p>Reset your ARUVAPETTI password:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
    });

    res.json({
      success: true,
      message: 'If an account matches that email, a password reset link has been sent.',
      ...(process.env.NODE_ENV === 'development' ? { devResetToken: resetToken } : {}),
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const rawToken = req.params.token || req.body.token;
    if (!rawToken) {
      return res.status(400).json({ success: false, message: 'Reset token is required.' });
    }

    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Password reset token is invalid or expired.',
      });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    const token = signToken(user._id);
    res.json({
      success: true,
      message: 'Password reset successful.',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};
