import { Socket, io } from "socket.io-client";

const socketInstance: Socket = io("", {
  withCredentials: true,
});

export { socketInstance };
