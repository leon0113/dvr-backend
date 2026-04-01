import { ExclusiveListingModel } from './exclusiveListing.model';
import { IExclusiveListing } from './exclusiveListing.interface';
import { sendExclusiveListingNotification } from '../../../helpers/siteFormNotifiers';

const createRequest = async (data: Omit<IExclusiveListing, 'status'>) => {
  const doc = await ExclusiveListingModel.create(data);
  void sendExclusiveListingNotification({
    name: doc.name,
    phone: doc.phone,
    email: doc.email,
    bestTimeToContact: doc.bestTimeToContact,
    currentlyOwnOrRent: doc.currentlyOwnOrRent,
    lookingToPurchase: doc.lookingToPurchase,
    minPurchasePrice: doc.minPurchasePrice,
    maxPurchasePrice: doc.maxPurchasePrice,
    workingWithAgent: doc.workingWithAgent,
    role: doc.role,
    specialRequirements: doc.specialRequirements || '',
  });
  return doc;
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
