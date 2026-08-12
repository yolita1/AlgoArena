import { io, type Socket } from "socket.io-client";
import { API_URL, DEMO_MODE } from "./api";

let socket: Socket | null = null;

export function connectSocket(): Socket | null {
  if (DEMO_MODE) return null;
  if (!socket) {
    socket = io(API_URL || undefined, {
      transports: ["websocket", "polling"],
      autoConnect: false,
      withCredentials: true
    });
  }
  if (!socket.connected) socket.connect();
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
}
