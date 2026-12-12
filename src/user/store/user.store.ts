import { create } from "zustand";

export interface User {
  username: string;
  profile_picture?: string;
}

interface UserStoreProps {
  user: User | null;
  socket: WebSocket | null;
  socketState: "opened" | "closed";
  isConnecting: boolean;

  setSocket: (socket: WebSocket | null) => void;
  setUser: (user: User | null) => void;
  setSocketState: (state: "opened" | "closed") => void;
  setIsConnecting: (isConnecting: boolean) => void;
}

export const useUserStore = create<UserStoreProps>((set) => ({
  user: null,
  socket: null,
  socketState: "closed",
  isConnecting: false,

  setSocket: (socket) => set({ socket: socket }),
  setUser: (data: User | null) => set({ user: data }),
  setSocketState: (state) => set({ socketState: state }),
  setIsConnecting: (isConnecting) => set({ isConnecting }),
}));
