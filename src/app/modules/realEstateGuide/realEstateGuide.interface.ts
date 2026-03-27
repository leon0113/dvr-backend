export interface IRealEstateGuide {
  name: string;
  email: string;
  phone: string;
  selectedReports: string[];
  role: 'Buyer' | 'Seller' | 'Renter' | 'Investor';
  status: 'new' | 'read';
}
