import { io, type Socket } from "socket.io-client";
import { SOCKET_URL } from "../utils/constants";

let socket: Socket | null = null;
export function getSocket() {
  if (!socket)
    socket = io(SOCKET_URL, {
      autoConnect: false,
      transports: ["websocket", "polling"],
    });
  return socket;
}
