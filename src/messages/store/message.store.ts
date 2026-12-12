import { create } from "zustand";

export interface Message {
  from: string;
  to: string;
  message: string;
  timestamp: string;
}

interface MessageStoreProps {
  /** Messages rangés par interlocuteur : { bob: [msg, msg], carla: [...] } */
  messagesByUser: Record<string, Message[]>;

  setHistory: (username: string, messages: Message[]) => void;
  addMessage: (username: string, message: Message) => void;
  reset: () => void;
}

export const useMessageStore = create<MessageStoreProps>((set) => ({
  messagesByUser: {},

  setHistory: (username, messages) =>
    set((state) => ({
      messagesByUser: { ...state.messagesByUser, [username]: messages },
    })),
  addMessage: (username, message) =>
    set((state) => ({
      messagesByUser: {
        ...state.messagesByUser,
        [username]: [...(state.messagesByUser[username] ?? []), message],
      },
    })),
  reset: () => set({ messagesByUser: {} }),
}));
