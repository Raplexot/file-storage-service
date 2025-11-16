import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { loginRequest, registerRequest, meRequest } from '@/lib/api/auth';
import Cookies from 'js-cookie';

interface User {
  id: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await loginRequest(email, password);
          const { accessToken, user } = response.data;
          
          console.log('Login successful, setting token:', accessToken);
          
          Cookies.set('token', accessToken, { expires: 7, sameSite: 'strict' });
          
          console.log('Token set in cookie:', Cookies.get('token'));
          
          set({ token: accessToken, user, isLoading: false, error: null });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Login failed';
          set({ 
            error: errorMessage, 
            isLoading: false,
            token: null,
            user: null 
          });
          throw error;
        }
      },

      register: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await registerRequest(email, password);
          const { accessToken, user } = response.data;
          
          Cookies.set('token', accessToken, { expires: 7, sameSite: 'strict' });
          
          set({ token: accessToken, user, isLoading: false, error: null });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Registration failed';
          set({ 
            error: errorMessage, 
            isLoading: false,
            token: null,
            user: null 
          });
          throw error;
        }
      },

      logout: () => {
        Cookies.remove('token');
        set({ user: null, token: null, error: null });
        
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      },

      checkAuth: async () => {
        const token = Cookies.get('token');
        
        if (!token) {
          set({ user: null, token: null });
          return;
        }

        if (get().token === token && get().user) {
          return;
        }

        try {
          const response = await meRequest();
          set({ user: response.data, token });
        } catch (error) {
          Cookies.remove('token');
          set({ user: null, token: null, error: null });
        }
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        token: state.token,
        user: state.user 
      }),
    }
  )
);