import { PropertyInquiryModel } from './propertyInquiry.model';
import { IPropertyInquiry } from './propertyInquiry.interface';

const create = async (data: Omit<IPropertyInquiry, 'status'>) => {
  return await PropertyInquiryModel.create(data);
};

const getAll = async () => {
  return await PropertyInquiryModel.find({}).sort({ createdAt: -1 });
};

const markAsRead = async (id: string) => {
  return await PropertyInquiryModel.findByIdAndUpdate(id, { status: 'read' }, { new: true });
};

const deleteOne = async (id: string) => {
  return await PropertyInquiryModel.findByIdAndDelete(id);
};

export const propertyInquiryService = { create, getAll, markAsRead, deleteOne };
