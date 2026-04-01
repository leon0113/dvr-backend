import { ListingAlertModel } from './listingAlert.model';
import { sendListingAlertNotification } from '../../../helpers/siteFormNotifiers';

const createAlert = async (city: string, email: string, type: string) => {
  const doc = await ListingAlertModel.create({ city, email, type });
  void sendListingAlertNotification({
    city: doc.city,
    email: doc.email,
    type: doc.type,
  });
  return doc;
};

const getAllAlerts = async () => {
  return await ListingAlertModel.find({}).sort({ createdAt: -1 });
};

const markAsRead = async (id: string) => {
  return await ListingAlertModel.findByIdAndUpdate(
    id,
    { status: 'read' },
    { new: true }
  );
};

const deleteAlert = async (id: string) => {
  return await ListingAlertModel.findByIdAndDelete(id);
};

export const listingAlertService = {
  createAlert,
  getAllAlerts,
  markAsRead,
  deleteAlert,
};
