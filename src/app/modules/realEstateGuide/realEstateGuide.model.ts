import mongoose, { Document, Schema } from 'mongoose';
import { IRealEstateGuide } from './realEstateGuide.interface';

export interface IRealEstateGuideDocument extends IRealEstateGuide, Document {}

const realEstateGuideSchema = new Schema<IRealEstateGuideDocument>(
  {
    name:            { type: String, required: true, trim: true },
    email:           { type: String, required: true, trim: true, lowercase: true },
    phone:           { type: String, required: true, trim: true },
    selectedReports: { type: [String], default: [] },
    role:            { type: String, enum: ['Buyer', 'Seller', 'Renter', 'Investor'], required: true },
    status:          { type: String, enum: ['new', 'read'], default: 'new' },
  },
  { timestamps: true }
);

export const RealEstateGuideModel = mongoose.model<IRealEstateGuideDocument>(
  'RealEstateGuide',
  realEstateGuideSchema
);
