export type AlertType = 'new-listing' | 'price-drop' | 'open-house';

export interface IListingAlert {
  city: string;
  email: string;
  status: 'new' | 'read';
  type: AlertType;
}
