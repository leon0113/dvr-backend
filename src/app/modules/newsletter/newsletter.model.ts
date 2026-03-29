import mongoose, { Document, Schema } from 'mongoose';
import { INewsletter } from './newsletter.interface';

export interface INewsletterDocument extends INewsletter, Document {}

const newsletterSchema = new Schema<INewsletterDocument>(
  {
    email:  { type: String, required: true, trim: true, lowercase: true, unique: true },
    status: { type: String, enum: ['new', 'read'], default: 'new' },
  },
  { timestamps: true }
);

export const NewsletterModel = mongoose.model<INewsletterDocument>('Newsletter', newsletterSchema);
