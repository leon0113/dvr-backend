export interface IPropertyInquiry {
  name: string;
  phone?: string;
  email: string;
  message: string;
  listingKey: string;
  propertyAddress: string;
  mlsNumber?: string;
  status: 'new' | 'read';
}
