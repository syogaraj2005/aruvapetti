import mongoose from 'mongoose';

const websiteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    businessName: { type: String, default: 'ARUVAPETTI' },
    tamilBusinessName: { type: String, default: 'அருவாப்பெட்டி' },
    tagline: { type: String, default: 'Traditional Craftsmanship. Modern Shopping.' },
    tamilTagline: { type: String, default: 'பாரம்பரிய கைத்திறன். நவீன வணிகம்.' },
    logoUrl: { type: String, default: '' },
    phone: { type: String, default: '+91 98765 43210' },
    whatsappNumber: { type: String, default: '919876543210' },
    email: { type: String, default: 'contact@aruvapetti.com' },
    address: {
      type: String,
      default: 'Traditional Craft Unit, Pollachi Main Road, Coimbatore District, Tamil Nadu 642001',
    },
    tamilAddress: {
      type: String,
      default: 'பாரம்பரிய தயாரிப்பு கூடம், பொள்ளாச்சி சாலை, கோயம்புத்தூர் மாவட்டம், தமிழ்நாடு 642001',
    },
    deliveryCharge: { type: Number, default: 120 },
    freeDeliveryThreshold: { type: Number, default: 2500 },
    socialLinks: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

const WebsiteSettings = mongoose.model('WebsiteSettings', websiteSettingsSchema);
export default WebsiteSettings;
