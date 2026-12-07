import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    label: { type: String, trim: true, default: 'Home' },
    fullName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    houseNumber: { type: String, required: true, trim: true },
    street: { type: String, required: true, trim: true },
    villageTown: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true, default: 'Tamil Nadu' },
    pincode: { type: String, required: true, trim: true },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Address = mongoose.model('Address', addressSchema);
export default Address;
