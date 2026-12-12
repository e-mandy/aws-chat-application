import { useUserStore } from "../../user/store/user.store";
import { useConversationStore } from "../../discussions/store/conversation.store";
import { useMessageStore, type Message } from "../store/message.store";

const NO_MESSAGES: Message[] = [];

export const useMessages = () => {
  const me = useUserStore((s) => s.user?.username);
  const send = useUserStore((s) => s.send);
  const selected = useConversationStore((s) => s.selected);
  const messages = useMessageStore((s) =>
    selected ? (s.messagesByUser[selected] ?? NO_MESSAGES) : NO_MESSAGES,
  );

  /** Renvoie `true` si le message est parti, pour que le champ puisse se vider. */
  const sendMessage = (text: string): boolean => {
    const message = text.trim();
    if (!message || !selected) return false;
    // Pas d'ajout local : le serveur nous renvoie notre propre message
    send({ action: "sendMessage", to: selected, message });
    return true;
  };

  return { me, selected, messages, sendMessage };
};
