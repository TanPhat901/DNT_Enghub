import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { getSecureItem } from '@/src/core/storage/secureStorage';

// Lấy IP từ file .env nếu có. 
// Nếu chạy trên Web hoặc iOS dùng localhost, nếu chạy trên Máy ảo Android dùng 10.0.2.2.
const defaultHost = Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080';

// Tự động phân giải IP LAN nếu đang chạy trong Expo Go
let dynamicIpUrl = '';
if (__DEV__ && Constants.expoConfig?.hostUri) {
  const hostIp = Constants.expoConfig.hostUri.split(':')[0];
  dynamicIpUrl = `http://${hostIp}:8080/enghub`;
}

export const API_BASE_URL = dynamicIpUrl || process.env.EXPO_PUBLIC_API_URL || `${defaultHost}/enghub`;
export const TOKEN_KEY = 'enghub_jwt_token';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Retry logic cho các lỗi mạng và timeout
const MAX_RETRIES = 2;
const RETRY_DELAY = 1000; // 1 giây

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    // Chỉ retry cho lỗi mạng (không có response) hoặc timeout
    const isRetryable =
      !error.response && (error.code === 'ECONNABORTED' || error.message?.includes('timeout') || error.message?.includes('Network Error'));

    if (!isRetryable || !config || (config.__retryCount || 0) >= MAX_RETRIES) {
      return Promise.reject(error);
    }

    config.__retryCount = (config.__retryCount || 0) + 1;
    const delay = RETRY_DELAY * Math.pow(2, config.__retryCount - 1);
    console.warn(`[API Retry] Lần ${config.__retryCount}/${MAX_RETRIES} sau ${delay}ms - ${config.baseURL}${config.url}`);
    
    await new Promise((resolve) => setTimeout(resolve, delay));
    return apiClient(config);
  }
);

// Interceptor: Tự động đính kèm token vào mỗi request
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await getSecureItem(TOKEN_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Lỗi khi lấy token từ storage:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor: Bắt lỗi Response (ví dụ: Token hết hạn 401)
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      // Xử lý logic khi token hết hạn ở đây (đăng xuất tự động)
      console.warn('Unauthorized! Cần đăng nhập lại.');
      // Dùng require để tránh lỗi vòng lặp import (Circular Dependency)
      const { useAuthStore } = require('@/src/features/auth/store');
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export default apiClient;
