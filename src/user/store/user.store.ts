import { create } from "zustand";

export interface User {
  username: string;
  profile_picture?: string;
}

interface UserStoreProps {
  user: User | null;
  socket: WebSocket | null;

  setSocket: (socket: WebSocket | null) => void;
  setUser: (user: User | null) => void;
}

export const useUserStore = create<UserStoreProps>((set) => ({
  user: null,
  socket: null,

  setSocket: (socket) => set({ socket: socket }),
  setUser: (data: User | null) => set({ user: data }),
}));
