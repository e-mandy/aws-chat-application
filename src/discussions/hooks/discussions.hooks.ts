import { useEffect } from "react";
import toast from "react-hot-toast";
import { useUserStore } from "../../user/store/user.store";
import { useConversationStore } from "../store/conversation.store";
import { useMessageStore, type Message } from "../../messages/store/message.store";

const REFRESH_INTERVAL = 15000;

/**
 * Branche la réception des messages du serveur sur les stores et
 * rafraîchit la liste des utilisateurs. À appeler une seule fois,
 * dans la page qui reste montée tant que l'utilisateur est connecté.
 */
export const useDiscussionsSocket = () => {
  const socket = useUserStore((s) => s.socket);

  useEffect(() => {
    if (!socket) return;
    const { send } = useUserStore.getState();

    // Toutes les réponses du serveur arrivent ici ; le champ "type" dit quoi en faire
    const handleMessage = (e: MessageEvent<string>) => {
      let data;
      try {
        data = JSON.parse(e.data);
      } catch {
        return;
      }

      switch (data.type) {
        case "users": // réponse à listUsers
          useConversationStore.getState().setConversations(data.users);
          break;

        case "history": // réponse à getHistory
          useMessageStore.getState().setHistory(data.with, data.messages);
          break;

        case "message": {
          // nouveau message (reçu, ou le nôtre renvoyé par le serveur)
          const message = data as Message;
          const me = useUserStore.getState().user?.username;
          const other = message.from === me ? message.to : message.from;
          useMessageStore.getState().addMessage(other, message);
          break;
        }

        case "error":
          toast.error(data.error);
          break;

        default:
          // ex. {"message": "Forbidden"} si une route n'existe pas
          if (data.message) toast.error(`Serveur : ${data.message}`);
      }
    };
    socket.addEventListener("message", handleMessage);

    // Première requête dès l'arrivée sur la page, puis rafraîchissement du statut en ligne
    send({ action: "listUsers" });
    const timer = setInterval(() => send({ action: "listUsers" }), REFRESH_INTERVAL);

    return () => {
      clearInterval(timer);
      socket.removeEventListener("message", handleMessage);
    };
  }, [socket]);
};

export const useDiscussions = () => {
  const me = useUserStore((s) => s.user?.username);
  const send = useUserStore((s) => s.send);
  const conversations = useConversationStore((s) => s.conversations);
  const selected = useConversationStore((s) => s.selected);
  const setSelected = useConversationStore((s) => s.setSelected);

  const openConversation = (username: string) => {
    setSelected(username);
    send({ action: "getHistory", with: username }); // charge l'historique
  };

  const refresh = () => send({ action: "listUsers" });

  return {
    // On ne s'affiche pas soi-même dans la liste
    conversations: conversations.filter((c) => c.username !== me),
    selected,
    openConversation,
    refresh,
  };
};
