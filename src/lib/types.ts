export const CATEGORIES = ['Electronics', 'Fashion', 'Home', 'Beauty', 'Books', 'Grocery'] as const;
export const CITIES = ['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata', 'Bhubaneswar'] as const;
export const CHANNELS = ['Website', 'App', 'Marketplace'] as const;
export const STATUSES = ['Delivered', 'Shipped', 'Cancelled', 'Returned'] as const;

export type Category = (typeof CATEGORIES)[number];
export type City = (typeof CITIES)[number];
export type Channel = (typeof CHANNELS)[number];
export type Status = (typeof STATUSES)[number];

export interface Order {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  customer: string;
  city: City;
  category: Category;
  channel: Channel;
  quantity: number;
  /** price of one unit, in rupees */
  unitPrice: number;
  status: Status;
}
