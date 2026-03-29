import mongoose, { Document, Schema } from 'mongoose';
import { IContactMessage } from './contactMessage.interface';

export interface IContactMessageDocument extends IContactMessage, Document {}

const contactMessageSchema = new Schema<IContactMessageDocument>(
  {
    name:    { type: String, required: true, trim: true },
    phone:   { type: String, trim: true },
    email:   { type: String, required: true, trim: true, lowercase: true },
    message: { type: String, required: true, trim: true },
    status:  { type: String, enum: ['new', 'read'], default: 'new' },
  },
  { timestamps: true }
);

export const ContactMessageModel = mongoose.model<IContactMessageDocument>('ContactMessage', contactMessageSchema);
