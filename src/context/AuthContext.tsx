import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  apiClient,
  ApiError,
  AuthApiUser,
  clearCardEditTokens,
  clearCardUnlockTokens,
  getStoredJwt,
  setStoredJwt,
} from '../services/apiClient';
import { AuthProviderType, AuthResult, RegisterPayload, UserAccount } from '../types/auth';

const LEGACY_LOCAL_USERS_KEY = 'cuoi_online_users_v1';
const SESSION_STORAGE_KEY = 'cuoi_online_session_v1';

function loadSessionUser(): AuthApiUser | null {
  if (!getStoredJwt()) {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    return null;
  }
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as AuthApiUser;
    if (
      saved &&
      (saved.id === 'user-demo-01' || saved.email?.toLowerCase() === 'demo@cuoionline.vn')
    ) {
      return null;
    }
    return saved;
  } catch {
    return null;
  }
}

interface AuthContextValue {
  user: AuthApiUser | null;
  isAuthenticated: boolean;
  login: (identifier: string, password: string) => Promise<AuthResult>;
  register: (payload: RegisterPayload) => Promise<AuthResult>;
  loginWithGoogleCredential: (credential: string) => Promise<AuthResult>;
  loginWithProvider: (provider: Exclude<AuthProviderType, 'email'>) => Promise<UserAccount>;
  logout: () => void;
  updateProfile: (
    patch: Partial<Pick<UserAccount, 'fullName' | 'phone'>>
  ) => Promise<{ ok: boolean; error?: string }>;
  setUserPlanTier: (tier: 'free' | 'vip', vipActivatedAt?: string | null) => void;
  refreshUser: () => Promise<AuthApiUser | null>;
}

const globalAuthCtxHolder = globalThis as {
  __THIEP2T_AUTH_CTX__?: React.Context<AuthContextValue | undefined>;
};
const AuthContext =
  globalAuthCtxHolder.__THIEP2T_AUTH_CTX__ ||
  (globalAuthCtxHolder.__THIEP2T_AUTH_CTX__ = createContext<AuthContextValue | undefined>(undefined));

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthApiUser | null>(() => loadSessionUser());
  const sessionVersionRef = useRef(0);

  // Wipe any legacy insecure localStorage password records from prior versions & hydrate JWT session
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_LOCAL_USERS_KEY);
    } catch {
      // Ignore storage errors
    }

    const token = getStoredJwt();
    if (!token) {
      setUser(null);
      return;
    }

    let active = true;
    const reqVersion = sessionVersionRef.current;
    apiClient
      .getMe()
      .then((res) => {
        if (active && sessionVersionRef.current === reqVersion && getStoredJwt() === token && res.user) {
          setUser(res.user);
        }
      })
      .catch((err) => {
        if (
          err instanceof ApiError &&
          err.status === 401 &&
          sessionVersionRef.current === reqVersion &&
          getStoredJwt() === token
        ) {
          setStoredJwt(null);
          if (active) setUser(null);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      if (user && getStoredJwt()) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [user]);

  const login = useCallback(async (identifier: string, password: string): Promise<AuthResult> => {
    const normalized = identifier.trim().toLowerCase();
    if (!normalized || !password) {
      return { ok: false, error: 'Vui lòng nhập đầy đủ Email/Số điện thoại và mật khẩu.' };
    }

    const reqVersion = ++sessionVersionRef.current;
    try {
      const res = await apiClient.login(identifier, password);
      if (sessionVersionRef.current !== reqVersion) {
        return { ok: false, error: 'Phiên đăng nhập đã thay đổi. Vui lòng thử lại.' };
      }
      setStoredJwt(res.token);
      setUser(res.user);
      return { ok: true };
    } catch (err) {
      if (err instanceof ApiError) {
        return { ok: false, error: err.message };
      }
      return {
        ok: false,
        error: 'Không thể kết nối máy chủ xác thực. Vui lòng thử lại sau.',
      };
    }
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<AuthResult> => {
    const fullName = payload.fullName.trim();
    const email = payload.email.trim().toLowerCase();

    if (!fullName) {
      return { ok: false, error: 'Vui lòng nhập họ và tên của bạn.' };
    }
    if (!email || !email.includes('@')) {
      return { ok: false, error: 'Địa chỉ Email chưa hợp lệ.' };
    }
    if (payload.password.length < 6) {
      return { ok: false, error: 'Mật khẩu cần tối thiểu 6 ký tự.' };
    }

    const reqVersion = ++sessionVersionRef.current;
    try {
      const res = await apiClient.register(payload);
      if (sessionVersionRef.current !== reqVersion) {
        return { ok: false, error: 'Phiên đăng nhập đã thay đổi. Vui lòng thử lại.' };
      }
      setStoredJwt(res.token);
      setUser(res.user);
      return { ok: true };
    } catch (err) {
      if (err instanceof ApiError) {
        return { ok: false, error: err.message };
      }
      return {
        ok: false,
        error: 'Không thể kết nối máy chủ đăng ký. Vui lòng thử lại sau.',
      };
    }
  }, []);

  const loginWithGoogleCredential = useCallback(async (credential: string): Promise<AuthResult> => {
    const reqVersion = ++sessionVersionRef.current;
    try {
      const res = await apiClient.googleLogin(credential);
      if (sessionVersionRef.current !== reqVersion) {
        return { ok: false, error: 'Phiên đăng nhập đã thay đổi. Vui lòng thử lại.' };
      }
      setStoredJwt(res.token);
      setUser(res.user);
      return { ok: true };
    } catch (err) {
      if (err instanceof ApiError) {
        return { ok: false, error: err.message };
      }
      return {
        ok: false,
        error: 'Không thể kết nối máy chủ xác thực Google. Vui lòng thử lại.',
      };
    }
  }, []);

  const loginWithProvider = useCallback(
    async (provider: Exclude<AuthProviderType, 'email'>): Promise<UserAccount> => {
      const reqVersion = ++sessionVersionRef.current;
      const res = await apiClient.oauthLogin(provider);
      if (sessionVersionRef.current !== reqVersion) {
        throw new Error('Phiên đăng nhập đã thay đổi. Vui lòng thử lại.');
      }
      setStoredJwt(res.token);
      setUser(res.user);
      return res.user;
    },
    []
  );

  const logout = useCallback(() => {
    sessionVersionRef.current += 1;
    setStoredJwt(null);
    clearCardEditTokens();
    clearCardUnlockTokens();
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      localStorage.removeItem('cuoi_online_draft_v2');
      localStorage.removeItem('cuoi_online_rsvps_v2');
      localStorage.removeItem('cuoi_online_wishes_v2');
      localStorage.removeItem('cuoi_online_cards_v2');
      localStorage.removeItem('cuoi_online_plan_v2');
    } catch {
      // Ignore storage errors
    }
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (
      patch: Partial<Pick<UserAccount, 'fullName' | 'phone'>>
    ): Promise<{ ok: boolean; error?: string }> => {
      const token = getStoredJwt();
      if (!token) {
        return { ok: false, error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' };
      }
      const reqVersion = sessionVersionRef.current;
      try {
        const res = await apiClient.updateProfile(patch);
        if (sessionVersionRef.current === reqVersion && getStoredJwt() === token && res.user) {
          setUser(res.user);
        }
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error:
            err instanceof ApiError
              ? err.message
              : 'Không thể cập nhật hồ sơ lúc này. Vui lòng thử lại.',
        };
      }
    },
    []
  );

  const setUserPlanTier = useCallback((tier: 'free' | 'vip', vipActivatedAt?: string | null) => {
    setUser((prev) => {
      if (!prev) return null;
      const nextActivated =
        tier === 'vip'
          ? vipActivatedAt ?? prev.vipActivatedAt ?? new Date().toISOString()
          : prev.vipActivatedAt ?? null;
      return { ...prev, planTier: tier, vipActivatedAt: nextActivated };
    });
  }, []);

  const refreshUser = useCallback(async (): Promise<AuthApiUser | null> => {
    const token = getStoredJwt();
    if (!token) return null;
    const reqVersion = sessionVersionRef.current;
    try {
      const res = await apiClient.getMe();
      if (sessionVersionRef.current === reqVersion && getStoredJwt() === token && res.user) {
        setUser(res.user);
        return res.user;
      }
    } catch {
      // Ignore network errors during refresh
    }
    return null;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        loginWithGoogleCredential,
        loginWithProvider,
        logout,
        updateProfile,
        setUserPlanTier,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
