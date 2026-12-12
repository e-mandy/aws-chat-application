import toast from "react-hot-toast";
import { useUserStore, type User } from "../store/user.store";

const AWS_URL_WEBSOCKET =
  "wss://n8smei975f.execute-api.eu-north-1.amazonaws.com/production/";

export const useUser = () => {
  const { setSocket, setUser } = useUserStore();
  const create_user = (data: User) => {
    const filtered_username = data.username.trim();
    if (!filtered_username || filtered_username == "") {
      toast.error("Le champ est vide !!");
      return;
    }

    if (filtered_username.length < 3) {
      toast.error("Le pseudo doit avoir au moins 3 caractères.");
      return;
    }

    const ws = new WebSocket(
      `${AWS_URL_WEBSOCKET}?username=${filtered_username}`,
    );
    ws.onopen = () => {
      setSocket(ws);
      setUser({ username: filtered_username });
    };

    ws.onclose = () => {
      setSocket(null);
      setUser(null);
      toast.error("La connexion au serveur a échoué");
    };
  };

  return { create_user };
};
