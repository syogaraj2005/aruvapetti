import mongoose from 'mongoose';

const wholesaleEnquirySchema = new mongoose.Schema(
  {
    enquiryId: {
      type: String,
      required: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    customerName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    businessName: { type: String, trim: true, default: '' },
    requiredProduct: {
      type: String,
      required: true,
      trim: true,
    },
    requiredQuantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
    },
    location: { type: String, required: true, trim: true },
    additionalMessage: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Quoted', 'Closed'],
      default: 'New',
    },
    adminNotes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

const WholesaleEnquiry = mongoose.model('WholesaleEnquiry', wholesaleEnquirySchema);
export default WholesaleEnquiry;
