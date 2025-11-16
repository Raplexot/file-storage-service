import { renderHook, act } from '@testing-library/react';
import { useAuthStore } from '../auth.store';
import * as api from '@/lib/api/auth';
import Cookies from 'js-cookie';

jest.mock('@/lib/api/auth');
jest.mock('js-cookie');

describe('Auth Store', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      token: null,
      isLoading: false,
      error: null,
    });
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should login successfully', async () => {
      const mockResponse = {
        data: {
          accessToken: 'test-token',
          user: { id: '1', email: 'test@example.com' },
        },
      };

      (api.loginRequest as jest.Mock).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.login('test@example.com', 'password');
      });

      expect(result.current.user).toEqual(mockResponse.data.user);
      expect(result.current.token).toBe('test-token');
      expect(Cookies.set).toHaveBeenCalledWith('token', 'test-token', expect.any(Object));
    });

    it('should handle login error', async () => {
      (api.loginRequest as jest.Mock).mockRejectedValue({
        response: { data: { message: 'Invalid credentials' } },
      });

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        try {
          await result.current.login('test@example.com', 'wrong');
        } catch (error) {
          // Expected to throw
        }
      });

      expect(result.current.error).toBe('Invalid credentials');
      expect(result.current.user).toBeNull();
    });
  });

  describe('register', () => {
    it('should register successfully', async () => {
      const mockResponse = {
        data: {
          accessToken: 'test-token',
          user: { id: '1', email: 'new@example.com' },
        },
      };

      (api.registerRequest as jest.Mock).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.register('new@example.com', 'password');
      });

      expect(result.current.user).toEqual(mockResponse.data.user);
      expect(result.current.token).toBe('test-token');
    });
  });

  describe('logout', () => {
    it('should clear user data on logout', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        useAuthStore.setState({
          user: { id: '1', email: 'test@example.com' },
          token: 'test-token',
        });
      });

      act(() => {
        result.current.logout();
      });

      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
      expect(Cookies.remove).toHaveBeenCalledWith('token');
    });
  });
});