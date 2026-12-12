import { create } from "zustand";

export interface Conversation {
  user: string;
  image_profile: string;
}

interface ConversationStoreProps {
  conversationData: Conversation | null;
  conversations: Conversation[];

  getAllConversation: () => void;
}

export const conversationStore = create<ConversationStoreProps>((set) => ({
  conversationData: null,
  getAllConversation: () => {
    
    set({ conversations: })
  },
}));
