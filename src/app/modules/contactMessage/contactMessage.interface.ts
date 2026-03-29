export interface IContactMessage {
  name: string;
  phone?: string;
  email: string;
  message: string;
  status: 'new' | 'read';
}
