import mongoose, { Document, Schema } from 'mongoose';
import { IListingAlert } from './listingAlert.interface';

export interface IListingAlertDocument extends IListingAlert, Document {}

const listingAlertSchema = new Schema<IListingAlertDocument>(
  {
    city:   { type: String, required: true, trim: true },
    email:  { type: String, required: true, trim: true, lowercase: true },
    status: { type: String, enum: ['new', 'read'], default: 'new' },
    type:   { type: String, enum: ['new-listing', 'price-drop', 'open-house'], default: 'new-listing' },
  },
  { timestamps: true }
);

export const ListingAlertModel = mongoose.model<IListingAlertDocument>(
  'ListingAlert',
  listingAlertSchema
);
