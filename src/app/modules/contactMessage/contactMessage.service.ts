import { ContactMessageModel } from './contactMessage.model';

const create = async (data: { name: string; phone?: string; email: string; message: string }) => {
  return await ContactMessageModel.create(data);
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
