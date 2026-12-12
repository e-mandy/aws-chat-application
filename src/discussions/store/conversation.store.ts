import { create } from "zustand";

/** Un utilisateur tel que renvoyé par la route `listUsers`. */
export interface Conversation {
  username: string;
  online: boolean;
}

interface ConversationStoreProps {
  conversations: Conversation[];
  /** Pseudo de la personne avec qui on discute. */
  selected: string | null;

  setConversations: (conversations: Conversation[]) => void;
  setSelected: (username: string | null) => void;
  reset: () => void;
}

export const useConversationStore = create<ConversationStoreProps>((set) => ({
  conversations: [],
  selected: null,

  setConversations: (conversations) => set({ conversations }),
  setSelected: (username) => set({ selected: username }),
  reset: () => set({ conversations: [], selected: null }),
}));
