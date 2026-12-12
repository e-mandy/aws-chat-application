import toast from "react-hot-toast";
import { useUserStore, type User } from "../store/user.store";
import { useConversationStore } from "../../discussions/store/conversation.store";
import { useMessageStore } from "../../messages/store/message.store";

const AWS_URL_WEBSOCKET = import.meta.env.VITE_WS_URL;
const PSEUDO_REGEX = /^[a-zA-Z0-9_]{3,20}$/;

export const useUser = () => {
  const isConnecting = useUserStore((s) => s.isConnecting);

  /**
   * Résout `true` quand la connexion est ouverte, `false` si la validation
   * échoue, si une connexion est déjà en cours/ouverte ou si le serveur refuse.
   */
  const create_user = (data: User): Promise<boolean> => {
    // getState() lit le store de façon synchrone : deux clics rapides, avant
    // même le re-render qui désactive le bouton, sont quand même bloqués.
    const { socket, isConnecting, setIsConnecting } = useUserStore.getState();
    if (socket || isConnecting) return Promise.resolve(false);

    const filtered_username = data.username.trim();
    if (!filtered_username) {
      toast.error("Le champ est vide !!");
      return Promise.resolve(false);
    }

    if (!PSEUDO_REGEX.test(filtered_username)) {
      toast.error("3 à 20 caractères : lettres, chiffres ou _");
      return Promise.resolve(false);
    }

    setIsConnecting(true);

    return new Promise<boolean>((resolve) => {
      // Cette ligne lance immédiatement la connexion → Lambda $connect
      const ws = new WebSocket(
        `${AWS_URL_WEBSOCKET}?username=${encodeURIComponent(filtered_username)}`,
      );

      // $connect a renvoyé 200
      ws.onopen = () => {
        const { setSocket, setSocketState, setUser, setIsConnecting } =
          useUserStore.getState();
        setIsConnecting(false);
        setSocket(ws);
        setSocketState("opened");
        setUser({ username: filtered_username });
        resolve(true);
      };

      // $connect a refusé (400/500), le réseau a échoué, ou la session se termine
      ws.onclose = (e) => {
        // Lu au moment de la fermeture, pas à la création du socket.
        const {
          socketState,
          setSocket,
          setSocketState,
          setUser,
          setIsConnecting,
        } = useUserStore.getState();

        if (socketState !== "opened") toast.error("Impossible de se connecter");
        else if (!e.wasClean) toast.error("Connexion perdue");

        setIsConnecting(false);
        setSocket(null);
        setSocketState("closed");
        setUser(null);
        useConversationStore.getState().reset();
        useMessageStore.getState().reset();
        // Sans effet si la Promise a déjà été résolue dans onopen.
        resolve(false);
      };
    });
  };

  /** Ferme proprement la connexion → déclenche $disconnect côté AWS. */
  const logout = () => {
    useUserStore.getState().socket?.close(1000);
  };

  return { create_user, logout, isConnecting };
};
