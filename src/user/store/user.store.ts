import { create } from "zustand";

export interface User {
  username: string;
  profile_picture?: string;
}

interface UserStoreProps {
  user: User | null;
  socket: WebSocket | null;

  setSocket: (socket: WebSocket) => void;
}

export const useUserStore = create<UserStoreProps>((set) => ({
  user: null,
  socket: null,

  setSocket: (socket) => set({ socket: socket }),
}));
