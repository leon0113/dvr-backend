export interface IExclusiveListing {
  name: string;
  phone: string;
  email: string;
  bestTimeToContact: 'morning' | 'afternoon' | 'evening' | 'anytime';
  currentlyOwnOrRent: 'currently-rent' | 'currently-own';
  lookingToPurchase: string;
  minPurchasePrice: string;
  maxPurchasePrice: string;
  workingWithAgent: 'yes' | 'no';
  role: 'Buyer' | 'Seller' | 'Renter' | 'Investor';
  specialRequirements?: string;
  status: 'new' | 'read';
}
