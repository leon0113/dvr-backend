import { NewsletterModel } from './newsletter.model';

const subscribe = async (email: string) => {
  const existing = await NewsletterModel.findOne({ email });
  if (existing) return existing;
  return await NewsletterModel.create({ email });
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
