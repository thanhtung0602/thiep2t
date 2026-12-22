export type AuthProviderType = 'email' | 'google' | 'zalo';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  provider: AuthProviderType;
  avatarUrl?: string | null;
  vipActivatedAt?: string | null;
  purchasedTemplates?: string[];
  createdAt: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
}
