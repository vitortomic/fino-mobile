import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  OnlyFansAccount,
  Platform,
  Earning,
  AggregatedEarnings,
  PlatformLoginRequest
} from '../types';

// Change this to your actual API URL
const API_URL = 'http://localhost:4000'; // For iOS simulator
// const API_URL = 'http://10.0.2.2:4000'; // For Android emulator

// Export API_URL for use in other components
export const WEB_CLIENT_URL = API_URL;

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.api.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Add response interceptor to handle auth errors
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401 || error.response?.status === 403) {
          // Token expired or invalid
          await AsyncStorage.multiRemove(['token', 'user']);
          // Navigate to login (handled by app)
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth
  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>('/api/auth/login', data);
    return response.data;
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>('/api/auth/register', data);
    return response.data;
  }

  async getProfile() {
    const response = await this.api.get('/api/auth/profile');
    return response.data;
  }

  // OnlyFans
  async getOnlyFansAccounts(): Promise<{ accounts: OnlyFansAccount[] }> {
    const response = await this.api.get('/api/onlyfans/accounts');
    return response.data;
  }

  async addOnlyFansAccount(accountId: string) {
    const response = await this.api.post('/api/onlyfans/accounts', {
      onlyfans_account_id: accountId,
    });
    return response.data;
  }

  async syncOnlyFansEarnings(accountId: string) {
    const response = await this.api.post(
      `/api/onlyfans/accounts/${accountId}/sync-earnings`
    );
    return response.data;
  }

  async syncOnlyFansTransactions(accountId: string) {
    const response = await this.api.post(
      `/api/onlyfans/accounts/${accountId}/sync-transactions`
    );
    return response.data;
  }

  // Platforms
  async getConnectedPlatforms(): Promise<{ platforms: Platform[] }> {
    const response = await this.api.get('/api/platforms/connected');
    return response.data;
  }

  async startPlatformLogin(data: { platform: string; loginUrl: string }) {
    const response = await this.api.post('/api/platforms/login/start', data);
    return response.data;
  }

  async completePlatformLogin(data: PlatformLoginRequest) {
    const response = await this.api.post('/api/platforms/login/complete', data);
    return response.data;
  }

  async manualScrape(platform: string) {
    const response = await this.api.post('/api/platforms/scrape/manual', {
      platform,
    });
    return response.data;
  }

  async disconnectPlatform(platform: string) {
    const response = await this.api.delete(`/api/platforms/${platform}`);
    return response.data;
  }

  // Earnings
  async getAllEarnings(limit = 100, offset = 0): Promise<{ earnings: Earning[] }> {
    const response = await this.api.get(
      `/api/earnings?limit=${limit}&offset=${offset}`
    );
    return response.data;
  }

  async getEarningsBySource(
    source: string,
    limit = 100
  ): Promise<{ earnings: Earning[] }> {
    const response = await this.api.get(
      `/api/earnings/source/${source}?limit=${limit}`
    );
    return response.data;
  }

  async getAggregatedEarnings(): Promise<AggregatedEarnings> {
    const response = await this.api.get('/api/earnings/aggregated');
    return response.data;
  }

  async getEarningsByDateRange(
    startDate: string,
    endDate: string
  ): Promise<{ earnings: Earning[] }> {
    const response = await this.api.get(
      `/api/earnings/date-range?startDate=${startDate}&endDate=${endDate}`
    );
    return response.data;
  }
}

export default new ApiService();
