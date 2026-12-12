import toast from "react-hot-toast";
import { useUserStore, type User } from "../store/user.store";

const AWS_URL_WEBSOCKET =
  "wss://n8smei975f.execute-api.eu-north-1.amazonaws.com/production/";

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

    if (filtered_username.length < 3) {
      toast.error("Le pseudo doit avoir au moins 3 caractères.");
      return Promise.resolve(false);
    }

    setIsConnecting(true);

    return new Promise<boolean>((resolve) => {
      const ws = new WebSocket(
        `${AWS_URL_WEBSOCKET}?username=${encodeURIComponent(filtered_username)}`,
      );

      ws.onopen = () => {
        const { setSocket, setSocketState, setUser, setIsConnecting } =
          useUserStore.getState();
        setIsConnecting(false);
        setSocket(ws);
        setSocketState("opened");
        setUser({ username: filtered_username });
        resolve(true);
      };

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
        // Sans effet si la Promise a déjà été résolue dans onopen.
        resolve(false);
      };
    });
  };

  return { create_user, isConnecting };
};
