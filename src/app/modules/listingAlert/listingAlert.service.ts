import { ListingAlertModel } from './listingAlert.model';

const createAlert = async (city: string, email: string, type: string) => {
  return await ListingAlertModel.create({ city, email, type });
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
