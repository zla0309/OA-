import { create } from 'zustand';

export interface User {
  id: number;
  username: string;
  name: string;
  roleName: string;
  deptName: string;
  avatar?: string | null;
}

export interface Task {
  id: number;
  done: boolean;
  title: string;
  date: string;
  user: string;
  progress?: number;
  priority?: number;
}

export interface Approval {
  id: number;
  approvalNo?: string;
  type: string;
  color: string;
  bg: string;
  time: string;
  title: string;
  desc: string[];
  user: string;
  status: '待我审批' | '我已发起' | '我已审批' | '待审批' | '已通过' | '已拒绝';
  content?: string;
}

interface AppState {
  user: User | null;
  token: string | null;
  setUserAndToken: (user: User, token: string) => void;
  logout: () => void;

  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  toggleTask: (id: number) => void;
  getPendingTasksCount: () => number;

  approvals: Approval[];
  setApprovals: (approvals: Approval[]) => void;
  handleApproval: (id: number, action: 'agree' | 'reject') => void;
  getPendingApprovalsCount: () => number;

  punchStatus: '未打卡' | '正常' | '已下班';
  setPunchStatus: (status: '未打卡' | '正常' | '已下班') => void;
}

// Custom localStorage helper for web environments (running in Expo Web)
const isWeb = typeof window !== 'undefined' && window.localStorage;

const getSavedToken = () => {
  if (isWeb) {
    return window.localStorage.getItem('oa_token') || null;
  }
  return null;
};

const getSavedUser = () => {
  if (isWeb) {
    const u = window.localStorage.getItem('oa_user');
    try {
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  }
  return null;
};

export const useStore = create<AppState>((set, get) => ({
  user: getSavedUser(),
  token: getSavedToken(),
  setUserAndToken: (user, token) => {
    if (isWeb) {
      window.localStorage.setItem('oa_token', token);
      window.localStorage.setItem('oa_user', JSON.stringify(user));
    }
    set({ user, token });
  },
  logout: () => {
    if (isWeb) {
      window.localStorage.removeItem('oa_token');
      window.localStorage.removeItem('oa_user');
    }
    set({ user: null, token: null });
  },

  tasks: [],
  setTasks: (tasks) => set({ tasks }),
  toggleTask: (id) => set((state) => ({
    tasks: state.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t)
  })),
  getPendingTasksCount: () => get().tasks.filter(t => !t.done).length,

  approvals: [],
  setApprovals: (approvals) => set({ approvals }),
  handleApproval: (id, action) => set((state) => ({
    approvals: state.approvals.map(a => a.id === id ? { ...a, status: '我已审批' } : a)
  })),
  getPendingApprovalsCount: () => get().approvals.filter(a => a.status === '待我审批').length,

  punchStatus: '未打卡',
  setPunchStatus: (status) => set({ punchStatus: status }),
}));
