import { create } from "zustand";

export interface User {
  username: string;
  profile_picture?: string;
}

/** Toute requête vers API Gateway : un JSON dont `action` choisit la route. */
export interface SocketAction {
  action: string;
  [key: string]: unknown;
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
  send: (data: SocketAction) => void;
}

export const useUserStore = create<UserStoreProps>((set, get) => ({
  user: null,
  socket: null,
  socketState: "closed",
  isConnecting: false,

  setSocket: (socket) => set({ socket: socket }),
  setUser: (data: User | null) => set({ user: data }),
  setSocketState: (state) => set({ socketState: state }),
  setIsConnecting: (isConnecting) => set({ isConnecting }),
  send: (data) => {
    const { socket } = get();
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(data));
  },
}));
