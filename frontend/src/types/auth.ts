export type UserRole = 'Administrador' | 'Usuario';

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  bio?: string;
  role: UserRole;
  isSuspended: boolean;
  createdAt: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}
