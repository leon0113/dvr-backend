import mongoose, { Document, Schema } from 'mongoose';
import { IPropertyInquiry } from './propertyInquiry.interface';

export interface IPropertyInquiryDocument extends IPropertyInquiry, Document {}

const propertyInquirySchema = new Schema<IPropertyInquiryDocument>(
  {
    name:            { type: String, required: true, trim: true },
    phone:           { type: String, trim: true },
    email:           { type: String, required: true, trim: true, lowercase: true },
    message:         { type: String, required: true, trim: true },
    listingKey:      { type: String, required: true, trim: true },
    propertyAddress: { type: String, required: true, trim: true },
    mlsNumber:       { type: String, trim: true },
    status:          { type: String, enum: ['new', 'read'], default: 'new' },
  },
  { timestamps: true }
);

export const PropertyInquiryModel = mongoose.model<IPropertyInquiryDocument>(
  'PropertyInquiry',
  propertyInquirySchema
);
