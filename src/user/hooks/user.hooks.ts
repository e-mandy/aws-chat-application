import toast from "react-hot-toast";
import { useUserStore, type User } from "../store/user.store";

const AWS_URL_WEBSOCKET = "";

export const useUser = () => {
  const { setSocket } = useUserStore();
  const create_user = (data: User) => {
    const filtered_username = data.username.trim();
    if (!filtered_username || filtered_username == "") {
      toast.error("Le champ est vide !!");
      return;
    }

    const ws = new WebSocket(
      `${AWS_URL_WEBSOCKET}?username=${filtered_username}`,
    );
    ws.onopen = () => {
      setSocket(ws);
    };
  };

  return { create_user };
};
