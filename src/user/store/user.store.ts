import type { Socket } from "socket.io-client";
import { create } from "zustand";

export interface User {
  username: string;
  profile_picture: string;
}

interface UserStoreProps {
  user: User | null;
  socket: Socket | null;
}

export const useUserStore = create<UserStoreProps>(() => ({
  user: null,
  socket: null,
}));
