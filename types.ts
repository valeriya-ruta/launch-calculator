export type Currency = 'USD' | 'EUR' | 'UAH';

export interface ExpenseItem {
  id: string;
  name: string;
  amount: number;
}

export interface Scenario {
  id: string;
  name: string;
  leads: number;
  buyRate: number;
  avgPrice: number;
  expenses: ExpenseItem[];
}

export interface Snapshot {
  id: string;
  name: string;
  createdAt: Date;
  scenarios: Scenario[];
}

// FIX: Added missing LaunchConfig and ProductType types used in Step1 and Step2 components.
export type ProductType = 'mini-course' | 'big-course';

export interface LaunchConfig {
  productType: ProductType;
  hasWaitlist: boolean;
  usesWebinar: boolean;
  productTiers: 1 | 2 | 3;
  currency: Currency;
}