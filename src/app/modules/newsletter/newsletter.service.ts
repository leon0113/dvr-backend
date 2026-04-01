import { NewsletterModel } from './newsletter.model';
import { sendNewsletterSignupNotification } from '../../../helpers/siteFormNotifiers';

const subscribe = async (email: string) => {
  const existing = await NewsletterModel.findOne({ email });
  if (existing) return existing;
  const doc = await NewsletterModel.create({ email });
  void sendNewsletterSignupNotification(doc.email);
  return doc;
};

const getAll = async () => {
  return await NewsletterModel.find({}).sort({ createdAt: -1 });
};

const markAsRead = async (id: string) => {
  return await NewsletterModel.findByIdAndUpdate(id, { status: 'read' }, { new: true });
};

const deleteOne = async (id: string) => {
  return await NewsletterModel.findByIdAndDelete(id);
};

export const newsletterService = { subscribe, getAll, markAsRead, deleteOne };
