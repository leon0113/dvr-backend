import { RealEstateGuideModel } from './realEstateGuide.model';
import { IRealEstateGuide } from './realEstateGuide.interface';

const createRequest = async (data: Omit<IRealEstateGuide, 'status'>) => {
  return await RealEstateGuideModel.create(data);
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
