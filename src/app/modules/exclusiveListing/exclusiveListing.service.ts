import { ExclusiveListingModel } from './exclusiveListing.model';
import { IExclusiveListing } from './exclusiveListing.interface';

const createRequest = async (data: Omit<IExclusiveListing, 'status'>) => {
  return await ExclusiveListingModel.create(data);
};

const getAllRequests = async () => {
  return await ExclusiveListingModel.find({}).sort({ createdAt: -1 });
};

const markAsRead = async (id: string) => {
  return await ExclusiveListingModel.findByIdAndUpdate(
    id,
    { status: 'read' },
    { new: true }
  );
};

const deleteRequest = async (id: string) => {
  return await ExclusiveListingModel.findByIdAndDelete(id);
};

export const exclusiveListingService = {
  createRequest,
  getAllRequests,
  markAsRead,
  deleteRequest,
};
