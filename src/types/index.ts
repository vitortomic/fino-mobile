export interface User {
  id: number;
  email: string;
  username: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface OnlyFansAccount {
  id: number;
  onlyfans_account_id: string;
  is_active: boolean;
  created_at: string;
}

export interface Platform {
  platform: string;
  is_active: boolean;
  last_scraped_at?: string;
  created_at: string;
}

export interface Earning {
  id: number;
  source: string;
  amount: number;
  currency: string;
  earnings_date: string;
  description?: string;
  scraped_at: string;
}

export interface AggregatedEarnings {
  total_earnings: number;
  by_source: {
    source: string;
    total_amount: string;
    currency: string;
    transaction_count: number;
    earliest_date: string;
    latest_date: string;
  }[];
}

export interface PlatformLoginRequest {
  platform: string;
  loginUrl: string;
  dashboardUrl: string;
  selectors?: {
    earningsContainer?: string;
    earningsAmount?: string;
    earningsDate?: string;
    earningsDescription?: string;
  };
}
