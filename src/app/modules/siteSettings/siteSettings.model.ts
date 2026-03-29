import mongoose, { Document, Schema } from 'mongoose';
import { ISiteSettings } from './siteSettings.interface';

export interface ISiteSettingsDocument extends ISiteSettings, Document {}

const siteSettingsSchema = new Schema<ISiteSettingsDocument>(
  {
    mobile:  { type: String, required: true, trim: true },
    office:  { type: String, required: true, trim: true },
    email:   { type: String, required: true, trim: true, lowercase: true },
    address: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export const SiteSettingsModel = mongoose.model<ISiteSettingsDocument>(
  'SiteSettings',
  siteSettingsSchema
);
