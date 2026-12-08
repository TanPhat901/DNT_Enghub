import { create } from 'zustand';
import { TOKEN_KEY } from '@/src/core/api/apiClient';
import {
  deleteSecureItem,
  getSecureItem,
  setSecureItem,
} from '@/src/core/storage/secureStorage';
import { getMyInfo } from './api';

const USER_KEY = 'enghub_user_data';

export interface User {
  id: number;
  email: string;
  fullName: string | null;
  phone?: string | null;
  avatarUrl: string | null;
  roles?: { name: string }[];
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  setAuth: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
  restoreAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  isLoading: true, // Khi app vừa mở lên sẽ ở trạng thái loading để check token

  setAuth: async (token: string, user: User) => {
    await setSecureItem(TOKEN_KEY, token);
    await setSecureItem(USER_KEY, JSON.stringify(user));
    set({ token, user, isAuthenticated: true, isLoading: false });
  },

  logout: async () => {
    await deleteSecureItem(TOKEN_KEY);
    await deleteSecureItem(USER_KEY);
    set({ token: null, user: null, isAuthenticated: false, isLoading: false });
  },

  restoreAuth: async () => {
    try {
      const token = await getSecureItem(TOKEN_KEY);
      const userStr = await getSecureItem(USER_KEY);
      let user = userStr ? JSON.parse(userStr) : null;

      if (token) {
        try {
          // Lấy thông tin user mới nhất
          const latestUser = await getMyInfo();
          user = latestUser;
          await setSecureItem(USER_KEY, JSON.stringify(latestUser));
        } catch (apiError) {
          console.warn('Không thể cập nhật myInfo mới nhất, dùng cache', apiError);
        }
        
        set({ token, user, isAuthenticated: true, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (e) {
      console.error('Lỗi khi khôi phục auth:', e);
      set({ isLoading: false });
    }
  },
}));
