import mongoose, { Document, Schema } from 'mongoose';
import { ISiteSettings } from './siteSettings.interface';

export interface ISiteSettingsDocument extends ISiteSettings, Document {}

const siteSettingsSchema = new Schema<ISiteSettingsDocument>(
  {
    mobile:  { type: String, required: true, trim: true },
    office:  { type: String, required: true, trim: true },
    email:   { type: String, required: true, trim: true, lowercase: true },
    address: { type: String, required: true, trim: true },
    notificationEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: 'sk.leon667@gmail.com',
    },
    facebook:  { type: String, trim: true, default: '' },
    twitter:   { type: String, trim: true, default: '' },
    instagram: { type: String, trim: true, default: '' },
    youtube:   { type: String, trim: true, default: '' },
    linkedin:  { type: String, trim: true, default: '' },
    heroHeadline: {
      type: String,
      trim: true,
      default: 'Experience Luxury Living\nBeyond Expectations',
    },
    heroSubtext: {
      type: String,
      trim: true,
      default:
        'Step into exclusive properties that combine timeless design, modern comfort, and the finest neighborhood amenities.',
    },
  },
  { timestamps: true }
);

export const SiteSettingsModel = mongoose.model<ISiteSettingsDocument>(
  'SiteSettings',
  siteSettingsSchema
);
