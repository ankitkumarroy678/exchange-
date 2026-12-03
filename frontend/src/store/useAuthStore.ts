import { create } from "zustand";

export type User = {
  id: string;
  username: string;
  email: string;
};

// type AuthStore = {
//   user: User | null;
//   checking: boolean;
//   sessionError: string;
//   setUser: (user: User | null) => void;
//   setChecking: (checking: boolean) => void;
//   setSessionError: (message: string) => void;
// };

type AuthStore = {
  user: User | null;
  setUser: (user: User | null) => void;
};
export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));
