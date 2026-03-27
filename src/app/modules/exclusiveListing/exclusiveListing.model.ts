import mongoose, { Document, Schema } from 'mongoose';
import { IExclusiveListing } from './exclusiveListing.interface';

export interface IExclusiveListingDocument extends IExclusiveListing, Document {}

const exclusiveListingSchema = new Schema<IExclusiveListingDocument>(
  {
    name:               { type: String, required: true, trim: true },
    phone:              { type: String, required: true, trim: true },
    email:              { type: String, required: true, trim: true, lowercase: true },
    bestTimeToContact:  { type: String, enum: ['morning', 'afternoon', 'evening', 'anytime'], required: true },
    currentlyOwnOrRent: { type: String, enum: ['currently-rent', 'currently-own'], required: true },
    lookingToPurchase:  { type: String, required: true },
    minPurchasePrice:   { type: String, required: true },
    maxPurchasePrice:   { type: String, required: true },
    workingWithAgent:   { type: String, enum: ['yes', 'no'], required: true },
    role:               { type: String, enum: ['Buyer', 'Seller', 'Renter', 'Investor'], required: true },
    specialRequirements:{ type: String, default: '' },
    status:             { type: String, enum: ['new', 'read'], default: 'new' },
  },
  { timestamps: true }
);

export const ExclusiveListingModel = mongoose.model<IExclusiveListingDocument>(
  'ExclusiveListing',
  exclusiveListingSchema
);
