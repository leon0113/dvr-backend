import { ContactMessageModel } from './contactMessage.model';
import { sendNewContactNotification } from '../../../helpers/siteFormNotifiers';

const create = async (data: { name: string; phone?: string; email: string; message: string }) => {
  const doc = await ContactMessageModel.create(data);
  void sendNewContactNotification({
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    message: doc.message,
  });
  return doc;
};

const getAll = async () => {
  return await ContactMessageModel.find({}).sort({ createdAt: -1 });
};

const markAsRead = async (id: string) => {
  return await ContactMessageModel.findByIdAndUpdate(id, { status: 'read' }, { new: true });
};

const deleteOne = async (id: string) => {
  return await ContactMessageModel.findByIdAndDelete(id);
};

export const contactMessageService = { create, getAll, markAsRead, deleteOne };
