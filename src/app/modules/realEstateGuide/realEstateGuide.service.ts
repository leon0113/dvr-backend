import { RealEstateGuideModel } from './realEstateGuide.model';
import { IRealEstateGuide } from './realEstateGuide.interface';
import { sendRealEstateGuideNotification } from '../../../helpers/siteFormNotifiers';

const createRequest = async (data: Omit<IRealEstateGuide, 'status'>) => {
  const doc = await RealEstateGuideModel.create(data);
  void sendRealEstateGuideNotification({
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    selectedReports: doc.selectedReports || [],
    role: doc.role,
  });
  return doc;
};

const getAllRequests = async () => {
  return await RealEstateGuideModel.find({}).sort({ createdAt: -1 });
};

const markAsRead = async (id: string) => {
  return await RealEstateGuideModel.findByIdAndUpdate(
    id,
    { status: 'read' },
    { new: true }
  );
};

const deleteRequest = async (id: string) => {
  return await RealEstateGuideModel.findByIdAndDelete(id);
};

export const realEstateGuideService = {
  createRequest,
  getAllRequests,
  markAsRead,
  deleteRequest,
};
