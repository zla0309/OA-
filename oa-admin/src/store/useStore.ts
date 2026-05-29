import { create } from 'zustand';

export interface User {
  id: number;
  username: string;
  name: string;
  roleName: string;
  deptName: string;
  avatar?: string | null;
  phone?: string;
  gender?: number;
  position?: string;
  empNo?: string;
  hireDate?: string;
}

interface AppState {
  user: User | null;
  token: string | null;
  setUserAndToken: (user: User, token: string) => void;
  logout: () => void;
  pendingApprovals: number;
  setPendingApprovals: (count: number) => void;
}

export const useStore = create<AppState>((set) => {
  const savedUser = localStorage.getItem('oa_user');
  const savedToken = localStorage.getItem('oa_token');

  return {
    user: savedUser ? JSON.parse(savedUser) : null,
    token: savedToken || null,
    pendingApprovals: 0,
    setPendingApprovals: (count) => set({ pendingApprovals: count }),
    setUserAndToken: (user, token) => {
      localStorage.setItem('oa_user', JSON.stringify(user));
      localStorage.setItem('oa_token', token);
      set({ user, token });
    },
    logout: () => {
      localStorage.removeItem('oa_user');
      localStorage.removeItem('oa_token');
      set({ user: null, token: null });
    },
  };
});
